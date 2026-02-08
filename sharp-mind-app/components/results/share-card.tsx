'use client';

import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Share2, Facebook, Twitter, Copy, Check, Trophy, Sparkles } from 'lucide-react';

interface ShareCardProps {
  title: string;
  score: number;
  maxScore: number;
  date: string;
  gameType: string;
  className?: string;
}

export function ShareCard({
  title,
  score,
  maxScore,
  date,
  gameType,
  className,
}: ShareCardProps) {
  const [copied, setCopied] = useState(false);
  const percentage = Math.round((score / maxScore) * 100);

  const getEmoji = useCallback(() => {
    if (percentage >= 90) return '🏆';
    if (percentage >= 80) return '🌟';
    if (percentage >= 60) return '👍';
    return '💪';
  }, [percentage]);

  const shareUrl = `https://sharpmind.com/game/${date}`;
  const shareText = `${getEmoji()} Sharp Mind - ${date}
I scored ${percentage}% on ${title}!
Can you beat my score?
${shareUrl}`;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [shareText]);

  const handleNativeShare = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Sharp Mind Challenge',
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // User cancelled or error - silently fail
      }
    } else {
      // Fallback to copy
      handleCopy();
    }
  }, [shareText, shareUrl, handleCopy]);

  const handleFacebookShare = useCallback(() => {
    const url = encodeURIComponent(shareUrl);
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      '_blank',
      'width=600,height=400'
    );
  }, [shareUrl]);

  const handleTwitterShare = useCallback(() => {
    const emoji = getEmoji();
    const text = encodeURIComponent(
      `${emoji} I scored ${percentage}% on today's Sharp Mind challenge! Can you beat my score?`
    );
    const url = encodeURIComponent(shareUrl);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      '_blank',
      'width=600,height=400'
    );
  }, [percentage, shareUrl, getEmoji]);

  return (
    <div
      className={cn(
        'bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 rounded-2xl p-6 sm:p-8 text-white shadow-warm-xl overflow-hidden relative',
        className
      )}
    >
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-orange-400/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
      
      <div className="relative">
        {/* Preview card */}
        <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-6 mb-6 text-center border border-white/10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 mb-4">
            {percentage >= 90 ? (
              <Trophy className="h-8 w-8 text-amber-200" />
            ) : (
              <Sparkles className="h-8 w-8 text-amber-200" />
            )}
          </div>
          <h3 className="font-display text-2xl font-bold mb-1">Sharp Mind</h3>
          <p className="text-amber-200 text-sm mb-4">{date}</p>
          <div className="text-5xl font-bold mb-2 text-white drop-shadow-lg">{percentage}%</div>
          <p className="text-amber-100">{title}</p>
        </div>

        {/* Share buttons */}
        <div className="grid grid-cols-2 gap-3">
          {/* Native share (primary on mobile) */}
          <Button
            onClick={handleNativeShare}
            size="lg"
            className="bg-white text-amber-700 hover:bg-amber-50 col-span-2 md:col-span-1 font-semibold shadow-warm"
          >
            <Share2 className="h-5 w-5" />
            Share Result
          </Button>

          {/* Copy link */}
          <Button
            onClick={handleCopy}
            size="lg"
            className="bg-white/20 text-white hover:bg-white/30 border border-white/20 col-span-2 md:col-span-1 font-semibold"
          >
            {copied ? (
              <>
                <Check className="h-5 w-5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-5 w-5" />
                Copy Link
              </>
            )}
          </Button>

          {/* Social buttons */}
          <Button
            onClick={handleFacebookShare}
            size="lg"
            className="bg-[#1877F2] text-white hover:bg-[#166FE5] border-0 shadow-md"
          >
            <Facebook className="h-5 w-5" />
            Facebook
          </Button>

          <Button
            onClick={handleTwitterShare}
            size="lg"
            className="bg-warm-900 text-white hover:bg-warm-800 border-0 shadow-md"
          >
            <Twitter className="h-5 w-5" />
            Twitter
          </Button>
        </div>
      </div>
    </div>
  );
}
