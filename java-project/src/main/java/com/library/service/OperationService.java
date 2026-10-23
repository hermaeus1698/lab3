package com.library.service;

import com.library.dto.*;
import com.library.exception.BusinessException;
import com.library.model.*;
import com.library.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OperationService {

    private final BookRepository bookRepository;
    private final ReaderRepository readerRepository;
    private final LoanRepository loanRepository;
    private final ReservationRepository reservationRepository;

    /**
     * Бизнес-операция 1: Выдать книгу читателю
     * Затрагивает: Book, Reader, Loan, Reservation
     */
    @Transactional
    public OperationResponse issueBook(IssueBookRequest request) {
        // Блокируем строку книги для предотвращения race condition
        Book book = bookRepository.findByIdForUpdate(request.getBookId())
                .orElseThrow(() -> new BusinessException("Книга не найдена"));

        Reader reader = readerRepository.findById(request.getReaderId())
                .orElseThrow(() -> new BusinessException("Читатель не найден"));

        // Проверка: книга доступна
        if (book.getAvailableCopies() <= 0) {
            throw new BusinessException(
                    String.format("Книга \"%s\" недоступна (0 экземпляров)", book.getTitle()));
        }

        // Проверка: нет просроченных выдач у читателя
        List<Loan> overdueLoans = loanRepository.findByReaderIdAndStatus(
                reader.getId(), "overdue");
        if (!overdueLoans.isEmpty()) {
            throw new BusinessException(
                    String.format("У читателя %s %s есть %d просроченных книг. Выдача заблокирована.",
                            reader.getFirstName(), reader.getLastName(), overdueLoans.size()));
        }

        // Проверка: лимит книг не превышен
        List<Loan> activeLoans = loanRepository.findByReaderIdAndStatus(
                reader.getId(), "active");
        if (activeLoans.size() >= reader.getMaxBooksAllowed()) {
            throw new BusinessException(
                    String.format("Читатель достиг лимита (%d книг)", reader.getMaxBooksAllowed()));
        }

        // Уменьшаем количество доступных экземпляров
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        // Создаём выдачу
        LocalDate today = LocalDate.now();
        Loan loan = Loan.builder()
                .reader(reader)
                .book(book)
                .loanDate(today)
                .dueDate(today.plusDays(14))
                .status("active")
                .fineAmount(BigDecimal.ZERO)
                .renewalCount(0)
                .build();
        loan = loanRepository.save(loan);

        // Если была активная бронь — конвертируем
        reservationRepository.findByReaderIdAndBookIdAndStatus(
                        reader.getId(), book.getId(), "active")
                .ifPresent(reservation -> {
                    reservation.setStatus("fulfilled");
                    reservationRepository.save(reservation);
                });

        return OperationResponse.builder()
                .success(true)
                .message(String.format("Книга \"%s\" выдана читателю %s %s. Срок до %s",
                        book.getTitle(), reader.getFirstName(), reader.getLastName(), loan.getDueDate()))
                .entityId(loan.getId())
                .date(loan.getDueDate())
                .build();
    }

    /**
     * Бизнес-операция 2: Вернуть книгу
     * Затрагивает: Loan, Book, Reader
     */
    @Transactional
    public OperationResponse returnBook(ReturnBookRequest request) {
        Loan loan = loanRepository.findById(request.getLoanId())
                .orElseThrow(() -> new BusinessException("Выдача не найдена"));

        if ("returned".equals(loan.getStatus())) {
            throw new BusinessException("Книга уже возвращена");
        }

        Book book = loan.getBook();
        Reader reader = loan.getReader();

        LocalDate today = LocalDate.now();
        long daysOverdue = ChronoUnit.DAYS.between(loan.getDueDate(), today);
        BigDecimal fine = daysOverdue > 0
                ? BigDecimal.valueOf(daysOverdue * 50)
                : BigDecimal.ZERO;

        // Возвращаем экземпляр
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        // Обновляем выдачу
        loan.setReturnDate(today);
        loan.setStatus("returned");
        loan.setFineAmount(fine);
        loanRepository.save(loan);

        // Обновляем рейтинг читателя
        int ratingChange = daysOverdue > 0 ? -10 : 5;
        int newRating = Math.min(100, Math.max(0, reader.getRating() + ratingChange));
        reader.setRating(newRating);
        readerRepository.save(reader);

        String message = fine.compareTo(BigDecimal.ZERO) > 0
                ? String.format("Книга \"%s\" возвращена с опозданием на %d дн. Штраф: %d₽. Рейтинг: %+d",
                        book.getTitle(), daysOverdue, fine.intValue(), ratingChange)
                : String.format("Книга \"%s\" возвращена вовремя. Рейтинг: +5", book.getTitle());

        return OperationResponse.builder()
                .success(true)
                .message(message)
                .entityId(loan.getId())
                .date(today)
                .fineAmount(fine)
                .ratingChange(ratingChange)
                .build();
    }

    /**
     * Бизнес-операция 3: Забронировать книгу
     * Затрагивает: Book, Reader, Reservation
     */
    @Transactional
    public OperationResponse reserveBook(ReserveBookRequest request) {
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new BusinessException("Книга не найдена"));

        Reader reader = readerRepository.findById(request.getReaderId())
                .orElseThrow(() -> new BusinessException("Читатель не найден"));

        // Проверка: книга должна быть недоступна
        if (book.getAvailableCopies() > 0) {
            throw new BusinessException(
                    String.format("Книга \"%s\" доступна (%d экз.). Бронирование не требуется.",
                            book.getTitle(), book.getAvailableCopies()));
        }

        // Проверка: нет активной брони
        if (reservationRepository.findByReaderIdAndBookIdAndStatus(
                reader.getId(), book.getId(), "active").isPresent()) {
            throw new BusinessException("У вас уже есть активная бронь на эту книгу");
        }

        // Проверка: нет активной выдачи этой книги
        List<Loan> activeLoans = loanRepository.findByReaderIdAndStatus(
                reader.getId(), "active");
        boolean hasActiveLoanForBook = activeLoans.stream()
                .anyMatch(l -> l.getBook().getId().equals(book.getId()));
        if (hasActiveLoanForBook) {
            throw new BusinessException("У вас уже есть активная выдача этой книги");
        }

        // Создаём бронь
        LocalDate today = LocalDate.now();
        Reservation reservation = Reservation.builder()
                .reader(reader)
                .book(book)
                .reservationDate(today)
                .expiryDate(today.plusDays(7))
                .status("active")
                .build();
        reservation = reservationRepository.save(reservation);

        return OperationResponse.builder()
                .success(true)
                .message(String.format("Книга \"%s\" забронирована для %s %s до %s",
                        book.getTitle(), reader.getFirstName(), reader.getLastName(),
                        reservation.getExpiryDate()))
                .entityId(reservation.getId())
                .date(reservation.getExpiryDate())
                .build();
    }

    /**
     * Бизнес-операция 4: Продлить выдачу
     * Затрагивает: Loan, Book, Reservation
     */
    @Transactional
    public OperationResponse renewLoan(RenewLoanRequest request) {
        Loan loan = loanRepository.findById(request.getLoanId())
                .orElseThrow(() -> new BusinessException("Выдача не найдена"));

        if (!"active".equals(loan.getStatus())) {
            throw new BusinessException("Можно продлить только активную выдачу");
        }

        // Проверка: нет активных броней на эту книгу
        List<Reservation> activeReservations = reservationRepository
                .findByBookIdAndStatus(loan.getBook().getId(), "active");
        if (!activeReservations.isEmpty()) {
            throw new BusinessException("На эту книгу есть активные бронирования. Продление невозможно.");
        }

        // Проверка: не превышен лимит продлений
        if (loan.getRenewalCount() >= 2) {
            throw new BusinessException("Выдача уже продлена максимальное количество раз (2)");
        }

        // Проверка: до срока осталось не менее 3 дней
        long daysUntilDue = ChronoUnit.DAYS.between(LocalDate.now(), loan.getDueDate());
        if (daysUntilDue < 3) {
            throw new BusinessException("До срока возврата осталось менее 3 дней. Продление невозможно.");
        }

        // Продлеваем
        LocalDate newDueDate = loan.getDueDate().plusDays(14);
        loan.setDueDate(newDueDate);
        loan.setRenewalCount(loan.getRenewalCount() + 1);
        loanRepository.save(loan);

        return OperationResponse.builder()
                .success(true)
                .message(String.format("Выдача #%d продлена до %s", loan.getId(), newDueDate))
                .entityId(loan.getId())
                .date(newDueDate)
                .build();
    }

    /**
     * Бизнес-операция 5: Заблокировать читателя
     * Затрагивает: Reader, Loan, Reservation
     */
    @Transactional
    public OperationResponse blockReader(BlockReaderRequest request) {
        Reader reader = readerRepository.findById(request.getReaderId())
                .orElseThrow(() -> new BusinessException("Читатель не найден"));

        // Проверка: есть ли просроченные книги
        List<Loan> overdueLoans = loanRepository.findByReaderIdAndStatus(
                reader.getId(), "overdue");
        List<Loan> activeLoans = loanRepository.findByReaderIdAndStatus(
                reader.getId(), "active");

        int totalProblemLoans = overdueLoans.size() + activeLoans.size();
        if (totalProblemLoans == 0) {
            throw new BusinessException("У читателя нет проблемных выдач");
        }

        // Блокируем читателя
        reader.setMaxBooksAllowed(0);
        readerRepository.save(reader);

        // Переводим активные выдачи в overdue
        int updatedLoans = 0;
        for (Loan loan : activeLoans) {
            loan.setStatus("overdue");
            loanRepository.save(loan);
            updatedLoans++;
        }

        // Отменяем активные брони
        List<Reservation> activeReservations = reservationRepository
                .findByReaderIdAndStatus(reader.getId(), "active");
        int cancelledReservations = 0;
        for (Reservation res : activeReservations) {
            res.setStatus("cancelled");
            reservationRepository.save(res);
            cancelledReservations++;
        }

        return OperationResponse.builder()
                .success(true)
                .message(String.format("Читатель %s %s заблокирован. Обновлённых выдач: %d, отменённых броней: %d",
                        reader.getFirstName(), reader.getLastName(),
                        updatedLoans, cancelledReservations))
                .entityId(reader.getId())
                .build();
    }
}
