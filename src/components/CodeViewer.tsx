import { useState } from 'react';

interface CodeFile {
  name: string;
  path: string;
  language: string;
  content: string;
}

const codeFiles: CodeFile[] = [
  {
    name: 'OperationService.java',
    path: 'src/main/java/com/library/service/OperationService.java',
    language: 'java',
    content: `@Service
@RequiredArgsConstructor
public class OperationService {

    private final BookRepository bookRepository;
    private final ReaderRepository readerRepository;
    private final LoanRepository loanRepository;
    private final ReservationRepository reservationRepository;

    /**
     * Бизнес-операция 1: Выдать книгу читателю
     */
    @Transactional
    public OperationResponse issueBook(IssueBookRequest request) {
        // Блокируем строку книги (pessimistic lock)
        Book book = bookRepository.findByIdForUpdate(request.getBookId())
                .orElseThrow(() -> new BusinessException("Книга не найдена"));

        Reader reader = readerRepository.findById(request.getReaderId())
                .orElseThrow(() -> new BusinessException("Читатель не найден"));

        // Проверка: книга доступна
        if (book.getAvailableCopies() <= 0) {
            throw new BusinessException("Книга недоступна");
        }

        // Проверка: нет просроченных выдач
        List<Loan> overdueLoans = loanRepository
                .findByReaderIdAndStatus(reader.getId(), "overdue");
        if (!overdueLoans.isEmpty()) {
            throw new BusinessException("У читателя есть просрочки");
        }

        // Проверка: лимит книг
        List<Loan> activeLoans = loanRepository
                .findByReaderIdAndStatus(reader.getId(), "active");
        if (activeLoans.size() >= reader.getMaxBooksAllowed()) {
            throw new BusinessException("Превышен лимит книг");
        }

        // Уменьшаем доступные экземпляры
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        // Создаём выдачу
        Loan loan = Loan.builder()
                .reader(reader)
                .book(book)
                .loanDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(14))
                .status("active")
                .fineAmount(BigDecimal.ZERO)
                .renewalCount(0)
                .build();
        loan = loanRepository.save(loan);

        // Конвертируем активную бронь
        reservationRepository.findByReaderIdAndBookIdAndStatus(
                reader.getId(), book.getId(), "active")
                .ifPresent(res -> {
                    res.setStatus("fulfilled");
                    reservationRepository.save(res);
                });

        return OperationResponse.builder()
                .success(true)
                .message("Книга выдана")
                .entityId(loan.getId())
                .build();
    }

    /**
     * Бизнес-операция 2: Вернуть книгу
     */
    @Transactional
    public OperationResponse returnBook(ReturnBookRequest request) {
        Loan loan = loanRepository.findById(request.getLoanId())
                .orElseThrow(() -> new BusinessException("Выдача не найдена"));

        Book book = loan.getBook();
        Reader reader = loan.getReader();
        LocalDate today = LocalDate.now();

        // Расчёт штрафа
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

        // Обновляем рейтинг
        int ratingChange = daysOverdue > 0 ? -10 : 5;
        reader.setRating(Math.min(100, Math.max(0,
                reader.getRating() + ratingChange)));
        readerRepository.save(reader);

        return OperationResponse.builder()
                .success(true)
                .fineAmount(fine)
                .ratingChange(ratingChange)
                .build();
    }

    // ... остальные бизнес-операции
}`,
  },
  {
    name: 'Book.java',
    path: 'src/main/java/com/library/model/Book.java',
    language: 'java',
    content: `@Entity
@Table(name = "books")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title", nullable = false, length = 300)
    private String title;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    private Author author;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(name = "isbn", unique = true, length = 20)
    private String isbn;

    @Column(name = "year_published", nullable = false)
    private Integer yearPublished;

    @Column(name = "total_copies", nullable = false)
    private Integer totalCopies;

    @Column(name = "available_copies", nullable = false)
    private Integer availableCopies;

    @OneToMany(mappedBy = "book", fetch = FetchType.LAZY)
    private List<Loan> loans;

    @OneToMany(mappedBy = "book", fetch = FetchType.LAZY)
    private List<Reservation> reservations;
}`,
  },
  {
    name: 'OperationController.java',
    path: 'src/main/java/com/library/controller/OperationController.java',
    language: 'java',
    content: `@RestController
@RequestMapping("/api/operations")
@RequiredArgsConstructor
public class OperationController {

    private final OperationService operationService;

    @PostMapping("/issue")
    public ResponseEntity<OperationResponse> issueBook(
            @Valid @RequestBody IssueBookRequest request) {
        OperationResponse response = operationService.issueBook(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/return")
    public ResponseEntity<OperationResponse> returnBook(
            @Valid @RequestBody ReturnBookRequest request) {
        OperationResponse response = operationService.returnBook(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reserve")
    public ResponseEntity<OperationResponse> reserveBook(
            @Valid @RequestBody ReserveBookRequest request) {
        OperationResponse response = operationService.reserveBook(request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/renew")
    public ResponseEntity<OperationResponse> renewLoan(
            @Valid @RequestBody RenewLoanRequest request) {
        OperationResponse response = operationService.renewLoan(request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/block-reader")
    public ResponseEntity<OperationResponse> blockReader(
            @Valid @RequestBody BlockReaderRequest request) {
        OperationResponse response = operationService.blockReader(request);
        return ResponseEntity.ok(response);
    }
}`,
  },
  {
    name: 'V1__create_tables.sql',
    path: 'src/main/resources/db/migration/V1__create_tables.sql',
    language: 'sql',
    content: `-- Таблица авторов
CREATE TABLE authors (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    birth_year  INTEGER NOT NULL,
    country     VARCHAR(100) NOT NULL
);

-- Таблица категорий
CREATE TABLE categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(150) NOT NULL UNIQUE,
    description TEXT
);

-- Таблица книг
CREATE TABLE books (
    id               SERIAL PRIMARY KEY,
    title            VARCHAR(300) NOT NULL,
    author_id        INTEGER NOT NULL REFERENCES authors(id),
    category_id      INTEGER NOT NULL REFERENCES categories(id),
    isbn             VARCHAR(20) UNIQUE,
    year_published   INTEGER NOT NULL,
    total_copies     INTEGER NOT NULL CHECK (total_copies > 0),
    available_copies INTEGER NOT NULL CHECK (available_copies >= 0)
);

-- Таблица читателей
CREATE TABLE readers (
    id                SERIAL PRIMARY KEY,
    first_name        VARCHAR(100) NOT NULL,
    last_name         VARCHAR(100) NOT NULL,
    email             VARCHAR(200) NOT NULL UNIQUE,
    phone             VARCHAR(20),
    registration_date DATE NOT NULL DEFAULT CURRENT_DATE,
    max_books_allowed INTEGER NOT NULL DEFAULT 5,
    rating            INTEGER NOT NULL DEFAULT 50 
                      CHECK (rating BETWEEN 0 AND 100)
);

-- Таблица выдач
CREATE TABLE loans (
    id             SERIAL PRIMARY KEY,
    reader_id      INTEGER NOT NULL REFERENCES readers(id),
    book_id        INTEGER NOT NULL REFERENCES books(id),
    loan_date      DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date       DATE NOT NULL,
    return_date    DATE,
    status         VARCHAR(20) NOT NULL DEFAULT 'active',
    fine_amount    DECIMAL(10,2) NOT NULL DEFAULT 0,
    renewal_count  INTEGER NOT NULL DEFAULT 0
);

-- Таблица бронирований
CREATE TABLE reservations (
    id                SERIAL PRIMARY KEY,
    reader_id         INTEGER NOT NULL REFERENCES readers(id),
    book_id           INTEGER NOT NULL REFERENCES books(id),
    reservation_date  DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry_date       DATE NOT NULL,
    status            VARCHAR(20) NOT NULL DEFAULT 'active'
);`,
  },
  {
    name: 'application.properties',
    path: 'src/main/resources/application.properties',
    language: 'properties',
    content: `# PostgreSQL
spring.datasource.url=jdbc:postgresql://\${DB_HOST:localhost}:\${DB_PORT:5432}/\${DB_NAME:library_db}
spring.datasource.username=\${DB_USER:library_app}
spring.datasource.password=\${DB_PASSWORD:secret}

# JPA / Hibernate
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# Flyway
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration

# Server
server.port=8080`,
  },
  {
    name: 'pom.xml',
    path: 'pom.xml',
    language: 'xml',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.5</version>
    </parent>

    <groupId>com.library</groupId>
    <artifactId>library-management</artifactId>
    <version>1.0.0</version>

    <properties>
        <java.version>17</java.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-core</artifactId>
        </dependency>
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>
    </dependencies>
</project>`,
  },
];

export default function CodeViewer() {
  const [selectedFile, setSelectedFile] = useState(codeFiles[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">💻 Исходный код</h2>
        <p className="text-gray-600">
          Ключевые файлы Java-проекта. Нажмите «Копировать» чтобы скопировать код.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* File list */}
        <div className="space-y-1">
          {codeFiles.map((file) => (
            <button
              key={file.path}
              onClick={() => setSelectedFile(file)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                selectedFile.path === file.path
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">
                  {file.language === 'java' ? '☕' : file.language === 'sql' ? '🗄' : file.language === 'xml' ? '📋' : '⚙️'}
                </span>
                <span className="text-sm font-medium text-gray-800 truncate">{file.name}</span>
              </div>
              <div className="text-xs text-gray-500 mt-1 truncate">{file.path}</div>
            </button>
          ))}
        </div>

        {/* Code display */}
        <div className="lg:col-span-3">
          <div className="bg-gray-900 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <span className="text-sm text-gray-400 ml-2 font-mono">{selectedFile.name}</span>
              </div>
              <button
                onClick={handleCopy}
                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded text-xs transition-colors"
              >
                {copied ? '✓ Скопировано' : '📋 Копировать'}
              </button>
            </div>
            <div className="p-4 overflow-x-auto max-h-[600px] overflow-y-auto">
              <pre className="text-sm font-mono text-gray-300 leading-relaxed">
                <code>{selectedFile.content}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
