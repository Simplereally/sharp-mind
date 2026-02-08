import Link from 'next/link';
import { Brain, Heart, Sparkles, Mail, Calendar, Trophy, Clock } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="mt-auto bg-gradient-to-b from-amber-50 to-amber-100/80 border-t border-amber-200/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid md:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="md:col-span-5 lg:col-span-4">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-warm">
                <Brain className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-warm-900">
                Sharp Mind
              </span>
            </div>
            <p className="text-warm-600 leading-relaxed mb-6 max-w-sm">
              Keep your mind sharp with daily brain training challenges. 
              New puzzles every day at 6 AM featuring trivia from the decades you love.
            </p>
            
            {/* Trust signals */}
            <div className="flex flex-wrap gap-4 text-sm text-warm-500">
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-amber-600" />
                <span>New puzzles daily</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>Free to play</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 lg:col-span-2">
            <h4 className="font-display font-bold text-warm-900 mb-4 text-lg">
              Play
            </h4>
            <ul className="space-y-3">
              <li>
                <Link 
                  href="/" 
                  className="flex items-center gap-2 text-warm-600 hover:text-amber-700 transition-colors group"
                >
                  <Calendar className="h-4 w-4 text-warm-400 group-hover:text-amber-600 transition-colors" />
                  Today&apos;s Challenge
                </Link>
              </li>
              <li>
                <Link 
                  href="/archive" 
                  className="flex items-center gap-2 text-warm-600 hover:text-amber-700 transition-colors group"
                >
                  <Calendar className="h-4 w-4 text-warm-400 group-hover:text-amber-600 transition-colors" />
                  Past Challenges
                </Link>
              </li>
              <li>
                <Link 
                  href="/leaderboard" 
                  className="flex items-center gap-2 text-warm-600 hover:text-amber-700 transition-colors group"
                >
                  <Trophy className="h-4 w-4 text-warm-400 group-hover:text-amber-600 transition-colors" />
                  Leaderboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div className="md:col-span-3 lg:col-span-2">
            <h4 className="font-display font-bold text-warm-900 mb-4 text-lg">
              Information
            </h4>
            <ul className="space-y-3">
              <li>
                <Link 
                  href="/about" 
                  className="text-warm-600 hover:text-amber-700 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link 
                  href="/privacy" 
                  className="text-warm-600 hover:text-amber-700 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link 
                  href="/contact" 
                  className="text-warm-600 hover:text-amber-700 transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter CTA */}
          <div className="md:col-span-12 lg:col-span-4">
            <div className="bg-white/60 rounded-2xl p-6 border border-amber-200/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-3">
                <Mail className="h-5 w-5 text-amber-600" />
                <h4 className="font-display font-bold text-warm-900">
                  Stay Sharp
                </h4>
              </div>
              <p className="text-warm-600 text-sm mb-4">
                Get daily brain training reminders delivered to your inbox.
              </p>
              <form className="flex gap-2">
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="flex-1 px-4 py-2.5 rounded-lg border border-amber-200 bg-white text-warm-800 placeholder:text-warm-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20 transition-all text-sm"
                />
                <button 
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold hover:from-amber-600 hover:to-amber-700 transition-all shadow-warm hover:shadow-warm-md text-sm"
                >
                  Join
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-amber-200/50 mt-10 pt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Tagline */}
            <p className="flex items-center gap-1.5 text-warm-600 text-sm">
              Made with <Heart className="h-4 w-4 text-rose-500 fill-rose-500" /> for curious minds everywhere
            </p>
            
            {/* Copyright */}
            <p className="text-warm-500 text-sm">
              © {currentYear} Sharp Mind. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
