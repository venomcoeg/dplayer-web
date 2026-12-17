import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'dPlayer',
  description: 'YouTube Player by Dadung Kawuk',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-[#0F0F0F] text-white min-h-screen">{children}</body>
    </html>
  );
}
