import Link from 'next/link';
import { Brain, Heart } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="border-t border-mind-200 bg-white mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-mind-600 text-white">
                <Brain className="h-4 w-4" />
              </div>
              <span className="font-display text-lg font-bold text-mind-900">
                Sharp Mind
              </span>
            </div>
            <p className="text-mind-600 max-w-md">
              Keep your mind sharp with daily brain training challenges. 
              New puzzles every day at 6 AM featuring trivia from the decades you love.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-mind-900 mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-mind-600 hover:text-mind-900 transition-colors">
                  Today's Challenge
                </Link>
              </li>
              <li>
                <Link href="/archive" className="text-mind-600 hover:text-mind-900 transition-colors">
                  Past Challenges
                </Link>
              </li>
              <li>
                <Link href="/leaderboard" className="text-mind-600 hover:text-mind-900 transition-colors">
                  Leaderboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-display font-semibold text-mind-900 mb-4">
              Information
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-mind-600 hover:text-mind-900 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-mind-600 hover:text-mind-900 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-mind-600 hover:text-mind-900 transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-mind-200 mt-8 pt-8 text-center text-mind-500">
          <p className="flex items-center justify-center gap-1">
            Made with <Heart className="h-4 w-4 text-red-500 fill-red-500" /> for keeping minds sharp
          </p>
          <p className="mt-2">© {currentYear} Sharp Mind. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
