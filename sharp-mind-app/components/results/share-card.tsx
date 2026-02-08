'use client';

import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Share2, Facebook, Twitter, Copy, Check } from 'lucide-react';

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
      } catch (err) {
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
        'bg-gradient-to-br from-mind-500 to-mind-700 rounded-2xl p-6 text-white',
        className
      )}
    >
      {/* Preview card */}
      <div className="bg-white/10 backdrop-blur rounded-xl p-4 mb-6 text-center">
        <div className="text-5xl mb-2">{getEmoji()}</div>
        <h3 className="font-display text-2xl font-bold mb-1">Sharp Mind</h3>
        <p className="text-mind-100 text-sm mb-3">{date}</p>
        <div className="text-4xl font-bold mb-1">{percentage}%</div>
        <p className="text-mind-200">{title}</p>
      </div>

      {/* Share buttons */}
      <div className="grid grid-cols-2 gap-3">
        {/* Native share (primary on mobile) */}
        <Button
          onClick={handleNativeShare}
          variant="secondary"
          size="lg"
          className="bg-white text-mind-700 hover:bg-mind-50 col-span-2 md:col-span-1"
        >
          <Share2 className="h-5 w-5" />
          Share Result
        </Button>

        {/* Copy link */}
        <Button
          onClick={handleCopy}
          variant="secondary"
          size="lg"
          className="bg-white/20 text-white hover:bg-white/30 col-span-2 md:col-span-1"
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
          variant="secondary"
          size="lg"
          className="bg-[#1877F2] text-white hover:bg-[#166FE5]"
        >
          <Facebook className="h-5 w-5" />
          Facebook
        </Button>

        <Button
          onClick={handleTwitterShare}
          variant="secondary"
          size="lg"
          className="bg-[#1DA1F2] text-white hover:bg-[#1a8cd8]"
        >
          <Twitter className="h-5 w-5" />
          Twitter
        </Button>
      </div>
    </div>
  );
}
