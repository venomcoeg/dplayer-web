'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Suspense } from 'react';

function WatchContent() {
  const params = useSearchParams();
  const videoId = params.get('v') ?? '';

  return (
    <div className="max-w-4xl mx-auto px-4 py-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link href="/" className="text-[#888] hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <Image src="/logo.png" alt="dPlayer" width={28} height={28} className="rounded-md" />
        <div>
          <span className="text-white font-bold">dPlayer</span>
          <p className="text-[#888] text-xs">By Dadung Kawuk</p>
        </div>
      </div>

      {/* Player */}
      {videoId ? (
        <div className="rounded-2xl overflow-hidden bg-black aspect-video">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="bg-[#1A1A1A] rounded-2xl aspect-video flex items-center justify-center">
          <p className="text-[#888]">Video tidak ditemukan</p>
        </div>
      )}

      <div className="mt-4 p-4 bg-[#1A1A1A] rounded-2xl">
        <p className="text-[#888] text-sm">
          Untuk fitur like & subscribe di web, login Google diperlukan. Gunakan tombol di bawah.
        </p>
        <a
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-red-700 transition-colors"
        >
          Buka di YouTube
        </a>
      </div>
    </div>
  );
}

export default function WatchPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <WatchContent />
    </Suspense>
  );
}
