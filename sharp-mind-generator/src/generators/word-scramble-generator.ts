import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '../db/client';
import { WordScrambleContentSchema } from '../validators/schemas';
import { WORD_SCRAMBLE_SYSTEM_PROMPT, getDecadeContext } from '../prompts/system-prompt';
import { scrambleWord } from '../algorithms/scrambler';

const anthropic = new Anthropic();

export async function generateWordScrambleGame(
  decade: string,
  category: string,
  difficulty: string
): Promise<string> {
  const startTime = Date.now();
  const wordCount = difficulty === 'HARD' ? 10 : 8;

  const prompt = `
Generate ${wordCount} words related to ${category} from the ${decade} for a word scramble game.

REQUIREMENTS:
1. Words should be 4-10 letters long
2. Each word should be iconic to the specified decade
3. Provide a hint that references the era without giving away the answer
4. Include the category for each word
5. Mix of proper nouns and common words
6. For ${difficulty} difficulty: ${difficulty === 'HARD' ? 'Use longer, less common words' : 'Use well-known, shorter words'}

${getDecadeContext(decade)}

OUTPUT FORMAT (JSON only, no markdown):
{
  "words": [
    {
      "id": "unique-id",
      "answer": "DISCO",
      "hint": "Dance craze that dominated 70s nightclubs",
      "category": "1970s Music"
    }
  ]
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 3000,
    system: WORD_SCRAMBLE_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in response');

  const parsed = JSON.parse(jsonMatch[0]);
  
  // Add scrambled versions and IDs
  parsed.words = parsed.words.map((word: Record<string, unknown>, i: number) => ({
    id: word.id || `word-${i + 1}`,
    answer: (word.answer as string).toUpperCase(),
    scrambled: scrambleWord((word.answer as string).toUpperCase()),
    hint: word.hint,
    category: word.category,
    points: 10,
  }));

  const validated = WordScrambleContentSchema.parse(parsed);

  const game = await prisma.game.create({
    data: {
      type: 'WORD_SCRAMBLE',
      decade: decade as 'FIFTIES' | 'SIXTIES' | 'SEVENTIES' | 'EIGHTIES' | 'NINETIES' | 'MIXED',
      difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD',
      title: `${formatDecade(decade)} Word Scramble`,
      description: `Unscramble these ${category} words from the ${formatDecade(decade)}!`,
      timeLimit: difficulty === 'HARD' ? 120 : null,
      maxScore: validated.words.length * 10,
      passingScore: Math.floor(validated.words.length * 10 * 0.6),
      excellentScore: Math.floor(validated.words.length * 10 * 0.9),
      content: validated,
      resultMessages: {
        excellent: `Unscrambled! Your ${formatDecade(decade)} vocabulary is sharp!`,
        good: `Nice work! Those ${formatDecade(decade)} words are coming back to you.`,
        needsWork: `Keep practicing! The ${formatDecade(decade)} had some tricky words.`,
      },
    },
  });

  await prisma.generationLog.create({
    data: {
      challengeDate: new Date(),
      gameType: 'WORD_SCRAMBLE',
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
