# Library Management System

Система управления библиотекой. Java + Spring Boot + PostgreSQL.

## Запуск

1. Создать БД: `createdb library_db`
2. Указать пароль в `src/main/resources/application.properties`
3. Запустить `LibraryApplication.java` в IntelliJ IDEA

## Структура БД

6 таблиц: authors, categories, books, readers, loans, reservations

## Бизнес-операции

1. Выдать книгу - POST /api/operations/issue
2. Вернуть книгу - POST /api/operations/return
3. Забронировать - POST /api/operations/reserve
4. Продлить выдачу - PUT /api/operations/renew
5. Заблокировать читателя - PUT /api/operations/block-reader
