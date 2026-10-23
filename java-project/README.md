# 📚 Library Management System

Система управления библиотекой на Java/Spring Boot с PostgreSQL.

## 🚀 Как запустить

1. Установите PostgreSQL
2. Создайте базу данных:
   ```bash
   createdb library_db
   ```
3. Настройте `application.properties` (укажите пароль БД)
4. Запустите приложение:
   ```bash
   mvn spring-boot:run
   ```
5. API доступен на `http://localhost:8080`

## 📊 Структура БД

**6 таблиц:**
- `authors` — авторы книг
- `categories` — категории/жанры
- `books` — книги (связаны с авторами и категориями)
- `readers` — читатели
- `loans` — выдачи книг
- `reservations` — бронирования

**Связи:**
- Author → Book (1:N)
- Category → Book (1:N)
- Reader → Loan (1:N)
- Book → Loan (1:N)
- Reader → Reservation (1:N)
- Book → Reservation (1:N)

## ⭐ Бизнес-операции

### 1. Выдать книгу
```bash
POST /api/operations/issue
Body: {"readerId": 1, "bookId": 3}
```
Проверяет: доступность книги, просрочки у читателя, лимит книг.

### 2. Вернуть книгу
```bash
POST /api/operations/return
Body: {"loanId": 2}
```
Рассчитывает штраф (50₽/день просрочки), обновляет рейтинг читателя.

### 3. Забронировать книгу
```bash
POST /api/operations/reserve
Body: {"readerId": 3, "bookId": 5}
```
Бронирует недоступную книгу на 7 дней.

### 4. Продлить выдачу
```bash
PUT /api/operations/renew
Body: {"loanId": 2}
```
Продлевает срок на 14 дней (максимум 2 раза).

### 5. Заблокировать читателя
```bash
PUT /api/operations/block-reader
Body: {"readerId": 2}
```
Блокирует читателя с просрочками.

## 📁 Структура проекта

```
src/main/java/com/library/
├── LibraryApplication.java      # Точка входа
├── model/                        # 6 сущностей (JPA)
├── repository/                   # 6 репозиториев (Spring Data JPA)
├── service/
│   └── OperationService.java    # 5 бизнес-операций
└── controller/                   # 5 контроллеров (CRUD + операции)
```

## 🛠 Технологии

- Java 17
- Spring Boot 3.3.5
- Spring Data JPA
- PostgreSQL
- Flyway (миграции)
- Maven
