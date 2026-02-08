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
  weight: ['400', '500', '600', '700', '800'],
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
      <body className={`${inter.variable} ${poppins.variable} font-sans antialiased min-h-screen flex flex-col`}>
        {/* Skip to main content link for keyboard users */}
        <a 
          href="#main-content" 
          className="skip-link"
        >
          Skip to main content
        </a>
        
        <Header />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            {children}
          </div>
        </main>
        <Footer />
      </body>
    </html>
  );
}
