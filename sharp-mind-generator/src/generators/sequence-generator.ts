import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '../db/client';
import { SequenceContentSchema } from '../validators/schemas';
import { SEQUENCE_SYSTEM_PROMPT, getDecadeContext } from '../prompts/system-prompt';

const anthropic = new Anthropic();

export async function generateSequenceGame(
  decade: string,
  difficulty: string
): Promise<string> {
  const startTime = Date.now();
  const itemCount = difficulty === 'HARD' ? 8 : 6;

  const prompt = `
Generate ${itemCount} historical events/moments from the ${decade} that need to be put in chronological order.

REQUIREMENTS:
1. Events should span multiple years within the decade
2. Mix different categories: music releases, TV premieres, world events, product launches
3. Each event must have a specific year
4. Events should be recognizable to adults aged 45-70
5. Avoid controversial or traumatic events
6. For ${difficulty} difficulty: ${difficulty === 'HARD' ? 'Include less obvious dates, events that are close together' : 'Use well-known events with clear year associations'}

${getDecadeContext(decade)}

OUTPUT FORMAT (JSON only, no markdown):
{
  "items": [
    {
      "id": "unique-id",
      "text": "Man walks on the moon",
      "year": 1969
    }
  ],
  "instruction": "Put these events in chronological order"
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 3000,
    system: SEQUENCE_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in response');

  const parsed = JSON.parse(jsonMatch[0]);
  
  parsed.items = parsed.items.map((item: Record<string, unknown>, i: number) => ({
    ...item,
    id: item.id || `item-${i + 1}`,
  }));

  const validated = SequenceContentSchema.parse(parsed);

  const game = await prisma.game.create({
    data: {
      type: 'SEQUENCE',
      decade: decade as 'FIFTIES' | 'SIXTIES' | 'SEVENTIES' | 'EIGHTIES' | 'NINETIES' | 'MIXED',
      difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD',
      title: `${formatDecade(decade)} Timeline Challenge`,
      description: `Put these ${formatDecade(decade)} moments in the right order!`,
      timeLimit: difficulty === 'HARD' ? 120 : null,
      maxScore: validated.items.length * 10,
      passingScore: Math.floor(validated.items.length * 10 * 0.6),
      excellentScore: Math.floor(validated.items.length * 10 * 0.9),
      content: validated,
      resultMessages: {
        excellent: `Perfect timeline! You remember the ${formatDecade(decade)} like it was yesterday!`,
        good: `Good memory! Most of those ${formatDecade(decade)} events are in the right place.`,
        needsWork: `The ${formatDecade(decade)} were a blur! Time to brush up on history.`,
      },
    },
  });

  await prisma.generationLog.create({
    data: {
      challengeDate: new Date(),
      gameType: 'SEQUENCE',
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
