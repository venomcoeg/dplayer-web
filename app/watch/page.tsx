'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Suspense, useEffect, useState } from 'react';
import { getTrending, type Video } from '@/lib/youtube';

function timeAgo(dateStr: string): string {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'hari ini';
  if (d < 7) return `${d} hari lalu`;
  if (d < 30) return `${Math.floor(d / 7)} minggu lalu`;
  return `${Math.floor(d / 30)} bulan lalu`;
}

function WatchContent() {
  const params = useSearchParams();
  const videoId = params.get('v') ?? '';
  const [related, setRelated] = useState<Video[]>([]);

  useEffect(() => {
    getTrending().then(setRelated);
  }, []);

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      {/* Top nav */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0F0F0F] h-14 flex items-center px-4 gap-4 border-b border-[#272727]">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="dPlayer" width={32} height={32} className="rounded-lg" />
          <span className="text-white font-bold text-lg">dPlayer</span>
        </Link>
        <div className="flex-1" />
        <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white text-sm font-bold">D</div>
      </header>

      <div className="pt-14 flex gap-6 max-w-[1600px] mx-auto px-4 py-5">
        {/* Player column */}
        <div className="flex-1 min-w-0">
          {/* Player */}
          <div className="w-full bg-black rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
            {videoId ? (
              <iframe
                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <p className="text-[#888]">Video tidak ditemukan</p>
              </div>
            )}
          </div>

          {/* Action bar */}
          <div className="mt-4 flex items-center gap-3">
            <a
              href={`https://www.youtube.com/watch?v=${videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] text-white px-4 py-2 rounded-full text-sm transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.19 8.19 0 004.79 1.52V6.76a4.85 4.85 0 01-1.02-.07z"/>
              </svg>
              Buka di YouTube
            </a>
            <button className="flex items-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] text-white px-4 py-2 rounded-full text-sm transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
              </svg>
              Suka
            </button>
            <button className="flex items-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] text-white px-4 py-2 rounded-full text-sm transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Bagikan
            </button>
          </div>
        </div>

        {/* Related videos */}
        <aside className="w-96 flex-shrink-0 hidden lg:block">
          <h3 className="text-white font-semibold mb-4">Video Lainnya</h3>
          <div className="flex flex-col gap-3">
            {related.filter(v => v.id !== videoId).slice(0, 15).map(v => (
              <Link key={v.id} href={`/watch?v=${v.id}`} className="flex gap-2 group">
                <div className="relative flex-shrink-0 w-40 rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
                  <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  {v.duration && (
                    <span className="absolute bottom-1 right-1 bg-black/90 text-white text-xs px-1 rounded">
                      {v.duration}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-semibold line-clamp-2 leading-4">{v.title}</p>
                  <p className="text-[#AAAAAA] text-xs mt-1">{v.channelName}</p>
                  <p className="text-[#AAAAAA] text-xs">{v.viewCount}</p>
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function WatchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <WatchContent />
    </Suspense>
  );
}
