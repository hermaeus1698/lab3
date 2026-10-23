import { useState } from 'react';
import { businessOperations, books as initialBooks, readers as initialReaders, loans as initialLoans, reservations as initialReservations } from '../data/mockData';
import { Book, Reader, Loan, Reservation } from '../types';

type LogEntry = {
  timestamp: string;
  operation: string;
  status: 'success' | 'error';
  message: string;
};

export default function BusinessOps() {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [readers, setReaders] = useState<Reader[]>(initialReaders);
  const [loans, setLoans] = useState<Loan[]>(initialLoans);
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [selectedOp, setSelectedOp] = useState<string>('issue-book');

  // Form states
  const [issueReaderId, setIssueReaderId] = useState(1);
  const [issueBookId, setIssueBookId] = useState(1);
  const [returnLoanId, setReturnLoanId] = useState(2);
  const [reserveReaderId, setReserveReaderId] = useState(3);
  const [reserveBookId, setReserveBookId] = useState(4);
  const [renewLoanId, setRenewLoanId] = useState(2);
  const [blockReaderId, setBlockReaderId] = useState(2);

  const addLog = (operation: string, status: 'success' | 'error', message: string) => {
    setLog(prev => [{
      timestamp: new Date().toLocaleTimeString(),
      operation,
      status,
      message,
    }, ...prev]);
  };

  const handleIssueBook = () => {
    const book = books.find(b => b.id === issueBookId);
    const reader = readers.find(r => r.id === issueReaderId);
    if (!book || !reader) { addLog('Выдача книги', 'error', 'Книга или читатель не найдены'); return; }

    if (book.availableCopies <= 0) { addLog('Выдача книги', 'error', `Книга "${book.title}" недоступна (0 экземпляров)`); return; }

    const activeLoans = loans.filter(l => l.readerId === issueReaderId && l.status === 'active');
    if (activeLoans.length >= reader.maxBooksAllowed) {
      addLog('Выдача книги', 'error', `Читатель ${reader.firstName} достиг лимита (${reader.maxBooksAllowed} книг)`);
      return;
    }

    const overdueLoans = loans.filter(l => l.readerId === issueReaderId && l.status === 'overdue');
    if (overdueLoans.length > 0) {
      addLog('Выдача книги', 'error', `У читателя ${reader.firstName} есть просроченные книги. Выдача заблокирована.`);
      return;
    }

    // Success
    setBooks(prev => prev.map(b => b.id === issueBookId ? { ...b, availableCopies: b.availableCopies - 1 } : b));
    const newLoan: Loan = {
      id: loans.length + 1,
      readerId: issueReaderId,
      bookId: issueBookId,
      loanDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      returnDate: null,
      status: 'active',
      fineAmount: 0,
    };
    setLoans(prev => [...prev, newLoan]);

    // Check if there was a reservation
    setReservations(prev => prev.map(r =>
      r.readerId === issueReaderId && r.bookId === issueBookId && r.status === 'active'
        ? { ...r, status: 'fulfilled' as const }
        : r
    ));

    addLog('Выдача книги', 'success', `Книга "${book.title}" выдана читателю ${reader.firstName} ${reader.lastName}. Срок до ${newLoan.dueDate}`);
  };

  const handleReturnBook = () => {
    const loan = loans.find(l => l.id === returnLoanId);
    if (!loan) { addLog('Возврат книги', 'error', 'Выдача не найдена'); return; }
    if (loan.status === 'returned') { addLog('Возврат книги', 'error', 'Книга уже возвращена'); return; }

    const book = books.find(b => b.id === loan.bookId);
    const reader = readers.find(r => r.id === loan.readerId);
    if (!book || !reader) { addLog('Возврат книги', 'error', 'Связанные данные не найдены'); return; }

    const today = new Date();
    const dueDate = new Date(loan.dueDate);
    const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / 86400000);
    const fine = daysOverdue > 0 ? daysOverdue * 50 : 0;

    setBooks(prev => prev.map(b => b.id === loan.bookId ? { ...b, availableCopies: b.availableCopies + 1 } : b));
    setLoans(prev => prev.map(l => l.id === returnLoanId ? {
      ...l,
      returnDate: today.toISOString().split('T')[0],
      status: 'returned' as const,
      fineAmount: fine,
    } : l));

    const ratingChange = daysOverdue > 0 ? -10 : 5;
    setReaders(prev => prev.map(r => r.id === loan.readerId ? {
      ...r,
      rating: Math.min(100, Math.max(0, r.rating + ratingChange)),
    } : r));

    const msg = fine > 0
      ? `Книга "${book.title}" возвращена с опозданием на ${daysOverdue} дн. Штраф: ${fine}₽. Рейтинг: ${ratingChange}`
      : `Книга "${book.title}" возвращена вовремя. Рейтинг: +5`;
    addLog('Возврат книги', 'success', msg);
  };

  const handleReserveBook = () => {
    const book = books.find(b => b.id === reserveBookId);
    const reader = readers.find(r => r.id === reserveReaderId);
    if (!book || !reader) { addLog('Бронирование', 'error', 'Книга или читатель не найдены'); return; }

    if (book.availableCopies > 0) {
      addLog('Бронирование', 'error', `Книга "${book.title}" доступна (${book.availableCopies} экз.). Бронирование не требуется.`);
      return;
    }

    const existingReservation = reservations.find(r =>
      r.readerId === reserveReaderId && r.bookId === reserveBookId && r.status === 'active'
    );
    if (existingReservation) {
      addLog('Бронирование', 'error', 'У вас уже есть активная бронь на эту книгу');
      return;
    }

    const newRes: Reservation = {
      id: reservations.length + 1,
      readerId: reserveReaderId,
      bookId: reserveBookId,
      reservationDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      status: 'active',
    };
    setReservations(prev => [...prev, newRes]);
    addLog('Бронирование', 'success', `Книга "${book.title}" забронирована для ${reader.firstName} до ${newRes.expiryDate}`);
  };

  const handleRenewLoan = () => {
    const loan = loans.find(l => l.id === renewLoanId);
    if (!loan) { addLog('Продление', 'error', 'Выдача не найдена'); return; }
    if (loan.status !== 'active') { addLog('Продление', 'error', 'Можно продлить только активную выдачу'); return; }

    const activeReservations = reservations.filter(r => r.bookId === loan.bookId && r.status === 'active');
    if (activeReservations.length > 0) {
      addLog('Продление', 'error', 'На эту книгу есть активные бронирования. Продление невозможно.');
      return;
    }

    const renewalCount = (loan as any).renewalCount || 0;
    if (renewalCount >= 2) {
      addLog('Продление', 'error', 'Выдача уже продлена максимальное количество раз (2)');
      return;
    }

    const newDueDate = new Date(new Date(loan.dueDate).getTime() + 14 * 86400000).toISOString().split('T')[0];
    setLoans(prev => prev.map(l => l.id === renewLoanId ? { ...l, dueDate: newDueDate } : l));
    addLog('Продление', 'success', `Выдача #${loan.id} продлена до ${newDueDate}`);
  };

  const handleBlockReader = () => {
    const reader = readers.find(r => r.id === blockReaderId);
    if (!reader) { addLog('Блокировка', 'error', 'Читатель не найден'); return; }

    const overdueLoans = loans.filter(l => l.readerId === blockReaderId && (l.status === 'overdue' || l.status === 'active'));
    if (overdueLoans.length === 0) {
      addLog('Блокировка', 'error', 'У читателя нет просроченных книг');
      return;
    }

    setReaders(prev => prev.map(r => r.id === blockReaderId ? { ...r, maxBooksAllowed: 0 } : r));
    setLoans(prev => prev.map(l =>
      l.readerId === blockReaderId && l.status === 'active'
        ? { ...l, status: 'overdue' as const }
        : l
    ));
    setReservations(prev => prev.map(r =>
      r.readerId === blockReaderId && r.status === 'active'
        ? { ...r, status: 'cancelled' as const }
        : r
    ));

    addLog('Блокировка', 'success', `Читатель ${reader.firstName} ${reader.lastName} заблокирован. Все активные выдачи переведены в overdue.`);
  };

  const executeOperation = () => {
    switch (selectedOp) {
      case 'issue-book': handleIssueBook(); break;
      case 'return-book': handleReturnBook(); break;
      case 'reserve-book': handleReserveBook(); break;
      case 'renew-loan': handleRenewLoan(); break;
      case 'block-reader': handleBlockReader(); break;
    }
  };

  const resetData = () => {
    setBooks(initialBooks);
    setReaders(initialReaders);
    setLoans(initialLoans);
    setReservations(initialReservations);
    setLog([]);
  };

  const op = businessOperations.find(o => o.id === selectedOp)!;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Бизнес-операции</h2>
        <p className="text-gray-600">
          Интерактивная демонстрация 5 бизнес-операций. Каждая операция затрагивает минимум 2 сущности и зависит от текущего состояния данных.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Operations list */}
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-700 mb-3">Операции</h3>
          {businessOperations.map(bop => (
            <button
              key={bop.id}
              onClick={() => setSelectedOp(bop.id)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                selectedOp === bop.id
                  ? 'border-blue-500 bg-blue-50 shadow-sm'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold text-white ${
                  bop.method === 'POST' ? 'bg-green-500' : 'bg-yellow-500'
                }`}>{bop.method}</span>
                <span className="text-sm font-medium text-gray-800">{bop.name}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{bop.description}</p>
            </button>
          ))}
        </div>

        {/* Operation detail */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <span className={`px-3 py-1 rounded text-sm font-bold text-white ${
                op.method === 'POST' ? 'bg-green-500' : 'bg-yellow-500'
              }`}>{op.method}</span>
              <code className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">{op.endpoint}</code>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">{op.name}</h3>
            <p className="text-gray-600 text-sm mb-4">{op.description}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Затрагивает сущности</h4>
                <div className="flex flex-wrap gap-1">
                  {op.entitiesInvolved.map(e => (
                    <span key={e} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded font-mono">{e}</span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Предусловия</h4>
                <ul className="space-y-1">
                  {op.preconditions.map((p, i) => (
                    <li key={i} className="text-xs text-gray-600 flex items-start gap-1">
                      <span className="text-red-400">⚠</span> {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Эффекты</h4>
              <ul className="space-y-1">
                {op.effects.map((e, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1">
                    <span className="text-green-500">→</span> {e}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive form */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-xl p-5">
            <h4 className="font-semibold text-gray-700 mb-3">🧪 Интерактивная демонстрация</h4>
            
            {selectedOp === 'issue-book' && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-500">Читатель:</label>
                  <select value={issueReaderId} onChange={e => setIssueReaderId(+e.target.value)} className="w-full mt-1 p-2 border rounded text-sm">
                    {readers.map(r => <option key={r.id} value={r.id}>{r.firstName} {r.lastName} (лимит: {r.maxBooksAllowed})</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500">Книга:</label>
                  <select value={issueBookId} onChange={e => setIssueBookId(+e.target.value)} className="w-full mt-1 p-2 border rounded text-sm">
                    {books.map(b => <option key={b.id} value={b.id}>{b.title} (доступно: {b.availableCopies})</option>)}
                  </select>
                </div>
              </div>
            )}

            {selectedOp === 'return-book' && (
              <div>
                <label className="text-xs text-gray-500">Выдача:</label>
                <select value={returnLoanId} onChange={e => setReturnLoanId(+e.target.value)} className="w-full mt-1 p-2 border rounded text-sm">
                  {loans.filter(l => l.status !== 'returned').map(l => {
                    const book = books.find(b => b.id === l.bookId);
                    const reader = readers.find(r => r.id === l.readerId);
                    return <option key={l.id} value={l.id}>#{l.id}: {reader?.firstName} → {book?.title} ({l.status})</option>;
                  })}
                </select>
              </div>
            )}

            {selectedOp === 'reserve-book' && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-500">Читатель:</label>
                  <select value={reserveReaderId} onChange={e => setReserveReaderId(+e.target.value)} className="w-full mt-1 p-2 border rounded text-sm">
                    {readers.map(r => <option key={r.id} value={r.id}>{r.firstName} {r.lastName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500">Книга (недоступная):</label>
                  <select value={reserveBookId} onChange={e => setReserveBookId(+e.target.value)} className="w-full mt-1 p-2 border rounded text-sm">
                    {books.map(b => <option key={b.id} value={b.id}>{b.title} (доступно: {b.availableCopies})</option>)}
                  </select>
                </div>
              </div>
            )}

            {selectedOp === 'renew-loan' && (
              <div>
                <label className="text-xs text-gray-500">Выдача для продления:</label>
                <select value={renewLoanId} onChange={e => setRenewLoanId(+e.target.value)} className="w-full mt-1 p-2 border rounded text-sm">
                  {loans.filter(l => l.status === 'active').map(l => {
                    const book = books.find(b => b.id === l.bookId);
                    return <option key={l.id} value={l.id}>#{l.id}: {book?.title} (срок: {l.dueDate})</option>;
                  })}
                </select>
              </div>
            )}

            {selectedOp === 'block-reader' && (
              <div>
                <label className="text-xs text-gray-500">Читатель для блокировки:</label>
                <select value={blockReaderId} onChange={e => setBlockReaderId(+e.target.value)} className="w-full mt-1 p-2 border rounded text-sm">
                  {readers.map(r => <option key={r.id} value={r.id}>{r.firstName} {r.lastName} (рейтинг: {r.rating})</option>)}
                </select>
              </div>
            )}

            <div className="flex gap-2 mt-4">
              <button
                onClick={executeOperation}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Выполнить операцию
              </button>
              <button
                onClick={resetData}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
              >
                Сбросить данные
              </button>
            </div>
          </div>

          {/* Log */}
          {log.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h4 className="font-semibold text-gray-700 mb-2">📋 Журнал операций</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {log.map((entry, i) => (
                  <div key={i} className={`flex items-start gap-2 text-xs p-2 rounded ${
                    entry.status === 'success' ? 'bg-green-50' : 'bg-red-50'
                  }`}>
                    <span className="text-gray-400 font-mono">{entry.timestamp}</span>
                    <span className={`font-bold ${entry.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                      {entry.status === 'success' ? '✓' : '✗'}
                    </span>
                    <span className="text-gray-700">{entry.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Current state */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h3 className="font-semibold text-gray-700 mb-3">📊 Текущее состояние данных</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-emerald-50 rounded-lg p-3">
            <h4 className="text-xs font-bold text-emerald-700 uppercase">Книги</h4>
            <div className="mt-2 space-y-1">
              {books.map(b => (
                <div key={b.id} className="text-xs text-gray-600 flex justify-between">
                  <span className="truncate mr-2">{b.title}</span>
                  <span className="font-mono text-emerald-600">{b.availableCopies}/{b.totalCopies}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-orange-50 rounded-lg p-3">
            <h4 className="text-xs font-bold text-orange-700 uppercase">Читатели</h4>
            <div className="mt-2 space-y-1">
              {readers.map(r => (
                <div key={r.id} className="text-xs text-gray-600 flex justify-between">
                  <span>{r.firstName} {r.lastName}</span>
                  <span className="font-mono text-orange-600">рейтинг: {r.rating}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-rose-50 rounded-lg p-3">
            <h4 className="text-xs font-bold text-rose-700 uppercase">Выдачи (активные)</h4>
            <div className="mt-2 space-y-1">
              {loans.filter(l => l.status !== 'returned').map(l => {
                const book = books.find(b => b.id === l.bookId);
                return (
                  <div key={l.id} className="text-xs text-gray-600 flex justify-between">
                    <span className="truncate mr-2">{book?.title}</span>
                    <span className={`font-mono ${l.status === 'overdue' ? 'text-red-600' : 'text-rose-600'}`}>{l.status}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="bg-cyan-50 rounded-lg p-3">
            <h4 className="text-xs font-bold text-cyan-700 uppercase">Бронирования</h4>
            <div className="mt-2 space-y-1">
              {reservations.map(r => {
                const book = books.find(b => b.id === r.bookId);
                return (
                  <div key={r.id} className="text-xs text-gray-600 flex justify-between">
                    <span className="truncate mr-2">{book?.title}</span>
                    <span className={`font-mono ${r.status === 'active' ? 'text-cyan-600' : 'text-gray-400'}`}>{r.status}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
