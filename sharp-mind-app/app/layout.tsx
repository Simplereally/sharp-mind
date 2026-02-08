import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: 'Sharp Mind - Daily Brain Training',
  description: 'Keep your mind sharp with daily brain training challenges featuring nostalgic trivia, word games, and memory puzzles.',
  keywords: ['brain training', 'trivia', 'memory games', 'cognitive exercises', 'nostalgia quiz'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${poppins.variable} font-sans antialiased bg-mind-50 min-h-screen flex flex-col`}>
        <Header />
        <main className="container mx-auto px-4 py-8 flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
