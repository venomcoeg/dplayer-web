'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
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
  return (
    <Link href={`/watch?v=${video.id}`} className="block group">
      <div className="bg-[#1A1A1A] rounded-2xl overflow-hidden hover:bg-[#222] transition-colors">
        <div className="relative">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-48 object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-black/60 rounded-full p-3">
              <svg className="w-8 h-8 text-white fill-current" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </div>
          {video.duration && (
            <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-semibold">
              {video.duration}
            </span>
          )}
        </div>
        <div className="p-3 flex gap-3">
          <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {video.channelName?.[0]?.toUpperCase() ?? 'D'}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold line-clamp-2 leading-snug">{video.title}</p>
            <p className="text-[#AAAAAA] text-xs mt-1">
              {video.channelName} • {video.viewCount} • {timeAgo(video.publishedAt)}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'trending' | 'search'>('trending');

  useEffect(() => {
    getTrending().then(v => { setVideos(v); setLoading(false); });
  }, []);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    const results = await searchVideos(query);
    setVideos(results);
    setTab('search');
    setLoading(false);
  }

  async function loadTrending() {
    setLoading(true);
    setQuery('');
    setTab('trending');
    const v = await getTrending();
    setVideos(v);
    setLoading(false);
  }

  return (
    <div className="max-w-5xl mx-auto px-4">
      {/* Header */}
      <header className="sticky top-0 bg-[#0F0F0F]/95 backdrop-blur z-10 py-3 flex items-center gap-3 border-b border-[#1A1A1A]">
        <Image src="/logo.png" alt="dPlayer" width={36} height={36} className="rounded-lg" />
        <div>
          <h1 className="text-white font-bold text-xl leading-none">dPlayer</h1>
          <p className="text-[#888] text-xs">By Dadung Kawuk</p>
        </div>
        <div className="flex-1" />
        <button onClick={loadTrending} className="text-[#888] hover:text-white transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </header>

      {/* Search */}
      <form onSubmit={handleSearch} className="my-4 flex gap-2">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Cari video..."
          className="flex-1 bg-[#1A1A1A] text-white rounded-full px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-600 placeholder:text-[#666]"
        />
        <button type="submit" className="bg-red-600 text-white rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-red-700 transition-colors">
          Cari
        </button>
      </form>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={loadTrending}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${tab === 'trending' ? 'bg-red-600 text-white' : 'bg-[#1A1A1A] text-[#888]'}`}
        >
          🔥 Trending
        </button>
        {tab === 'search' && (
          <button className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold bg-red-600 text-white">
            🔍 Hasil Cari
          </button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-10">
          {videos.map(v => <VideoCard key={v.id} video={v} />)}
        </div>
      )}
    </div>
  );
}
