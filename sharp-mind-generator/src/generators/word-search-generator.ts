import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '../db/client';
import { WordSearchContentSchema } from '../validators/schemas';
import { getDecadeContext } from '../prompts/system-prompt';
import { buildWordSearchGrid } from '../algorithms/word-search-builder';

const anthropic = new Anthropic();

export async function generateWordSearchGame(
  decade: string,
  category: string,
  difficulty: string
): Promise<string> {
  const startTime = Date.now();
  const wordCount = difficulty === 'HARD' ? 10 : 8;
  const gridSize = difficulty === 'HARD' ? 14 : 12;

  const prompt = `
Generate ${wordCount} words related to ${category} from the ${decade} for a word search puzzle.

REQUIREMENTS:
1. Words should be 4-10 letters long
2. Each word should be iconic to the specified decade
3. Provide a short hint for each word
4. Words should be single words (no spaces)
5. Mix of proper nouns and common words

${getDecadeContext(decade)}

OUTPUT FORMAT (JSON only, no markdown):
{
  "words": [
    {
      "word": "ELVIS",
      "hint": "The King of Rock and Roll"
    }
  ],
  "theme": "${category} from the ${decade}"
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in response');

  const parsed = JSON.parse(jsonMatch[0]);

  // Build the grid with word placements
  const { grid, placements } = buildWordSearchGrid(
    parsed.words.map((w: { word: string; hint: string }) => ({
      word: w.word.toUpperCase().replace(/[^A-Z]/g, ''),
      hint: w.hint,
    })),
    gridSize
  );

  const wordSearchContent = {
    grid,
    words: placements,
    theme: parsed.theme || `${category} from the ${formatDecade(decade)}`,
  };

  const validated = WordSearchContentSchema.parse(wordSearchContent);

  const game = await prisma.game.create({
    data: {
      type: 'WORD_SEARCH',
      decade: decade as 'FIFTIES' | 'SIXTIES' | 'SEVENTIES' | 'EIGHTIES' | 'NINETIES' | 'MIXED',
      difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD',
      title: `${formatDecade(decade)} Word Search`,
      description: `Find ${category} words hidden in the grid!`,
      timeLimit: difficulty === 'HARD' ? 300 : 240,
      maxScore: validated.words.length * 10,
      passingScore: Math.floor(validated.words.length * 10 * 0.6),
      excellentScore: Math.floor(validated.words.length * 10 * 0.9),
      content: validated,
      resultMessages: {
        excellent: `Eagle eyes! You found all the ${formatDecade(decade)} words!`,
        good: `Good searching! Most of those ${formatDecade(decade)} words didn't escape you.`,
        needsWork: `Keep looking! Those ${formatDecade(decade)} words are hiding well.`,
      },
    },
  });

  await prisma.generationLog.create({
    data: {
      challengeDate: new Date(),
      gameType: 'WORD_SEARCH',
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
