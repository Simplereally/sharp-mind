import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '../db/client';
import { MemoryMatchContentSchema } from '../validators/schemas';
import { MEMORY_MATCH_SYSTEM_PROMPT, getDecadeContext } from '../prompts/system-prompt';

const anthropic = new Anthropic();

export async function generateMemoryMatchGame(
  decade: string,
  category: string,
  difficulty: string
): Promise<string> {
  const startTime = Date.now();
  const pairCount = difficulty === 'HARD' ? 8 : 6;

  const prompt = `
Generate ${pairCount} matching pairs for a memory game about ${category} from the ${decade}.

PAIR TYPES:
- tv: TV show name + theme song lyric or catchphrase
- music: Artist name + song title or lyric
- products: Product name + slogan
- movies: Movie title + famous quote

REQUIREMENTS:
1. Each pair must have a strong, memorable association
2. Keep text concise (fits on a card)
3. Both items should be recognizable independently
4. Avoid obscure references for EASY/MEDIUM difficulty
5. All pairs must be from the specified decade

${getDecadeContext(decade)}

OUTPUT FORMAT (JSON only, no markdown):
{
  "pairs": [
    {
      "id": "unique-id",
      "type": "text",
      "itemA": "The Brady Bunch",
      "itemB": "Here's the story...",
      "category": "TV Theme Songs"
    }
  ],
  "gridSize": { "rows": ${pairCount <= 6 ? 3 : 4}, "cols": 4 }
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 3000,
    system: MEMORY_MATCH_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in response');

  const parsed = JSON.parse(jsonMatch[0]);
  
  parsed.pairs = parsed.pairs.map((pair: Record<string, unknown>, i: number) => ({
    ...pair,
    id: pair.id || `pair-${i + 1}`,
    type: pair.type || 'text',
  }));

  const validated = MemoryMatchContentSchema.parse(parsed);

  const game = await prisma.game.create({
    data: {
      type: 'MEMORY_MATCH',
      decade: decade as 'FIFTIES' | 'SIXTIES' | 'SEVENTIES' | 'EIGHTIES' | 'NINETIES' | 'MIXED',
      difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD',
      title: `${formatDecade(decade)} Memory Match`,
      description: `Match the ${category} pairs from the ${formatDecade(decade)}!`,
      timeLimit: difficulty === 'HARD' ? 180 : null,
      maxScore: validated.pairs.length * 10,
      passingScore: Math.floor(validated.pairs.length * 10 * 0.6),
      excellentScore: Math.floor(validated.pairs.length * 10 * 0.9),
      content: validated,
      resultMessages: {
        excellent: `Perfect memory! The ${formatDecade(decade)} are crystal clear!`,
        good: `Good recall! Those ${formatDecade(decade)} connections are still there.`,
        needsWork: `Keep exercising that memory! The ${formatDecade(decade)} will come back to you.`,
      },
    },
  });

  await prisma.generationLog.create({
    data: {
      challengeDate: new Date(),
      gameType: 'MEMORY_MATCH',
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
