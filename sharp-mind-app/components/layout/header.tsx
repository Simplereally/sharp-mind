'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Brain, Flame, Menu, X, Calendar, Trophy, Home } from 'lucide-react';
import { useGameStore } from '@/stores/game-store';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { localStreak } = useGameStore();

  const navigation = [
    { name: 'Today', href: '/', icon: Home },
    { name: 'Archive', href: '/archive', icon: Calendar },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-amber-200/50 bg-white/80 backdrop-blur-lg" role="banner">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 sm:h-20 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group" aria-label="Sharp Mind - Go to homepage">
            <div className="relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-warm-md group-hover:shadow-warm-lg transition-all duration-300 group-hover:scale-105">
              <Brain className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
              {/* Subtle glow effect */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-md" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-warm-900">
                Sharp Mind
              </span>
              <span className="hidden sm:block text-xs text-warm-500 font-medium -mt-0.5">
                Daily Brain Training
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-warm-600 hover:text-amber-700 hover:bg-amber-50 font-medium transition-all duration-200"
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Streak indicator - Desktop */}
          <div className="hidden md:flex items-center gap-4">
            <div 
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200"
              role="status"
              aria-label={localStreak > 0 ? `Current streak: ${localStreak} day${localStreak !== 1 ? 's' : ''}` : 'No active streak'}
            >
              <Flame 
                className={`h-5 w-5 text-streak ${localStreak > 0 ? 'streak-fire' : ''}`} 
                aria-hidden="true"
              />
              <span className="font-bold text-streak">
                {localStreak > 0 ? `${localStreak} day${localStreak !== 1 ? 's' : ''}` : 'Start streak!'}
              </span>
            </div>
          </div>

          {/* Mobile: Streak + Menu button */}
          <div className="flex md:hidden items-center gap-3">
            {/* Mini streak badge */}
            <div 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200"
              role="status"
              aria-label={localStreak > 0 ? `Current streak: ${localStreak} days` : 'No active streak'}
            >
              <Flame 
                className={`h-4 w-4 text-streak ${localStreak > 0 ? 'streak-fire' : ''}`} 
                aria-hidden="true"
              />
              <span className="font-bold text-sm text-streak">
                {localStreak > 0 ? localStreak : '--'}
              </span>
            </div>
            
            {/* Mobile menu button */}
            <button
              type="button"
              className="flex items-center justify-center h-11 w-11 rounded-lg text-warm-600 hover:text-amber-700 hover:bg-amber-50 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav 
            id="mobile-menu"
            className="md:hidden py-4 border-t border-amber-100 animate-fade-in-up"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col gap-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-warm-700 hover:text-amber-700 hover:bg-amber-50 font-medium transition-all duration-200"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="h-5 w-5 text-warm-500" aria-hidden="true" />
                  {item.name}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
