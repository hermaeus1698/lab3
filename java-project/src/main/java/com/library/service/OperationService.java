package com.library.service;

import com.library.model.*;
import com.library.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Service
public class OperationService {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private ReaderRepository readerRepository;

    @Autowired
    private LoanRepository loanRepository;

    @Autowired
    private ReservationRepository reservationRepository;

    // Бизнес-операция 1: Выдать книгу
    @Transactional
    public Map<String, Object> issueBook(Long readerId, Long bookId) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Книга не найдена"));

        Reader reader = readerRepository.findById(readerId)
                .orElseThrow(() -> new RuntimeException("Читатель не найден"));

        if (book.getAvailableCopies() <= 0) {
            throw new RuntimeException("Книга недоступна");
        }

        List<Loan> overdueLoans = loanRepository.findByReaderIdAndStatus(readerId, "overdue");
        if (!overdueLoans.isEmpty()) {
            throw new RuntimeException("У читателя есть просрочки");
        }

        List<Loan> activeLoans = loanRepository.findByReaderIdAndStatus(readerId, "active");
        if (activeLoans.size() >= reader.getMaxBooksAllowed()) {
            throw new RuntimeException("Превышен лимит книг");
        }

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        Loan loan = new Loan();
        loan.setReader(reader);
        loan.setBook(book);
        loan.setLoanDate(LocalDate.now());
        loan.setDueDate(LocalDate.now().plusDays(14));
        loan.setStatus("active");
        loan.setFineAmount(BigDecimal.ZERO);
        loan.setRenewalCount(0);
        loan = loanRepository.save(loan);

        return Map.of("success", true, "message", "Книга выдана", "loanId", loan.getId());
    }

    // Бизнес-операция 2: Вернуть книгу
    @Transactional
    public Map<String, Object> returnBook(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Выдача не найдена"));

        if ("returned".equals(loan.getStatus())) {
            throw new RuntimeException("Книга уже возвращена");
        }

        Book book = loan.getBook();
        Reader reader = loan.getReader();
        LocalDate today = LocalDate.now();

        long daysOverdue = ChronoUnit.DAYS.between(loan.getDueDate(), today);
        BigDecimal fine = daysOverdue > 0 ? BigDecimal.valueOf(daysOverdue * 50) : BigDecimal.ZERO;

        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        loan.setReturnDate(today);
        loan.setStatus("returned");
        loan.setFineAmount(fine);
        loanRepository.save(loan);

        int ratingChange = daysOverdue > 0 ? -10 : 5;
        reader.setRating(Math.min(100, Math.max(0, reader.getRating() + ratingChange)));
        readerRepository.save(reader);

        return Map.of("success", true, "message", "Книга возвращена", "fine", fine, "ratingChange", ratingChange);
    }

    // Бизнес-операция 3: Забронировать книгу
    @Transactional
    public Map<String, Object> reserveBook(Long readerId, Long bookId) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Книга не найдена"));

        Reader reader = readerRepository.findById(readerId)
                .orElseThrow(() -> new RuntimeException("Читатель не найден"));

        if (book.getAvailableCopies() > 0) {
            throw new RuntimeException("Книга доступна, бронирование не нужно");
        }

        Reservation reservation = new Reservation();
        reservation.setReader(reader);
        reservation.setBook(book);
        reservation.setReservationDate(LocalDate.now());
        reservation.setExpiryDate(LocalDate.now().plusDays(7));
        reservation.setStatus("active");
        reservation = reservationRepository.save(reservation);

        return Map.of("success", true, "message", "Книга забронирована", "reservationId", reservation.getId());
    }

    // Бизнес-операция 4: Продлить выдачу
    @Transactional
    public Map<String, Object> renewLoan(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Выдача не найдена"));

        if (!"active".equals(loan.getStatus())) {
            throw new RuntimeException("Можно продлить только активную выдачу");
        }

        List<Reservation> reservations = reservationRepository.findByBookIdAndStatus(loan.getBook().getId(), "active");
        if (!reservations.isEmpty()) {
            throw new RuntimeException("Есть бронирования на эту книгу");
        }

        if (loan.getRenewalCount() >= 2) {
            throw new RuntimeException("Максимум продлений достигнут");
        }

        loan.setDueDate(loan.getDueDate().plusDays(14));
        loan.setRenewalCount(loan.getRenewalCount() + 1);
        loanRepository.save(loan);

        return Map.of("success", true, "message", "Выдача продлена", "newDueDate", loan.getDueDate().toString());
    }

    // Бизнес-операция 5: Заблокировать читателя
    @Transactional
    public Map<String, Object> blockReader(Long readerId) {
        Reader reader = readerRepository.findById(readerId)
                .orElseThrow(() -> new RuntimeException("Читатель не найден"));

        List<Loan> activeLoans = loanRepository.findByReaderIdAndStatus(readerId, "active");
        if (activeLoans.isEmpty()) {
            throw new RuntimeException("Нет активных выдач");
        }

        reader.setMaxBooksAllowed(0);
        readerRepository.save(reader);

        for (Loan loan : activeLoans) {
            loan.setStatus("overdue");
            loanRepository.save(loan);
        }

        List<Reservation> reservations = reservationRepository.findByReaderIdAndStatus(readerId, "active");
        for (Reservation res : reservations) {
            res.setStatus("cancelled");
            reservationRepository.save(res);
        }

        return Map.of("success", true, "message", "Читатель заблокирован");
    }
}
