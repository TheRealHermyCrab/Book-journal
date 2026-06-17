'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase_client';

type BookStatus = 'want to read' | 'reading' | 'read' | 'did not finish';

const STATUS_CONFIG: Record<BookStatus, { label: string; emoji: string; color: string; bg: string }> = {
  'want to read': { label: 'Want to Read', emoji: '📋', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  'reading': { label: 'Reading', emoji: '📖', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  'read': { label: 'Read', emoji: '✅', color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
  'did not finish': { label: 'Did Not Finish', emoji: '⏹️', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};
type JournalEntry = {
  id: string;
  book_id: string;
  entry_date: string;
  content: string;
};

type Book = {
  id: string;
  title: string;
  author: string | null;
  cover_id: number | null;
  status: BookStatus;
};

export default function JournalEntryPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params.id as string;

  const [book, setBook] = useState<Book | null>(null);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [entryContent, setEntryContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    loadBookAndEntries();
    
    const channel = supabase
      .channel('journal_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'journal_entries' },
        (payload) => {
          console.log('Change received!', payload);
          loadBookAndEntries();
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const loadBookAndEntries = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }

      const { data: bookData, error: bookError } = await supabase
        .from('books').select('*').eq('id', bookId).eq('user_id', user.id).single();

      if (bookError || !bookData) { console.error(bookError); setBook(null); return; }

      const { data: entriesData, error: entriesError } = await supabase
        .from('journal_entries').select('*').eq('book_id', bookId).order('entry_date', { ascending: false });

      if (entriesError) { console.error(entriesError); setEntries([]); return; }

      setBook({ ...bookData, status: bookData.status || 'want to read' });
      setEntries(entriesData || []);
    } catch (error) { console.error('Error loading data:', error); }
    finally { setLoading(false); }
  };

  const handleDateClick = (dateStr: string) => {
    setSelectedDate(dateStr);
    const existing = entries.find(e => e.entry_date === dateStr);
    setEntryContent(existing?.content || '');
  };

  const handleSave = async () => {
    if (!entryContent.trim() || !selectedDate || !bookId) return;
    try {
      setSaving(true);
      const existing = entries.find(e => e.entry_date === selectedDate);

      if (existing) {
        const { error } = await supabase.from('journal_entries')
          .update({ content: entryContent }).eq('id', existing.id);
        if (error) throw error;
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        const { error } = await supabase.from('journal_entries').insert({
          book_id: bookId, entry_date: selectedDate, content: entryContent, user_id: user?.id || null
        });
        if (error) throw error;
      }
      await loadBookAndEntries();
    } catch (err) { console.error('Save failed:', err); alert('Failed to save entry.'); }
    finally { setSelectedDate(null); setEntryContent(''); setSaving(false); }
  };

  const handleDelete = async () => {
    if (!selectedDate) return;
    try {
      const existing = entries.find(e => e.entry_date === selectedDate);
      if (existing) {
        const { error } = await supabase.from('journal_entries').delete().eq('id', existing.id);
        if (error) throw error;
        await loadBookAndEntries();
      }
    } catch (err) { console.error('Delete failed:', err); alert('Failed to delete entry.'); }
    finally { setSelectedDate(null); setEntryContent(''); }
  };

  const updateStatus = async (newStatus: BookStatus) => {
    try {
      if (!bookId) return;
      const { error } = await supabase.from('books').update({ status: newStatus }).eq('id', bookId);
      if (error) throw error;
      setBook(prev => prev ? { ...prev, status: newStatus } : null);
    } catch (err) { console.error('Status update failed:', err); alert('Failed to update status.'); }
  };

  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const isDateInEntries = (d: string) => entries.some(e => e.entry_date === d);

  if (loading) return <div className="min-h-screen bg-[#fdfaf6] flex items-center justify-center text-stone-500 font-serif">Loading journal...</div>;
  if (!book) return <div className="min-h-screen bg-[#fdfaf6] flex items-center justify-center text-stone-500 font-serif">Book not found</div>;

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  
  return (
    <div className="min-h-screen bg-[#fdfaf6] text-stone-800 font-serif">
      <nav className="p-6 flex justify-between items-center max-w-6xl mx-auto border-b border-amber-50/50">
        <Link href="/journal" className="text-2xl font-bold tracking-tight text-amber-900">The Reading Nook</Link>
        <Link href="/journal" className="px-4 py-2 hover:bg-stone-100 rounded-full transition">Back to Journal</Link>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pt-12 pb-32">
        <div className="mb-8 border-b border-amber-100 pb-6">
          <h2 className="text-4xl font-bold text-stone-900 mb-2">{book.title}</h2>
          {book.author && <p className="text-stone-600 italic mb-4">by {book.author}</p>}
          <div className="flex flex-wrap gap-2">
            {(Object.keys(STATUS_CONFIG) as BookStatus[]).map(s => (
              <button key={s} onClick={() => updateStatus(s)}
                className={`px-4 py-2 rounded-full text-xs border transition ${book.status === s ? STATUS_CONFIG[s].bg + ' ' + STATUS_CONFIG[s].color + ' font-medium' : 'bg-white text-stone-400 border-stone-200 hover:bg-stone-50'}`}>
                {STATUS_CONFIG[s].emoji} {STATUS_CONFIG[s].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))} className="p-2 hover:bg-stone-100 rounded-full transition">←</button>
              <h3 className="text-xl font-semibold text-amber-900">{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</h3>
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))} className="p-2 hover:bg-stone-100 rounded-full transition">→</button>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d} className="text-center text-sm font-medium text-stone-500 py-2">{d}</div>)}
              {Array.from({ length: getFirstDayOfMonth(currentMonth) }).map((_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: getDaysInMonth(currentMonth) }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                const hasEntry = isDateInEntries(dateStr);
                const isSelected = selectedDate === dateStr;
                return (
                  <button key={day} onClick={() => handleDateClick(dateStr)}
                    className={`p-2 rounded-lg text-center transition ${isSelected ? 'bg-amber-800 text-white' : hasEntry ? 'bg-amber-100 text-amber-900 hover:bg-amber-200' : 'hover:bg-stone-100'}`}>
                    {day}
                    {hasEntry && !isSelected && <div className="w-1 h-1 bg-amber-500 rounded-full mx-auto mt-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm">
            {selectedDate ? (
              <>
                <h3 className="text-xl font-semibold text-amber-900 mb-2">{formatDate(selectedDate)}</h3>
                <p className="text-stone-500 text-sm mb-4">{entryContent.length}/200 characters</p>
                <textarea value={entryContent} onChange={(e) => { if (e.target.value.length <= 200) setEntryContent(e.target.value); }}
                  className="w-full p-4 rounded-2xl bg-amber-50/30 border border-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-800/20 transition resize-none mb-4" rows={8}
                  placeholder="What did you read today? What stood out?" />
                <div className="flex gap-3">
                  <button onClick={handleSave} disabled={saving || !entryContent.trim()} className="px-6 py-2 bg-amber-800 text-white rounded-full hover:bg-amber-900 transition disabled:opacity-50">{saving ? 'Saving...' : 'Save Entry'}</button>
                  <button onClick={handleDelete} className="px-6 py-2 bg-red-100 text-red-700 rounded-full hover:bg-red-200 transition">Delete</button>
                  <button onClick={() => { setSelectedDate(null); setEntryContent(''); }} className="px-6 py-2 bg-stone-100 text-stone-700 rounded-full hover:bg-stone-200 transition">Cancel</button>
                </div>
              </>
            ) : <div className="h-full flex items-center justify-center text-stone-400 italic">Select a date to view or add an entry</div>}
          </div>
        </div>

        {entries.length > 0 && (
          <div className="mt-12">
            <h3 className="text-2xl font-bold text-amber-900 mb-6">Recent Entries</h3>
            <div className="space-y-4">
              {entries.slice(0, 5).map(entry => (
                <div key={entry.id} className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-amber-800 font-medium">{formatDate(entry.entry_date)}</span>
                    <span className="text-stone-400 text-sm">{entry.content.length}/200 chars</span>
                  </div>
                  <p className="text-stone-700 whitespace-pre-wrap">{entry.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
