import { useState } from 'react';
import SchemaView from './components/SchemaView';
import BusinessOps from './components/BusinessOps';
import ApiCollection from './components/ApiCollection';
import ReadmeView from './components/ReadmeView';
import ProjectStructure from './components/ProjectStructure';
import CodeViewer from './components/CodeViewer';

type Tab = 'overview' | 'project' | 'code' | 'schema' | 'operations' | 'api' | 'readme';

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Обзор', icon: '🏠' },
  { id: 'project', label: 'Java-проект', icon: '📂' },
  { id: 'code', label: 'Исходный код', icon: '💻' },
  { id: 'schema', label: 'Схема БД', icon: '🗃' },
  { id: 'operations', label: 'Бизнес-операции', icon: '⚡' },
  { id: 'api', label: 'API коллекция', icon: '🔌' },
  { id: 'readme', label: 'README', icon: '📄' },
];

function Overview() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 rounded-2xl p-8 text-white">
        <h1 className="text-3xl md:text-4xl font-bold mb-3">📚 Library Management System</h1>
        <p className="text-lg text-indigo-100 max-w-2xl">
          Система управления библиотекой с реляционной базой данных, REST API и бизнес-операциями.
          Готовый Java/Spring Boot проект для открытия в IntelliJ IDEA 2026.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur-sm">Java 17</span>
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur-sm">Spring Boot 3.3</span>
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur-sm">PostgreSQL</span>
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur-sm">Maven</span>
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur-sm">6 таблиц</span>
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur-sm">5 бизнес-операций</span>
        </div>
        <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
          <p className="text-sm text-indigo-100">
            <strong>🚀 Готово для IntelliJ IDEA:</strong> Папка <code className="bg-white/20 px-2 py-0.5 rounded">java-project</code> содержит полный Maven-проект. 
            Откройте в IDEA → File → Open → выберите папку.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-indigo-600">6</div>
          <div className="text-sm text-gray-500 mt-1">Таблиц в БД</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-emerald-600">6</div>
          <div className="text-sm text-gray-500 mt-1">Связей (FK)</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-purple-600">5</div>
          <div className="text-sm text-gray-500 mt-1">Бизнес-операций</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-orange-600">25+</div>
          <div className="text-sm text-gray-500 mt-1">API endpoints</div>
        </div>
      </div>

      {/* Domain description */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-3">🎯 Предметная область</h2>
          <p className="text-gray-600 text-sm leading-relaxed">
            Публичная библиотека: учёт книжного фонда (книги, авторы, категории), 
            регистрация читателей, оформление выдач и возвратов книг, бронирование 
            недоступных экземпляров, контроль сроков и штрафов, система рейтингов.
          </p>
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 bg-blue-500 rounded-full" />
              <span className="text-gray-700">Книги связаны с авторами и категориями</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 bg-green-500 rounded-full" />
              <span className="text-gray-700">Читатели могут иметь несколько выдач</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 bg-purple-500 rounded-full" />
              <span className="text-gray-700">Выдачи отслеживают сроки и штрафы</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 bg-orange-500 rounded-full" />
              <span className="text-gray-700">Бронирование для недоступных книг</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-3">⚡ Ключевые возможности</h2>
          <ul className="space-y-3 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              <span><strong>Выдача книги</strong> — с проверкой доступности, лимитов и просрочек</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              <span><strong>Возврат с расчётом штрафа</strong> — 50₽/день просрочки + обновление рейтинга</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              <span><strong>Бронирование</strong> — для недоступных книг на 7 дней</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              <span><strong>Продление выдачи</strong> — на 14 дней с ограничениями</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              <span><strong>Блокировка нарушителей</strong> — при систематических просрочках</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Business rules */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-amber-800 mb-4">📋 Бизнес-правила</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-amber-900">
          <div>
            <h3 className="font-semibold mb-2">Выдача:</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>Книга должна быть доступна (available &gt; 0)</li>
              <li>У читателя не должно быть просрочек</li>
              <li>Лимит книг не превышен</li>
              <li>Срок выдачи — 14 дней</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Возврат:</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>Штраф: 50₽ за каждый день просрочки</li>
              <li>Рейтинг: +5 (вовремя) / -10 (просрочка)</li>
              <li>Экземпляр возвращается в доступные</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Бронирование:</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>Только если книга недоступна</li>
              <li>Срок брони — 7 дней</li>
              <li>Нельзя дублировать активную бронь</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Продление:</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>+14 дней к текущему сроку</li>
              <li>Максимум 2 продления</li>
              <li>Нельзя если есть бронь</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Tech stack */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">🛠 Стек технологий</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl mb-1">🐘</div>
            <div className="text-sm font-semibold text-blue-800">PostgreSQL 15</div>
            <div className="text-xs text-blue-600">Реляционная БД</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl mb-1">🍃</div>
            <div className="text-sm font-semibold text-green-800">Spring Boot 3</div>
            <div className="text-xs text-green-600">Backend фреймворк</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-2xl mb-1">🔗</div>
            <div className="text-sm font-semibold text-purple-800">Spring Data JPA</div>
            <div className="text-xs text-purple-600">ORM / Репозитории</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-2xl mb-1">🔄</div>
            <div className="text-sm font-semibold text-orange-800">Flyway</div>
            <div className="text-xs text-orange-600">Миграции БД</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📚</span>
              <div>
                <h1 className="text-lg font-bold text-gray-800">Library Management</h1>
                <p className="text-xs text-gray-500">Задание 3: Базы данных и бизнес-операции</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex overflow-x-auto gap-1 py-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-indigo-100 text-indigo-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'overview' && <Overview />}
        {activeTab === 'project' && <ProjectStructure />}
        {activeTab === 'code' && <CodeViewer />}
        {activeTab === 'schema' && <SchemaView />}
        {activeTab === 'operations' && <BusinessOps />}
        {activeTab === 'api' && <ApiCollection />}
        {activeTab === 'readme' && <ReadmeView />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm text-gray-500">
          Library Management System — Демонстрация работы с БД и бизнес-операциями
        </div>
      </footer>
    </div>
  );
}
