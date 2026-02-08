import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '../db/client';
import { FillBlankContentSchema } from '../validators/schemas';
import { FILL_BLANK_SYSTEM_PROMPT, getDecadeContext } from '../prompts/system-prompt';

const anthropic = new Anthropic();

export async function generateFillBlankGame(
  decade: string,
  category: string,
  difficulty: string
): Promise<string> {
  const startTime = Date.now();
  const phraseCount = difficulty === 'HARD' ? 10 : 8;

  const prompt = `
Generate ${phraseCount} fill-in-the-blank challenges for ${category} from the ${decade}.

CATEGORIES:
- lyrics: Song lyrics with the key phrase blanked
- slogans: Advertising slogans and jingles
- quotes: Famous movie/TV quotes
- catchphrases: TV character catchphrases

REQUIREMENTS:
1. The blank should be the MEMORABLE part, not a random word
2. "before" text should be enough to trigger memory
3. "acceptableAnswers" should include common misspellings and variations
4. "hint" should reference the source (song name, show, product)
5. For lyrics: include artist name in hint
6. Avoid anything that could be offensive by modern standards

${getDecadeContext(decade)}

OUTPUT FORMAT (JSON only, no markdown):
{
  "phrases": [
    {
      "id": "unique-id",
      "before": "Where's the ",
      "blank": "beef",
      "after": "?",
      "hint": "1984 Wendy's commercial",
      "acceptableAnswers": ["beef", "Beef", "BEEF"],
      "points": 10
    }
  ]
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4000,
    system: FILL_BLANK_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in response');

  const parsed = JSON.parse(jsonMatch[0]);
  
  parsed.phrases = parsed.phrases.map((p: Record<string, unknown>, i: number) => ({
    ...p,
    id: p.id || `p-${i + 1}`,
    points: p.points || 10,
  }));

  const validated = FillBlankContentSchema.parse(parsed);

  const categoryTitles: Record<string, string> = {
    lyrics: 'Complete the Lyric',
    slogans: 'Finish the Slogan',
    quotes: 'Complete the Quote',
    catchphrases: 'Finish the Catchphrase',
  };

  const game = await prisma.game.create({
    data: {
      type: 'FILL_BLANK',
      decade: decade as 'FIFTIES' | 'SIXTIES' | 'SEVENTIES' | 'EIGHTIES' | 'NINETIES' | 'MIXED',
      difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD',
      title: `${formatDecade(decade)} ${categoryTitles[category] || 'Fill in the Blank'}`,
      description: `Can you complete these famous ${category} from the ${formatDecade(decade)}?`,
      timeLimit: difficulty === 'HARD' ? 90 : null,
      maxScore: validated.phrases.length * 10,
      passingScore: Math.floor(validated.phrases.length * 10 * 0.6),
      excellentScore: Math.floor(validated.phrases.length * 10 * 0.9),
      content: validated,
      resultMessages: {
        excellent: `Word perfect! The ${formatDecade(decade)} are alive in your memory!`,
        good: `You've still got it! Those ${formatDecade(decade)} phrases stuck with you.`,
        needsWork: `Time to break out some ${formatDecade(decade)} greatest hits!`,
      },
    },
  });

  await prisma.generationLog.create({
    data: {
      challengeDate: new Date(),
      gameType: 'FILL_BLANK',
      status: 'SUCCESS',
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens,
      durationMs: Date.now() - startTime,
    },
  });

  return game.id;
}

function formatDecade(decade: string): string {
  const map: Record<string, string> = {
    FIFTIES: '1950s',
    SIXTIES: '1960s',
    SEVENTIES: '1970s',
    EIGHTIES: '1980s',
    NINETIES: '1990s',
    MIXED: 'Multi-Decade',
  };
  return map[decade] || decade;
}
