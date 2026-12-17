'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { signIn, signOut, useSession } from 'next-auth/react';
import { getTrending, searchVideos, type Video } from '@/lib/youtube';

function timeAgo(dateStr: string): string {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'hari ini';
  if (d < 7) return `${d} hari lalu`;
  if (d < 30) return `${Math.floor(d / 7)} minggu lalu`;
  if (d < 365) return `${Math.floor(d / 30)} bulan lalu`;
  return `${Math.floor(d / 365)} tahun lalu`;
}

function VideoCard({ video }: { video: Video }) {
  const [hover, setHover] = useState(false);
  return (
    <Link href={`/watch?v=${video.id}`} className="block group">
      <div
        className="rounded-xl overflow-hidden"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        {/* Thumbnail */}
        <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover rounded-xl"
          />
          {hover && (
            <div className="absolute inset-0 bg-black/30 rounded-xl flex items-center justify-center">
              <div className="bg-black/70 rounded-full p-3">
                <svg className="w-7 h-7 text-white fill-current" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          )}
          {video.duration && (
            <span className="absolute bottom-2 right-2 bg-black/90 text-white text-xs px-1.5 py-0.5 rounded font-medium">
              {video.duration}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex gap-3 mt-3">
          <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 mt-0.5">
            {video.channelName?.[0]?.toUpperCase() ?? 'D'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold line-clamp-2 leading-5">{video.title}</p>
            <p className="text-[#AAAAAA] text-xs mt-1">{video.channelName}</p>
            <p className="text-[#AAAAAA] text-xs">{video.viewCount} · {timeAgo(video.publishedAt)}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}

function UserButton() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);

  if (status === 'loading') {
    return <div className="w-8 h-8 rounded-full bg-[#272727] animate-pulse" />;
  }

  if (!session) {
    return (
      <button
        onClick={() => signIn('google')}
        className="flex items-center gap-2 border border-[#3ea6ff] text-[#3ea6ff] px-3 py-1.5 rounded-full text-sm hover:bg-[#263850] transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        Masuk
      </button>
    );
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)} className="focus:outline-none">
        {session.user?.image ? (
          <img src={session.user.image} alt="avatar" className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white text-sm font-bold">
            {session.user?.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-[#212121] rounded-xl shadow-xl border border-[#3f3f3f] overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-[#3f3f3f]">
            <p className="text-white text-sm font-semibold truncate">{session.user?.name}</p>
            <p className="text-[#AAAAAA] text-xs truncate">{session.user?.email}</p>
          </div>
          <button
            onClick={() => { setOpen(false); signOut(); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white hover:bg-[#272727] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="w-full bg-[#272727] rounded-xl" style={{ aspectRatio: '16/9' }} />
      <div className="flex gap-3 mt-3">
        <div className="w-9 h-9 rounded-full bg-[#272727] flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-[#272727] rounded w-full" />
          <div className="h-3 bg-[#272727] rounded w-2/3" />
          <div className="h-3 bg-[#272727] rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}

const CATEGORIES = ['Semua', 'Trending', 'Musik', 'Gaming', 'Berita', 'Olahraga', 'Film', 'Teknologi'];

export default function Home() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [inputVal, setInputVal] = useState('');
  const [category, setCategory] = useState('Semua');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    getTrending().then(v => { setVideos(v); setLoading(false); });
  }, []);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!inputVal.trim()) return;
    setLoading(true);
    setQuery(inputVal);
    const results = await searchVideos(inputVal);
    setVideos(results);
    setLoading(false);
  }

  async function loadTrending() {
    setLoading(true);
    setInputVal('');
    setQuery('');
    setCategory('Semua');
    const v = await getTrending();
    setVideos(v);
    setLoading(false);
  }

  async function handleCategory(cat: string) {
    setCategory(cat);
    setLoading(true);
    if (cat === 'Semua' || cat === 'Trending') {
      const v = await getTrending();
      setVideos(v);
    } else {
      const v = await searchVideos(cat);
      setVideos(v);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex flex-col">
      {/* TOP NAV */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0F0F0F] h-14 flex items-center px-4 gap-4 border-b border-[#272727]">
        {/* Left: menu + logo */}
        <div className="flex items-center gap-4 w-56 flex-shrink-0">
          <button onClick={() => setSidebarOpen(o => !o)} className="p-2 rounded-full hover:bg-[#272727] transition-colors">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <button onClick={loadTrending} className="flex items-center gap-1.5">
            <Image src="/logo.png" alt="dPlayer" width={32} height={32} className="rounded-lg" />
            <span className="text-white font-bold text-lg leading-none">dPlayer</span>
          </button>
        </div>

        {/* Center: search */}
        <div className="flex-1 flex justify-center">
          <form onSubmit={handleSearch} className="flex w-full max-w-xl">
            <input
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              placeholder="Cari"
              className="flex-1 bg-[#121212] border border-[#303030] text-white rounded-l-full px-4 py-2 text-sm outline-none focus:border-blue-500 placeholder:text-[#717171]"
            />
            <button type="submit" className="bg-[#272727] border border-l-0 border-[#303030] px-5 rounded-r-full hover:bg-[#3f3f3f] transition-colors">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>
        </div>

        {/* Right: profile */}
        <div className="w-56 flex justify-end flex-shrink-0">
          <UserButton />
        </div>
      </header>

      <div className="flex pt-14">
        {/* SIDEBAR */}
        {sidebarOpen && (
          <aside className="fixed left-0 top-14 bottom-0 w-56 bg-[#0F0F0F] overflow-y-auto z-40 py-3">
            {[
              { icon: '🏠', label: 'Beranda' },
              { icon: '🔥', label: 'Trending' },
              { icon: '🎵', label: 'Musik' },
              { icon: '🎮', label: 'Gaming' },
              { icon: '📰', label: 'Berita' },
              { icon: '⚽', label: 'Olahraga' },
            ].map(item => (
              <button
                key={item.label}
                onClick={() => item.label === 'Beranda' ? loadTrending() : handleCategory(item.label)}
                className="w-full flex items-center gap-5 px-4 py-2.5 text-sm text-white hover:bg-[#272727] rounded-xl transition-colors"
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </aside>
        )}

        {/* MAIN */}
        <main className={`flex-1 ${sidebarOpen ? 'ml-56' : 'ml-0'} px-6 py-4`}>
          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide mb-6">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => handleCategory(cat)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  category === cat
                    ? 'bg-white text-black'
                    : 'bg-[#272727] text-white hover:bg-[#3f3f3f]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Title if searching */}
          {query && (
            <p className="text-[#AAAAAA] text-sm mb-4">Hasil untuk: <span className="text-white font-semibold">"{query}"</span></p>
          )}

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {loading
              ? Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)
              : videos.map(v => <VideoCard key={v.id} video={v} />)
            }
          </div>
        </main>
      </div>
    </div>
  );
}
