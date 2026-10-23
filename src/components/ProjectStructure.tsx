import { useState } from 'react';

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  language?: string;
}

const projectStructure: FileNode = {
  name: 'library-management',
  path: 'java-project',
  type: 'folder',
  children: [
    { name: 'pom.xml', path: 'java-project/pom.xml', type: 'file', language: 'xml' },
    { name: 'README.md', path: 'java-project/README.md', type: 'file', language: 'markdown' },
    { name: '.env.example', path: 'java-project/.env.example', type: 'file', language: 'env' },
    { name: 'postman_collection.json', path: 'java-project/postman_collection.json', type: 'file', language: 'json' },
    {
      name: 'src',
      path: 'java-project/src',
      type: 'folder',
      children: [
        {
          name: 'main',
          path: 'java-project/src/main',
          type: 'folder',
          children: [
            {
              name: 'java/com/library',
              path: 'java-project/src/main/java/com/library',
              type: 'folder',
              children: [
                { name: 'LibraryApplication.java', path: 'java-project/src/main/java/com/library/LibraryApplication.java', type: 'file', language: 'java' },
                {
                  name: 'model',
                  path: 'java-project/src/main/java/com/library/model',
                  type: 'folder',
                  children: [
                    { name: 'Author.java', path: 'java-project/src/main/java/com/library/model/Author.java', type: 'file', language: 'java' },
                    { name: 'Category.java', path: 'java-project/src/main/java/com/library/model/Category.java', type: 'file', language: 'java' },
                    { name: 'Book.java', path: 'java-project/src/main/java/com/library/model/Book.java', type: 'file', language: 'java' },
                    { name: 'Reader.java', path: 'java-project/src/main/java/com/library/model/Reader.java', type: 'file', language: 'java' },
                    { name: 'Loan.java', path: 'java-project/src/main/java/com/library/model/Loan.java', type: 'file', language: 'java' },
                    { name: 'Reservation.java', path: 'java-project/src/main/java/com/library/model/Reservation.java', type: 'file', language: 'java' },
                  ],
                },
                {
                  name: 'repository',
                  path: 'java-project/src/main/java/com/library/repository',
                  type: 'folder',
                  children: [
                    { name: 'AuthorRepository.java', path: 'java-project/src/main/java/com/library/repository/AuthorRepository.java', type: 'file', language: 'java' },
                    { name: 'BookRepository.java', path: 'java-project/src/main/java/com/library/repository/BookRepository.java', type: 'file', language: 'java' },
                    { name: 'ReaderRepository.java', path: 'java-project/src/main/java/com/library/repository/ReaderRepository.java', type: 'file', language: 'java' },
                    { name: 'LoanRepository.java', path: 'java-project/src/main/java/com/library/repository/LoanRepository.java', type: 'file', language: 'java' },
                    { name: 'ReservationRepository.java', path: 'java-project/src/main/java/com/library/repository/ReservationRepository.java', type: 'file', language: 'java' },
                  ],
                },
                {
                  name: 'service',
                  path: 'java-project/src/main/java/com/library/service',
                  type: 'folder',
                  children: [
                    { name: 'BookService.java', path: 'java-project/src/main/java/com/library/service/BookService.java', type: 'file', language: 'java' },
                    { name: 'ReaderService.java', path: 'java-project/src/main/java/com/library/service/ReaderService.java', type: 'file', language: 'java' },
                    { name: 'OperationService.java', path: 'java-project/src/main/java/com/library/service/OperationService.java', type: 'file', language: 'java' },
                  ],
                },
                {
                  name: 'controller',
                  path: 'java-project/src/main/java/com/library/controller',
                  type: 'folder',
                  children: [
                    { name: 'AuthorController.java', path: 'java-project/src/main/java/com/library/controller/AuthorController.java', type: 'file', language: 'java' },
                    { name: 'BookController.java', path: 'java-project/src/main/java/com/library/controller/BookController.java', type: 'file', language: 'java' },
                    { name: 'ReaderController.java', path: 'java-project/src/main/java/com/library/controller/ReaderController.java', type: 'file', language: 'java' },
                    { name: 'OperationController.java', path: 'java-project/src/main/java/com/library/controller/OperationController.java', type: 'file', language: 'java' },
                  ],
                },
                {
                  name: 'dto',
                  path: 'java-project/src/main/java/com/library/dto',
                  type: 'folder',
                  children: [
                    { name: 'IssueBookRequest.java', path: 'java-project/src/main/java/com/library/dto/IssueBookRequest.java', type: 'file', language: 'java' },
                    { name: 'ReturnBookRequest.java', path: 'java-project/src/main/java/com/library/dto/ReturnBookRequest.java', type: 'file', language: 'java' },
                    { name: 'ReserveBookRequest.java', path: 'java-project/src/main/java/com/library/dto/ReserveBookRequest.java', type: 'file', language: 'java' },
                    { name: 'OperationResponse.java', path: 'java-project/src/main/java/com/library/dto/OperationResponse.java', type: 'file', language: 'java' },
                  ],
                },
                {
                  name: 'exception',
                  path: 'java-project/src/main/java/com/library/exception',
                  type: 'folder',
                  children: [
                    { name: 'BusinessException.java', path: 'java-project/src/main/java/com/library/exception/BusinessException.java', type: 'file', language: 'java' },
                    { name: 'GlobalExceptionHandler.java', path: 'java-project/src/main/java/com/library/exception/GlobalExceptionHandler.java', type: 'file', language: 'java' },
                  ],
                },
              ],
            },
            {
              name: 'resources',
              path: 'java-project/src/main/resources',
              type: 'folder',
              children: [
                { name: 'application.properties', path: 'java-project/src/main/resources/application.properties', type: 'file', language: 'properties' },
                {
                  name: 'db/migration',
                  path: 'java-project/src/main/resources/db/migration',
                  type: 'folder',
                  children: [
                    { name: 'V1__create_tables.sql', path: 'java-project/src/main/resources/db/migration/V1__create_tables.sql', type: 'file', language: 'sql' },
                    { name: 'V2__insert_test_data.sql', path: 'java-project/src/main/resources/db/migration/V2__insert_test_data.sql', type: 'file', language: 'sql' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

function FileTree({ node, depth = 0 }: { node: FileNode; depth?: number }) {
  const [isOpen, setIsOpen] = useState(depth < 3);

  const icon = () => {
    if (node.type === 'folder') return isOpen ? '📂' : '📁';
    if (node.name.endsWith('.java')) return '☕';
    if (node.name.endsWith('.sql')) return '🗄';
    if (node.name.endsWith('.xml')) return '📋';
    if (node.name.endsWith('.properties')) return '⚙️';
    if (node.name.endsWith('.json')) return '📦';
    if (node.name.endsWith('.md')) return '📄';
    return '📄';
  };

  return (
    <div style={{ marginLeft: depth * 16 }}>
      <div
        className={`flex items-center gap-2 py-1 px-2 rounded cursor-pointer hover:bg-gray-100 text-sm ${
          node.type === 'folder' ? 'font-medium text-gray-800' : 'text-gray-600'
        }`}
        onClick={() => node.type === 'folder' && setIsOpen(!isOpen)}
      >
        <span>{icon()}</span>
        <span>{node.name}</span>
        {node.type === 'folder' && (
          <span className="text-xs text-gray-400 ml-auto">{isOpen ? '▼' : '▶'}</span>
        )}
      </div>
      {node.type === 'folder' && isOpen && node.children && (
        <div>
          {node.children.map((child, i) => (
            <FileTree key={i} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProjectStructure() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">📂 Структура Java-проекта</h2>
        <p className="text-gray-600">
          Полный проект Spring Boot, готовый к открытию в IntelliJ IDEA 2026.
          Откройте папку <code className="bg-gray-100 px-2 py-0.5 rounded">java-project</code> как Maven-проект.
        </p>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <h3 className="font-bold text-blue-800 mb-3">🚀 Как открыть в IntelliJ IDEA</h3>
        <ol className="space-y-2 text-sm text-blue-900 list-decimal list-inside">
          <li>Скопируйте папку <code className="bg-blue-100 px-1 rounded">java-project</code> на ваш компьютер</li>
          <li>Откройте IntelliJ IDEA → <strong>File → Open</strong> → выберите папку <code className="bg-blue-100 px-1 rounded">java-project</code></li>
          <li>IDEA автоматически определит Maven-проект по <code className="bg-blue-100 px-1 rounded">pom.xml</code></li>
          <li>Дождитесь загрузки зависимостей (Maven → Reload)</li>
          <li>Настройте <code className="bg-blue-100 px-1 rounded">.env</code> или <code className="bg-blue-100 px-1 rounded">application.properties</code> с данными PostgreSQL</li>
          <li>Запустите <code className="bg-blue-100 px-1 rounded">LibraryApplication.java</code></li>
        </ol>
      </div>

      {/* File tree */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 overflow-x-auto">
        <h3 className="font-semibold text-gray-700 mb-3">Дерево файлов</h3>
        <FileTree node={projectStructure} />
      </div>

      {/* Key files count */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-orange-600">6</div>
          <div className="text-xs text-gray-500 mt-1">JPA-сущностей</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">6</div>
          <div className="text-xs text-gray-500 mt-1">Репозиториев</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600">5</div>
          <div className="text-xs text-gray-500 mt-1">Контроллеров</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">3</div>
          <div className="text-xs text-gray-500 mt-1">Сервиса</div>
        </div>
      </div>

      {/* Architecture diagram */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="font-semibold text-gray-700 mb-4">🏛 Архитектура (слои)</h3>
        <div className="space-y-3">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="font-bold text-blue-800 text-sm">🌐 Controller Layer</div>
            <div className="text-xs text-blue-600 mt-1">REST endpoints, валидация запросов, HTTP-ответы</div>
            <div className="flex flex-wrap gap-1 mt-2">
              {['AuthorController', 'BookController', 'ReaderController', 'OperationController'].map(c => (
                <span key={c} className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded font-mono">{c}</span>
              ))}
            </div>
          </div>
          <div className="text-center text-gray-400">↓</div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="font-bold text-green-800 text-sm">⚡ Service Layer (Бизнес-логика)</div>
            <div className="text-xs text-green-600 mt-1">Бизнес-операции, транзакции, проверки предусловий</div>
            <div className="flex flex-wrap gap-1 mt-2">
              {['OperationService', 'BookService', 'ReaderService'].map(c => (
                <span key={c} className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded font-mono">{c}</span>
              ))}
            </div>
          </div>
          <div className="text-center text-gray-400">↓</div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <div className="font-bold text-purple-800 text-sm">🗄 Repository Layer (Данные)</div>
            <div className="text-xs text-purple-600 mt-1">Spring Data JPA, запросы к PostgreSQL</div>
            <div className="flex flex-wrap gap-1 mt-2">
              {['BookRepository', 'LoanRepository', 'ReaderRepository', 'ReservationRepository'].map(c => (
                <span key={c} className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded font-mono">{c}</span>
              ))}
            </div>
          </div>
          <div className="text-center text-gray-400">↓</div>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
            <div className="font-bold text-orange-800 text-sm">🐘 PostgreSQL Database</div>
            <div className="text-xs text-orange-600 mt-1">6 таблиц, FK-связи, CHECK-ограничения, индексы</div>
          </div>
        </div>
      </div>
    </div>
  );
}
