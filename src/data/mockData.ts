import { Author, Category, Book, Reader, Loan, Reservation, BusinessOperation } from '../types';

export const authors: Author[] = [
  { id: 1, name: 'Фёдор Достоевский', birthYear: 1821, country: 'Россия' },
  { id: 2, name: 'Лев Толстой', birthYear: 1828, country: 'Россия' },
  { id: 3, name: 'Габриэль Гарсия Маркес', birthYear: 1927, country: 'Колумбия' },
  { id: 4, name: 'Джордж Оруэлл', birthYear: 1903, country: 'Великобритания' },
  { id: 5, name: 'Харуки Мураками', birthYear: 1949, country: 'Япония' },
];

export const categories: Category[] = [
  { id: 1, name: 'Классическая литература', description: 'Произведения мировой классики' },
  { id: 2, name: 'Научная фантастика', description: 'Фантастические произведения' },
  { id: 3, name: 'Философия', description: 'Философские трактаты и эссе' },
  { id: 4, name: 'Современная проза', description: 'Литература XX-XXI века' },
];

export const books: Book[] = [
  { id: 1, title: 'Преступление и наказание', authorId: 1, categoryId: 1, isbn: '978-5-389-04926-6', yearPublished: 1866, totalCopies: 5, availableCopies: 3 },
  { id: 2, title: 'Война и мир', authorId: 2, categoryId: 1, isbn: '978-5-17-090254-3', yearPublished: 1869, totalCopies: 3, availableCopies: 2 },
  { id: 3, title: 'Сто лет одиночества', authorId: 3, categoryId: 4, isbn: '978-5-17-114057-6', yearPublished: 1967, totalCopies: 4, availableCopies: 4 },
  { id: 4, title: '1984', authorId: 4, categoryId: 2, isbn: '978-5-17-080262-3', yearPublished: 1949, totalCopies: 6, availableCopies: 3 },
  { id: 5, title: 'Норвежский лес', authorId: 5, categoryId: 4, isbn: '978-5-17-083851-1', yearPublished: 1987, totalCopies: 3, availableCopies: 1 },
  { id: 6, title: 'Кафка на пляже', authorId: 5, categoryId: 4, isbn: '978-5-17-084653-8', yearPublished: 2002, totalCopies: 2, availableCopies: 2 },
];

export const readers: Reader[] = [
  { id: 1, firstName: 'Анна', lastName: 'Петрова', email: 'anna@mail.ru', phone: '+7-900-111-2233', registrationDate: '2024-01-15', maxBooksAllowed: 5, rating: 85 },
  { id: 2, firstName: 'Иван', lastName: 'Сидоров', email: 'ivan@mail.ru', phone: '+7-900-222-3344', registrationDate: '2024-03-20', maxBooksAllowed: 3, rating: 60 },
  { id: 3, firstName: 'Мария', lastName: 'Козлова', email: 'maria@mail.ru', phone: '+7-900-333-4455', registrationDate: '2024-06-10', maxBooksAllowed: 5, rating: 95 },
];

export const loans: Loan[] = [
  { id: 1, readerId: 1, bookId: 1, loanDate: '2025-01-10', dueDate: '2025-01-24', returnDate: '2025-01-20', status: 'returned', fineAmount: 0 },
  { id: 2, readerId: 1, bookId: 4, loanDate: '2025-02-01', dueDate: '2025-02-15', returnDate: null, status: 'active', fineAmount: 0 },
  { id: 3, readerId: 2, bookId: 2, loanDate: '2025-01-05', dueDate: '2025-01-19', returnDate: '2025-01-25', status: 'returned', fineAmount: 120 },
  { id: 4, readerId: 2, bookId: 5, loanDate: '2025-02-10', dueDate: '2025-02-24', returnDate: null, status: 'overdue', fineAmount: 0 },
];

export const reservations: Reservation[] = [
  { id: 1, readerId: 3, bookId: 1, reservationDate: '2025-02-15', expiryDate: '2025-02-22', status: 'active' },
  { id: 2, readerId: 2, bookId: 4, reservationDate: '2025-01-28', expiryDate: '2025-02-04', status: 'fulfilled' },
];

export const businessOperations: BusinessOperation[] = [
  {
    id: 'issue-book',
    name: 'Выдать книгу читателю',
    description: 'Оформление выдачи книги. Проверяется доступность экземпляров, лимит книг у читателя и отсутствие просроченных задолженностей.',
    method: 'POST',
    endpoint: '/api/operations/issue',
    entitiesInvolved: ['Book', 'Reader', 'Loan'],
    preconditions: [
      'Книга должна иметь доступные экземпляры (availableCopies > 0)',
      'У читателя не должно быть просроченных выдач',
      'Количество активных выдач читателя < maxBooksAllowed',
      'У читателя не должно быть активной брони на эту книгу (она будет конвертирована)',
    ],
    effects: [
      'availableCopies книги уменьшается на 1',
      'Создаётся новая запись Loan со статусом active',
      'Если была активная бронь — она переводится в fulfilled',
    ],
  },
  {
    id: 'return-book',
    name: 'Вернуть книгу',
    description: 'Оформление возврата книги. Если возврат просрочен — начисляется штраф (50 руб/день просрочки). Рейтинг читателя корректируется.',
    method: 'POST',
    endpoint: '/api/operations/return',
    entitiesInvolved: ['Loan', 'Book', 'Reader'],
    preconditions: [
      'Выдача должна существовать и иметь статус active или overdue',
    ],
    effects: [
      'availableCopies книги увеличивается на 1',
      'Loan получает returnDate и статус returned',
      'Если возврат просрочен — начисляется штраф (50 руб/день)',
      'Рейтинг читателя: +5 за возврат вовремя, -10 за просрочку',
    ],
  },
  {
    id: 'reserve-book',
    name: 'Забронировать книгу',
    description: 'Бронирование недоступной книги. Бронь действительна 7 дней. Читатель не может забронировать книгу, которую уже может взять.',
    method: 'POST',
    endpoint: '/api/operations/reserve',
    entitiesInvolved: ['Book', 'Reader', 'Reservation'],
    preconditions: [
      'Книга должна быть недоступна (availableCopies = 0)',
      'У читателя не должно быть активной брони на эту же книгу',
      'У читателя не должно быть активной выдачи этой книги',
    ],
    effects: [
      'Создаётся запись Reservation со статусом active',
      'expiryDate = reservationDate + 7 дней',
    ],
  },
  {
    id: 'renew-loan',
    name: 'Продлить выдачу',
    description: 'Продление срока выдачи книги на 14 дней. Нельзя продлить, если есть бронь на эту книгу или если уже продлевали более 2 раз.',
    method: 'PUT',
    endpoint: '/api/operations/renew',
    entitiesInvolved: ['Loan', 'Book', 'Reservation'],
    preconditions: [
      'Выдача должна иметь статус active',
      'На книгу не должно быть активных бронирований',
      'Выдача не должна быть уже продлена более 2 раз',
      'До dueDate осталось не менее 3 дней',
    ],
    effects: [
      'dueDate сдвигается на 14 дней вперёд',
      'Счётчик продлений увеличивается',
    ],
  },
  {
    id: 'block-reader',
    name: 'Заблокировать читателя',
    description: 'Блокировка читателя с просрочками. Все активные выдачи переводятся в overdue, новые выдачи и брони запрещены.',
    method: 'PUT',
    endpoint: '/api/operations/block-reader',
    entitiesInvolved: ['Reader', 'Loan'],
    preconditions: [
      'У читателя должна быть хотя бы одна просроченная невыданная книга',
      'Сумма штрафов > 500 руб ИЛИ количество просрочек >= 3',
    ],
    effects: [
      'maxBooksAllowed читателя устанавливается в 0',
      'Все активные выдачи получают статус overdue',
      'Активные брони отменяются',
    ],
  },
];
