'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase_client';

const STATUSES = ['want to read', 'reading', 'read', 'did not finish'] as const;
type BookStatus = typeof STATUSES[number];

const STATUS_CONFIG: Record<BookStatus, { label: string; emoji: string; color: string; bg: string }> = {
  'want to read': { label: 'Want to Read', emoji: '📋', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  'reading': { label: 'Reading', emoji: '📖', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  'read': { label: 'Read', emoji: '✅', color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
  'did not finish': { label: 'Did Not Finish', emoji: '⏹️', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

type SavedBook = {
  id: string;
  title: string;
  author: string | null;
  cover_id: number | null;
  ol_key: string | null;
  status: BookStatus;
  created_at: string;
};

type FilterStatus = 'all' | BookStatus;

export default function JournalPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [books, setBooks] = useState<SavedBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [editingStatusId, setEditingStatusId] = useState<string | null>(null);

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/login');
      return;
    }
    setUser(session.user);

    const { data } = await supabase
      .from('books')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false });

    setBooks(data || []);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const updateStatus = async (bookId: string, newStatus: BookStatus) => {
    await supabase
      .from('books')
      .update({ status: newStatus })
      .eq('id', bookId);

    setBooks(prev => prev.map(b => b.id === bookId ? { ...b, status: newStatus } : b));
    setEditingStatusId(null);
  };

  const filteredBooks = filter === 'all' ? books : books.filter(b => b.status === filter);

  const statusCounts: Record<string, number> = { all: books.length };
  for (const s of STATUSES) {
    statusCounts[s] = books.filter(b => b.status === s).length;
  }

  if (loading) return <div className="min-h-screen bg-[#fdfaf6] flex items-center justify-center text-stone-500 font-serif">Loading…</div>;

  return (
    <div className="min-h-screen bg-[#fdfaf6] text-stone-800 font-serif">
      <nav className="p-6 flex justify-between items-center max-w-6xl mx-auto border-b border-amber-50/50">
        <Link href="/" className="text-2xl font-bold tracking-tight text-amber-900">The Reading Nook</Link>
        <div className="flex gap-4 items-center">
          <span className="text-stone-500 text-sm">{user?.email}</span>
          <button onClick={handleLogout} className="px-4 py-2 hover:bg-stone-100 rounded-full transition text-sm text-stone-600">Sign Out</button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 pt-16 pb-32">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-amber-900 mb-1">My Journal</h1>
            <p className="text-stone-500 italic">Your reading space.</p>
          </div>
          <Link href="/explore" className="px-6 py-3 bg-amber-800 text-white rounded-full hover:bg-amber-900 transition shadow-md text-sm font-medium">
            + Add a Book
          </Link>
        </div>

        {/* Status filters */}
        <div className="flex gap-2 mb-8 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full text-sm transition ${filter === 'all' ? 'bg-stone-800 text-white' : 'bg-white text-stone-600 hover:bg-stone-100'}`}
          >
            All ({statusCounts.all})
          </button>
          {STATUSES.map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-full text-sm transition border ${
                filter === status
                  ? `${STATUS_CONFIG[status].bg} ${STATUS_CONFIG[status].color} font-medium`
                  : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-50'
              }`}
            >
              {STATUS_CONFIG[status].emoji} {STATUS_CONFIG[status].label} ({statusCounts[status]})
            </button>
          ))}
        </div>

        {books.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-stone-100 shadow-sm">
            <p className="text-6xl mb-6">📖</p>
            <p className="text-stone-500 italic text-lg mb-6">Your journal is empty.</p>
            <Link href="/explore" className="inline-block px-8 py-3 bg-amber-800 text-white rounded-full hover:bg-amber-900 transition shadow-md font-medium">
              Explore Books
            </Link>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-100 shadow-sm">
            <p className="text-stone-400 italic">No books with this status yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBooks.map((book) => (
              <div
                key={book.id}
                className="flex items-center gap-6 p-6 bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition group"
              >
                <Link href={`/journal/${book.id}`} className="flex items-center gap-6 flex-1 min-w-0">
                  {book.cover_id ? (
                    <img
                      src={`https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`}
                      alt={book.title}
                      className="w-16 h-24 object-cover rounded-lg shadow-sm flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-24 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl">📕</span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-amber-900 truncate group-hover:text-amber-800 transition">
                      {book.title}
                    </h3>
                    {book.author && (
                      <p className="text-stone-500 italic text-sm">{book.author}</p>
                    )}
                    <p className="text-stone-400 text-xs mt-1">
                      Added {new Date(book.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </Link>

                {/* Status selector */}
                <div className="flex-shrink-0">
                  {editingStatusId === book.id ? (
                    <div className="flex gap-1">
                      {STATUSES.map(s => (
                        <button
                          key={s}
                          onClick={() => updateStatus(book.id, s)}
                          className={`px-3 py-1 rounded-full text-xs border transition ${
                            book.status === s
                              ? `${STATUS_CONFIG[s].bg} ${STATUS_CONFIG[s].color} font-medium`
                              : 'bg-white text-stone-400 border-stone-200 hover:bg-stone-50'
                          }`}
                        >
                          {STATUS_CONFIG[s].emoji}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditingStatusId(book.id)}
                      className={`px-3 py-1 rounded-full text-xs border transition hover:opacity-80 ${STATUS_CONFIG[book.status].bg} ${STATUS_CONFIG[book.status].color}`}
                    >
                      {STATUS_CONFIG[book.status].emoji} {STATUS_CONFIG[book.status].label}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
