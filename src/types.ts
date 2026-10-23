// Типы данных предметной области "Библиотечная система"

export interface Author {
  id: number;
  name: string;
  birthYear: number;
  country: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
}

export interface Book {
  id: number;
  title: string;
  authorId: number;
  categoryId: number;
  isbn: string;
  yearPublished: number;
  totalCopies: number;
  availableCopies: number;
}

export interface Reader {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  registrationDate: string;
  maxBooksAllowed: number;
  rating: number;
}

export interface Loan {
  id: number;
  readerId: number;
  bookId: number;
  loanDate: string;
  dueDate: string;
  returnDate: string | null;
  status: 'active' | 'returned' | 'overdue';
  fineAmount: number;
}

export interface Reservation {
  id: number;
  readerId: number;
  bookId: number;
  reservationDate: string;
  expiryDate: string;
  status: 'active' | 'fulfilled' | 'expired' | 'cancelled';
}

// Бизнес-операции
export interface BusinessOperation {
  id: string;
  name: string;
  description: string;
  method: 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  entitiesInvolved: string[];
  preconditions: string[];
  effects: string[];
}
