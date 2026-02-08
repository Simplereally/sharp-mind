import Link from 'next/link';
import { Brain, Flame } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-mind-200 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mind-600 text-white group-hover:bg-mind-700 transition-colors">
              <Brain className="h-6 w-6" />
            </div>
            <span className="font-display text-xl font-bold text-mind-900">
              Sharp Mind
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="text-mind-600 hover:text-mind-900 font-medium transition-colors"
            >
              Today
            </Link>
            <Link
              href="/archive"
              className="text-mind-600 hover:text-mind-900 font-medium transition-colors"
            >
              Archive
            </Link>
            <Link
              href="/leaderboard"
              className="text-mind-600 hover:text-mind-900 font-medium transition-colors"
            >
              Leaderboard
            </Link>
          </nav>

          {/* Streak indicator (client component placeholder) */}
          <div className="flex items-center gap-2 text-streak">
            <Flame className="h-5 w-5" />
            <span className="font-bold">--</span>
          </div>
        </div>
      </div>
    </header>
  );
}
