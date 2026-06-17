import Image from 'next/image';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#fdfaf6] text-stone-800 font-serif">
      {/* Navigation */}
      <nav className="p-6 flex justify-between items-center max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold tracking-tight text-amber-900">The Reading Nook</h1>
        <Link href="/login" className="px-6 py-2 bg-amber-800 text-white rounded-full hover:bg-amber-900 transition duration-300 shadow-sm">
          Login
        </Link>
      </nav>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="mb-8 inline-block px-4 py-1 rounded-full bg-amber-100 text-amber-800 text-sm font-medium uppercase tracking-widest">
          Your Sanctuary for Stories
        </div>
        <h2 className="text-6xl mb-6 leading-tight text-stone-900">Your journey, <span className="italic border-b-2 border-amber-200">captured in pages.</span></h2>
        <p className="text-lg text-stone-600 max-w-2xl mx-auto mb-10 leading-relaxed">
          Keep track of every chapter, log your daily reflections, and build a personal library 
          of the moments that moved you. Welcome to your cozy corner for all things literature.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/signup" className="px-8 py-4 bg-amber-800 text-white rounded-full text-lg font-medium hover:bg-amber-900 transition shadow-md">
            Start Your Journal
          </Link>
          <Link href="/explore" className="px-8 py-4 border border-stone-200 bg-white rounded-full text-lg font-medium hover:bg-stone-50 transition shadow-sm">
            Browse the Collection
          </Link>
        </div>

        {/* Feature Preview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 pt-20 border-t border-stone-100 text-left">
          <div className="p-6 rounded-3xl bg-white shadow-sm border border-stone-50">
            <h3 className="font-bold text-amber-900 mb-2">Progress Tracker</h3>
            <p className="text-sm text-stone-500 italic">Mark your place and track how far you've come in each book.</p>
          </div>
          <div className="p-6 rounded-3xl bg-white shadow-sm border border-stone-50">
            <h3 className="font-bold text-amber-900 mb-2">Daily Reflections</h3>
            <p className="text-sm text-stone-500 italic">Record your thoughts on today's chapters and favorite lines.</p>
          </div>
          <div className="p-6 rounded-3xl bg-white shadow-sm border border-stone-50">
            <h3 className="font-bold text-amber-900 mb-2">Rich Library</h3>
            <p className="text-sm text-stone-500 italic">A vast database of books to choose from for your next adventure.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
