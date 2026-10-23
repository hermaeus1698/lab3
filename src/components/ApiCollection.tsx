import { useState } from 'react';

interface ApiEndpoint {
  group: string;
  method: string;
  path: string;
  description: string;
  body?: string;
  response?: string;
  isBusinessOp?: boolean;
}

const endpoints: ApiEndpoint[] = [
  // Authors CRUD
  { group: 'Авторы (CRUD)', method: 'GET', path: '/api/authors', description: 'Получить список всех авторов', response: '[{"id":1,"name":"Фёдор Достоевский","birthYear":1821,"country":"Россия"}, ...]' },
  { group: 'Авторы (CRUD)', method: 'GET', path: '/api/authors/:id', description: 'Получить автора по ID', response: '{"id":1,"name":"Фёдор Достоевский","birthYear":1821,"country":"Россия"}' },
  { group: 'Авторы (CRUD)', method: 'POST', path: '/api/authors', description: 'Создать нового автора', body: '{"name":"Антон Чехов","birthYear":1860,"country":"Россия"}', response: '{"id":6,"name":"Антон Чехов","birthYear":1860,"country":"Russia"}' },
  { group: 'Авторы (CRUD)', method: 'PUT', path: '/api/authors/:id', description: 'Обновить данные автора', body: '{"name":"Ф.М. Достоевский","birthYear":1821,"country":"Российская империя"}' },
  { group: 'Авторы (CRUD)', method: 'DELETE', path: '/api/authors/:id', description: 'Удалить автора (если нет связанных книг)' },

  // Categories CRUD
  { group: 'Категории (CRUD)', method: 'GET', path: '/api/categories', description: 'Получить все категории' },
  { group: 'Категории (CRUD)', method: 'GET', path: '/api/categories/:id', description: 'Получить категорию по ID' },
  { group: 'Категории (CRUD)', method: 'POST', path: '/api/categories', description: 'Создать категорию', body: '{"name":"Детектив","description":"Детективная литература"}' },
  { group: 'Категории (CRUD)', method: 'PUT', path: '/api/categories/:id', description: 'Обновить категорию', body: '{"description":"Классические произведения мировой литературы"}' },
  { group: 'Категории (CRUD)', method: 'DELETE', path: '/api/categories/:id', description: 'Удалить категорию (если нет связанных книг)' },

  // Books CRUD
  { group: 'Книги (CRUD)', method: 'GET', path: '/api/books', description: 'Получить список книг', response: '[{"id":1,"title":"Преступление и наказание","authorId":1,"categoryId":1,...}]' },
  { group: 'Книги (CRUD)', method: 'GET', path: '/api/books/:id', description: 'Получить книгу по ID' },
  { group: 'Книги (CRUD)', method: 'POST', path: '/api/books', description: 'Добавить книгу', body: '{"title":"Братья Карамазовы","authorId":1,"categoryId":1,"isbn":"978-5-389-04927-3","yearPublished":1880,"totalCopies":3,"availableCopies":3}' },
  { group: 'Книги (CRUD)', method: 'PUT', path: '/api/books/:id', description: 'Обновить книгу', body: '{"totalCopies":6,"availableCopies":4}' },
  { group: 'Книги (CRUD)', method: 'DELETE', path: '/api/books/:id', description: 'Удалить книгу (если нет активных выдач)' },

  // Readers CRUD
  { group: 'Читатели (CRUD)', method: 'GET', path: '/api/readers', description: 'Получить список читателей' },
  { group: 'Читатели (CRUD)', method: 'GET', path: '/api/readers/:id', description: 'Получить читателя по ID' },
  { group: 'Читатели (CRUD)', method: 'POST', path: '/api/readers', description: 'Зарегистрировать читателя', body: '{"firstName":"Олег","lastName":"Новиков","email":"oleg@mail.ru","phone":"+7-900-444-5566"}' },
  { group: 'Читатели (CRUD)', method: 'PUT', path: '/api/readers/:id', description: 'Обновить данные читателя', body: '{"phone":"+7-900-555-6677"}' },
  { group: 'Читатели (CRUD)', method: 'DELETE', path: '/api/readers/:id', description: 'Удалить читателя (если нет активных выдач)' },

  // Loans CRUD
  { group: 'Выдачи (CRUD)', method: 'GET', path: '/api/loans', description: 'Получить все выдачи' },
  { group: 'Выдачи (CRUD)', method: 'GET', path: '/api/loans/:id', description: 'Получить выдачу по ID' },

  // Business Operations
  { group: 'Бизнес-операции', method: 'POST', path: '/api/operations/issue', description: '🔸 Выдать книгу читателю', body: '{"readerId":1,"bookId":1}', response: '{"loanId":5,"dueDate":"2025-03-01","message":"Книга выдана"}', isBusinessOp: true },
  { group: 'Бизнес-операции', method: 'POST', path: '/api/operations/return', description: '🔸 Вернуть книгу (с расчётом штрафа)', body: '{"loanId":2}', response: '{"fineAmount":0,"ratingChange":5,"message":"Книга возвращена вовремя"}', isBusinessOp: true },
  { group: 'Бизнес-операции', method: 'POST', path: '/api/operations/reserve', description: '🔸 Забронировать недоступную книгу', body: '{"readerId":3,"bookId":4}', response: '{"reservationId":3,"expiryDate":"2025-02-22","message":"Бронь оформлена"}', isBusinessOp: true },
  { group: 'Бизнес-операции', method: 'PUT', path: '/api/operations/renew', description: '🔸 Продлить выдачу на 14 дней', body: '{"loanId":2}', response: '{"newDueDate":"2025-03-01","renewalCount":1,"message":"Выдача продлена"}', isBusinessOp: true },
  { group: 'Бизнес-операции', method: 'PUT', path: '/api/operations/block-reader', description: '🔸 Заблокировать читателя с просрочками', body: '{"readerId":2}', response: '{"blocked":true,"cancelledReservations":1,"message":"Читатель заблокирован"}', isBusinessOp: true },
];

export default function ApiCollection() {
  const [expandedGroup, setExpandedGroup] = useState<string | null>('Бизнес-операции');
  const [showScenario, setShowScenario] = useState(false);

  const groups = [...new Set(endpoints.map(e => e.group))];

  const methodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'bg-blue-100 text-blue-700';
      case 'POST': return 'bg-green-100 text-green-700';
      case 'PUT': return 'bg-yellow-100 text-yellow-700';
      case 'DELETE': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Коллекция API запросов</h2>
        <p className="text-gray-600">
          Полная коллекция REST API endpoints: CRUD операции по каждой сущности и бизнес-операции.
        </p>
      </div>

      {/* Scenario */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-5">
        <button
          onClick={() => setShowScenario(!showScenario)}
          className="flex items-center gap-2 text-indigo-800 font-semibold"
        >
          <span>{showScenario ? '▼' : '▶'}</span>
          <span>📖 Сценарий работы приложения (пошагово)</span>
        </button>
        {showScenario && (
          <div className="mt-4 space-y-3 text-sm text-indigo-900">
            <div className="flex items-start gap-2">
              <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">1</span>
              <div>
                <strong>POST /api/readers</strong> — Регистрация нового читателя
                <div className="text-xs text-indigo-600 mt-1">Создаём читателя: {"{"}"firstName": "Дмитрий", "lastName": "Волков", "email": "dmitry@mail.ru"{"}"}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">2</span>
              <div>
                <strong>GET /api/books</strong> — Просмотр каталога книг
                <div className="text-xs text-indigo-600 mt-1">Читатель ищет интересующую книгу</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">3</span>
              <div>
                <strong>POST /api/operations/issue</strong> — Выдача книги
                <div className="text-xs text-indigo-600 mt-1">{"{"}"readerId": 1, "bookId": 3{"}"} → Книга выдана на 14 дней</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">4</span>
              <div>
                <strong>POST /api/operations/reserve</strong> — Бронирование недоступной книги
                <div className="text-xs text-indigo-600 mt-1">{"{"}"readerId": 1, "bookId": 5{"}"} → Бронь на 7 дней</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">5</span>
              <div>
                <strong>PUT /api/operations/renew</strong> — Продление выдачи
                <div className="text-xs text-indigo-600 mt-1">{"{"}"loanId": 1{"}"} → Срок продлён на 14 дней</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">6</span>
              <div>
                <strong>POST /api/operations/return</strong> — Возврат книги
                <div className="text-xs text-indigo-600 mt-1">{"{"}"loanId": 1{"}"} → Возврат, расчёт штрафа, обновление рейтинга</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">7</span>
              <div>
                <strong>PUT /api/operations/block-reader</strong> — Блокировка злостного нарушителя
                <div className="text-xs text-indigo-600 mt-1">{"{"}"readerId": 2{"}"} → Блокировка при 3+ просрочках</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Endpoints grouped */}
      <div className="space-y-3">
        {groups.map(group => (
          <div key={group} className="border border-gray-200 rounded-xl overflow-hidden">
            <button
              onClick={() => setExpandedGroup(expandedGroup === group ? null : group)}
              className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className={`text-sm ${group === 'Бизнес-операции' ? 'text-purple-600 font-bold' : 'text-gray-700 font-semibold'}`}>
                  {group === 'Бизнес-операции' ? '⭐ ' : ''}{group}
                </span>
                <span className="text-xs text-gray-400">
                  {endpoints.filter(e => e.group === group).length} endpoints
                </span>
              </div>
              <span className="text-gray-400">{expandedGroup === group ? '▼' : '▶'}</span>
            </button>
            
            {expandedGroup === group && (
              <div className="border-t border-gray-100">
                {endpoints.filter(e => e.group === group).map((ep, i) => (
                  <div key={i} className={`p-4 ${i > 0 ? 'border-t border-gray-50' : ''} ${ep.isBusinessOp ? 'bg-purple-50/30' : ''}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${methodColor(ep.method)}`}>
                        {ep.method}
                      </span>
                      <code className="text-sm text-gray-800 font-mono">{ep.path}</code>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{ep.description}</p>
                    {ep.body && (
                      <div className="bg-gray-900 rounded p-2 text-xs font-mono text-green-400 mb-2">
                        <span className="text-gray-500">Body: </span>{ep.body}
                      </div>
                    )}
                    {ep.response && (
                      <div className="bg-gray-900 rounded p-2 text-xs font-mono text-blue-400">
                        <span className="text-gray-500">Response: </span>{ep.response}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Postman Collection hint */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
        <h3 className="font-semibold text-gray-700 mb-2">💡 Postman Collection</h3>
        <p className="text-sm text-gray-600 mb-3">
          Все запросы доступны в формате Postman Collection (JSON). Импортируйте файл в Postman для выполнения запросов.
        </p>
        <div className="bg-gray-900 rounded-lg p-4 text-xs font-mono text-gray-300 overflow-x-auto">
          <pre>{`{
  "info": {
    "name": "Library Management API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Business Operations",
      "item": [
        {
          "name": "Issue Book",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/api/operations/issue",
            "body": {
              "mode": "raw",
              "raw": "{\\"readerId\\": 1, \\"bookId\\": 3}"
            }
          }
        },
        ...
      ]
    }
  ],
  "variable": [
    {"key": "baseUrl", "value": "http://localhost:8080"}
  ]
}`}</pre>
        </div>
      </div>
    </div>
  );
}
