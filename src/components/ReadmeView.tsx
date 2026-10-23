export default function ReadmeView() {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8">
        <div className="prose prose-sm max-w-none">
          <h1 className="text-3xl font-bold text-gray-900 border-b pb-3 mb-6">
            📚 Library Management System
          </h1>
          <p className="text-gray-600 text-lg">
            Система управления библиотекой — REST API сервис для учёта книг, читателей, выдач и бронирований с поддержкой бизнес-операций.
          </p>

          <h2 className="text-xl font-bold text-gray-800 mt-8 mb-3">🎯 Назначение</h2>
          <p className="text-gray-700">
            Приложение автоматизирует работу публичной библиотеки: регистрацию читателей, учёт книжного фонда, оформление выдач и возвратов, бронирование, контроль сроков и штрафов.
          </p>

          <h2 className="text-xl font-bold text-gray-800 mt-8 mb-3">🏗 Предметная модель</h2>
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Сущности:</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>📕 <strong>Author</strong> — автор книги (имя, год рождения, страна)</li>
                  <li>📂 <strong>Category</strong> — категория/жанр (название, описание)</li>
                  <li>📗 <strong>Book</strong> — книга (название, автор, категория, ISBN, экземпляры)</li>
                  <li>👤 <strong>Reader</strong> — читатель (ФИО, контакты, лимит, рейтинг)</li>
                  <li>📋 <strong>Loan</strong> — выдача (читатель, книга, даты, штраф)</li>
                  <li>🔖 <strong>Reservation</strong> — бронирование (читатель, книга, срок)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Связи:</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>Author → Books (1:N) — у автора много книг</li>
                  <li>Category → Books (1:N) — в категории много книг</li>
                  <li>Reader → Loans (1:N) — у читателя много выдач</li>
                  <li>Book → Loans (1:N) — у книги много выдач</li>
                  <li>Reader → Reservations (1:N) — у читателя много броней</li>
                  <li>Book → Reservations (1:N) — у книги много броней</li>
                </ul>
              </div>
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-800 mt-8 mb-3">⭐ Бизнес-операции</h2>
          <div className="space-y-4">
            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="font-bold text-gray-800">1. Выдача книги читателю</h3>
              <p className="text-sm text-gray-600 mt-1">
                <code className="bg-gray-100 px-1 rounded">POST /api/operations/issue</code>
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Оформляет выдачу книги. Проверяет: наличие свободных экземпляров, отсутствие просрочек у читателя, соблюдение лимита. Конвертирует активную бронь (если есть).
              </p>
              <p className="text-xs text-gray-500 mt-1">Затрагивает: Book, Reader, Loan, Reservation</p>
            </div>

            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="font-bold text-gray-800">2. Возврат книги</h3>
              <p className="text-sm text-gray-600 mt-1">
                <code className="bg-gray-100 px-1 rounded">POST /api/operations/return</code>
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Принимает возврат. Рассчитывает штраф (50₽/день просрочки). Обновляет рейтинг читателя (+5 за вовремя, -10 за просрочку).
              </p>
              <p className="text-xs text-gray-500 mt-1">Затрагивает: Loan, Book, Reader</p>
            </div>

            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="font-bold text-gray-800">3. Бронирование книги</h3>
              <p className="text-sm text-gray-600 mt-1">
                <code className="bg-gray-100 px-1 rounded">POST /api/operations/reserve</code>
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Создаёт бронь на недоступную книгу (available = 0). Действует 7 дней. Нельзя бронировать, если книга доступна.
              </p>
              <p className="text-xs text-gray-500 mt-1">Затрагивает: Book, Reader, Reservation</p>
            </div>

            <div className="border-l-4 border-yellow-500 pl-4">
              <h3 className="font-bold text-gray-800">4. Продление выдачи</h3>
              <p className="text-sm text-gray-600 mt-1">
                <code className="bg-gray-100 px-1 rounded">PUT /api/operations/renew</code>
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Продлевает срок на 14 дней. Нельзя продлить, если есть бронь, если уже продлевали 2+ раз, или до срока осталось менее 3 дней.
              </p>
              <p className="text-xs text-gray-500 mt-1">Затрагивает: Loan, Book, Reservation</p>
            </div>

            <div className="border-l-4 border-red-500 pl-4">
              <h3 className="font-bold text-gray-800">5. Блокировка читателя</h3>
              <p className="text-sm text-gray-600 mt-1">
                <code className="bg-gray-100 px-1 rounded">PUT /api/operations/block-reader</code>
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Блокирует читателя с систематическими просрочками (3+ просрочки или штраф &gt; 500₽). Все активные выдачи → overdue, брони отменяются, лимит книг = 0.
              </p>
              <p className="text-xs text-gray-500 mt-1">Затрагивает: Reader, Loan, Reservation</p>
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-800 mt-8 mb-3">🛠 Технологии</h2>
          <div className="flex flex-wrap gap-2">
            {['Java 17', 'Spring Boot 3', 'PostgreSQL 15', 'Spring Data JPA', 'Hibernate', 'Flyway', 'Maven'].map(tech => (
              <span key={tech} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">{tech}</span>
            ))}
          </div>

          <h2 className="text-xl font-bold text-gray-800 mt-8 mb-3">🔒 Безопасность</h2>
          <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
            <li>Чувствительные данные (пароль БД) вынесены в <code className="bg-gray-100 px-1 rounded">.env</code> / <code className="bg-gray-100 px-1 rounded">application.properties</code></li>
            <li>Пользователь БД <code className="bg-gray-100 px-1 rounded">library_app</code> имеет только SELECT, INSERT, UPDATE</li>
            <li>Нет доступа к DROP/ALTER/TRUNCATE для прикладного пользователя</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-800 mt-8 mb-3">🚀 Запуск</h2>
          <div className="bg-gray-900 rounded-lg p-4 text-sm font-mono text-gray-300">
            <pre>{`# Клонировать репозиторий
git clone https://github.com/example/library-management.git
cd library-management

# Настроить .env
cp .env.example .env
# Указать DATABASE_URL, DATABASE_USER, DATABASE_PASSWORD

# Запустить PostgreSQL и создать БД
createdb library_db

# Запустить приложение
mvn spring-boot:run

# API доступен на http://localhost:8080`}</pre>
          </div>

          <h2 className="text-xl font-bold text-gray-800 mt-8 mb-3">📁 Структура проекта</h2>
          <div className="bg-gray-900 rounded-lg p-4 text-sm font-mono text-gray-300">
            <pre>{`src/
├── main/
│   ├── java/com/library/
│   │   ├── controller/       # REST контроллеры
│   │   │   ├── AuthorController.java
│   │   │   ├── BookController.java
│   │   │   ├── ReaderController.java
│   │   │   └── OperationController.java  # Бизнес-операции
│   │   ├── service/          # Бизнес-логика
│   │   │   ├── BookService.java
│   │   │   ├── LoanService.java
│   │   │   └── OperationService.java
│   │   ├── repository/       # JPA репозитории
│   │   ├── model/            # JPA сущности
│   │   │   ├── Author.java
│   │   │   ├── Book.java
│   │   │   ├── Reader.java
│   │   │   ├── Loan.java
│   │   │   └── Reservation.java
│   │   ├── dto/              # DTO для запросов/ответов
│   │   └── exception/        # Обработка ошибок
│   └── resources/
│       ├── application.properties
│       └── db/migration/     # Flyway миграции
│           ├── V1__create_authors.sql
│           ├── V2__create_books.sql
│           ├── V3__create_readers.sql
│           ├── V4__create_loans.sql
│           └── V5__create_reservations.sql
└── test/                     # Тесты`}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
