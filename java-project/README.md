# 📚 Library Management System

Система управления библиотекой — REST API сервис на Java/Spring Boot с PostgreSQL.

## 🎯 Назначение

Автоматизация работы публичной библиотеки: учёт книжного фонда, регистрация читателей, оформление выдач и возвратов, бронирование, контроль сроков и штрафов.

## 🏗 Предметная модель

### Сущности

| Сущность | Описание |
|----------|----------|
| **Author** | Автор книги (имя, год рождения, страна) |
| **Category** | Категория/жанр (название, описание) |
| **Book** | Книга (название, автор, категория, ISBN, экземпляры) |
| **Reader** | Читатель (ФИО, контакты, лимит книг, рейтинг) |
| **Loan** | Выдача (читатель, книга, даты, статус, штраф) |
| **Reservation** | Бронирование (читатель, книга, срок, статус) |

### Связи

- `Author` → `Book` (1:N) — у автора много книг
- `Category` → `Book` (1:N) — в категории много книг
- `Reader` → `Loan` (1:N) — у читателя много выдач
- `Book` → `Loan` (1:N) — у книги много выдач
- `Reader` → `Reservation` (1:N) — у читателя много броней
- `Book` → `Reservation` (1:N) — у книги много броней

## ⭐ Бизнес-операции

### 1. Выдача книги читателю
```
POST /api/operations/issue
Body: {"readerId": 1, "bookId": 3}
```
**Предусловия:**
- Книга имеет доступные экземпляры (available_copies > 0)
- У читателя нет просроченных выдач
- Количество активных выдач < maxBooksAllowed

**Эффекты:**
- available_copies книги уменьшается на 1
- Создаётся Loan со статусом active
- Активная бронь конвертируется в fulfilled

---

### 2. Возврат книги
```
POST /api/operations/return
Body: {"loanId": 2}
```
**Предусловия:**
- Выдача существует и имеет статус active/overdue

**Эффекты:**
- available_copies книги увеличивается на 1
- Loan получает returnDate и статус returned
- Штраф: 50₽/день просрочки
- Рейтинг: +5 (вовремя) / -10 (просрочка)

---

### 3. Бронирование книги
```
POST /api/operations/reserve
Body: {"readerId": 3, "bookId": 5}
```
**Предусловия:**
- Книга недоступна (available_copies = 0)
- Нет активной брони у этого читателя
- Нет активной выдачи этой книги

**Эффекты:**
- Создаётся Reservation со статусом active
- Срок брони: 7 дней

---

### 4. Продление выдачи
```
PUT /api/operations/renew
Body: {"loanId": 2}
```
**Предусловия:**
- Выдача имеет статус active
- Нет активных бронирований на книгу
- Выдача продлена менее 2 раз
- До due_date осталось ≥ 3 дней

**Эффекты:**
- due_date сдвигается на 14 дней
- renewal_count увеличивается

---

### 5. Блокировка читателя
```
PUT /api/operations/block-reader
Body: {"readerId": 2}
```
**Предусловия:**
- У читателя есть просроченные/проблемные выдачи

**Эффекты:**
- maxBooksAllowed = 0
- Все активные выдачи → overdue
- Активные брони отменяются

---

## 🛠 Технологии

- **Java 17**
- **Spring Boot 3.3.5**
- **Spring Data JPA** (Hibernate)
- **PostgreSQL 15**
- **Flyway** (миграции)
- **Lombok**
- **Maven**

## 🚀 Запуск

### 1. Установить PostgreSQL
```bash
# Создать базу данных
createdb library_db

# Создать пользователя с ограниченными правами
psql -U postgres
CREATE ROLE library_app WITH LOGIN PASSWORD 'your_password';
GRANT CONNECT ON DATABASE library_db TO library_app;
GRANT USAGE ON SCHEMA public TO library_app;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO library_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO library_app;
```

### 2. Настроить окружение
```bash
cp .env.example .env
# Отредактировать .env — указать пароль БД
```

### 3. Запустить приложение
```bash
mvn spring-boot:run
```

API доступен на `http://localhost:8080`

## 📁 Структура проекта

```
src/main/java/com/library/
├── LibraryApplication.java          # Точка входа
├── model/                           # JPA-сущности
│   ├── Author.java
│   ├── Category.java
│   ├── Book.java
│   ├── Reader.java
│   ├── Loan.java
│   └── Reservation.java
├── repository/                      # Spring Data репозитории
│   ├── AuthorRepository.java
│   ├── CategoryRepository.java
│   ├── BookRepository.java
│   ├── ReaderRepository.java
│   ├── LoanRepository.java
│   └── ReservationRepository.java
├── service/                         # Бизнес-логика
│   ├── BookService.java
│   ├── ReaderService.java
│   └── OperationService.java        # 5 бизнес-операций
├── controller/                      # REST-контроллеры
│   ├── AuthorController.java
│   ├── CategoryController.java
│   ├── BookController.java
│   ├── ReaderController.java
│   └── OperationController.java
├── dto/                             # DTO для запросов
│   ├── IssueBookRequest.java
│   ├── ReturnBookRequest.java
│   ├── ReserveBookRequest.java
│   ├── RenewLoanRequest.java
│   ├── BlockReaderRequest.java
│   └── OperationResponse.java
└── exception/                       # Обработка ошибок
    ├── BusinessException.java
    └── GlobalExceptionHandler.java

src/main/resources/
├── application.properties
└── db/migration/
    ├── V1__create_tables.sql
    └── V2__insert_test_data.sql
```

## 🔒 Безопасность

- Чувствительные данные вынесены в `.env`
- Пользователь БД `library_app` имеет только SELECT, INSERT, UPDATE
- Пессимистическая блокировка (SELECT FOR UPDATE) при выдаче книги
- Транзакционность всех бизнес-операций (`@Transactional`)

## 📖 Сценарий использования

1. `POST /api/readers` — регистрация читателя
2. `GET /api/books` — просмотр каталога
3. `POST /api/operations/issue` — выдача книги
4. `POST /api/operations/reserve` — бронирование недоступной книги
5. `PUT /api/operations/renew` — продление выдачи
6. `POST /api/operations/return` — возврат книги
7. `PUT /api/operations/block-reader` — блокировка нарушителя
