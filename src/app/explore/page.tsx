'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase_client';

type SearchResult = {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
};

export default function ExplorePage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setSearched(true);
    setMessage('');

    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=20`
      );
      const data = await res.json();
      setResults(data.docs || []);
    } catch {
      setMessage('Search failed — try again.');
    }

    setLoading(false);
  };

  const addToJournal = async (book: SearchResult) => {
    setAddingId(book.key);
    setMessage('');

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage('Please sign in first.');
      setAddingId(null);
      return;
    }

    const { error } = await supabase.from('books').insert({
      user_id: user.id,
      title: book.title,
      author: book.author_name?.join(', ') || 'Unknown',
      cover_id: book.cover_i || null,
      ol_key: book.key,
      status: 'want to read',
    });

    if (error) {
      setMessage(`Could not add book: ${error.message}`);
    } else {
      setMessage(`✓ "${book.title}" added to your journal!`);
    }

    setAddingId(null);
  };

  return (
    <div className="min-h-screen bg-[#fdfaf6] text-stone-800 font-serif">
      {/* Navigation */}
      <nav className="p-6 flex justify-between items-center max-w-6xl mx-auto">
        <Link href="/journal" className="text-2xl font-bold tracking-tight text-amber-900">The Reading Nook</Link>
        <Link href="/journal" className="px-4 py-2 hover:bg-stone-100 rounded-full transition">My Journal</Link>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pt-10 pb-32">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
          <div>
            <h2 className="text-4xl font-bold text-stone-900 mb-2">The Library</h2>
            <p className="text-stone-600 italic">Find your next great escape.</p>
          </div>

          <form onSubmit={handleSearch} className="relative w-full md:w-auto">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a title or author..."
              className="px-4 py-2 rounded-full border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-800/20 transition w-full md:w-80 shadow-sm"
            />
          </form>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-3 rounded-xl text-sm text-center ${message.startsWith('✓') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {message}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <p className="text-center text-stone-500 italic py-12">Searching the library…</p>
        )}

        {/* Results */}
        {!loading && searched && results.length === 0 && (
          <p className="text-center text-stone-500 italic py-12">No books found. Try a different search.</p>
        )}

        {!loading && results.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((book) => (
              <div key={book.key} className="p-6 rounded-2xl bg-white shadow-sm border border-stone-100 hover:shadow-md transition duration-300 flex flex-col">
                {/* Cover */}
                {book.cover_i && (
                  <img
                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                    alt={book.title}
                    className="w-24 h-36 object-cover rounded-lg mb-4 self-center shadow-sm"
                    loading="lazy"
                  />
                )}

                <h3 className="text-lg font-bold text-amber-900 mb-1 line-clamp-2">{book.title}</h3>
                <p className="text-stone-500 mb-1 italic text-sm">
                  {book.author_name?.join(', ') || 'Unknown author'}
                </p>
                {book.first_publish_year && (
                  <p className="text-stone-400 text-xs mb-4">{book.first_publish_year}</p>
                )}

                <div className="mt-auto">
                  <button
                    onClick={() => addToJournal(book)}
                    disabled={addingId === book.key}
                    className="w-full px-6 py-2 bg-amber-800 text-white rounded-full hover:bg-amber-900 transition text-sm font-medium disabled:opacity-50"
                  >
                    {addingId === book.key ? 'Adding…' : 'Add to Journal'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Default state */}
        {!searched && !loading && (
          <div className="text-center py-24">
            <p className="text-6xl mb-6">📚</p>
            <p className="text-stone-500 italic text-lg">Search for a book to get started.</p>
          </div>
        )}
      </main>
    </div>
  );
}
