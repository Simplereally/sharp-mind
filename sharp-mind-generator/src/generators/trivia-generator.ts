import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '../db/client';
import { TriviaContentSchema } from '../validators/schemas';
import { TRIVIA_SYSTEM_PROMPT, getDecadeContext } from '../prompts/system-prompt';

const anthropic = new Anthropic();

function getDifficultyGuidance(difficulty: string): string {
  switch (difficulty) {
    case 'EASY':
      return 'Use well-known, mainstream hits and shows. Answers should be "tip of the tongue" for anyone who lived through the era.';
    case 'MEDIUM':
      return 'Mix mainstream with some deeper cuts. Include one-hit wonders, cancelled shows that were briefly popular, regional differences.';
    case 'HARD':
      return 'Deep cuts only. B-sides, short-lived shows, specific dates, exact chart positions. Only true fans of the era will know these.';
    default:
      return '';
  }
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export async function generateTriviaGame(
  decade: string,
  category: string,
  difficulty: string
): Promise<string> {
  const startTime = Date.now();
  const decadeContext = getDecadeContext(decade);
  const questionCount = difficulty === 'HARD' ? 10 : 8;

  const prompt = `
Generate ${questionCount} trivia questions about ${category} from the ${decade}.

REQUIREMENTS:
1. Questions should trigger specific memories, not just test knowledge
2. Wrong answers must be plausible (same era, similar category)
3. Explanations should add nostalgic context, not just confirm the answer
4. Vary question formats: "Which...", "What year...", "Who...", "Complete this..."
5. Include at least 2 questions about specific years/dates
6. For ${difficulty} difficulty: ${getDifficultyGuidance(difficulty)}

CATEGORY FOCUS: ${category}
${decadeContext}

OUTPUT FORMAT (JSON only, no markdown):
{
  "questions": [
    {
      "id": "unique-id",
      "question": "string",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0-3,
      "explanation": "string with nostalgic context",
      "points": 10
    }
  ]
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4000,
    system: TRIVIA_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in response');

  const parsed = JSON.parse(jsonMatch[0]);
  
  // Add IDs if missing
  parsed.questions = parsed.questions.map((q: Record<string, unknown>, i: number) => ({
    ...q,
    id: q.id || `q-${i + 1}`,
    points: q.points || 10,
  }));

  const validated = TriviaContentSchema.parse(parsed);

  const game = await prisma.game.create({
    data: {
      type: 'TRIVIA',
      decade: decade as 'FIFTIES' | 'SIXTIES' | 'SEVENTIES' | 'EIGHTIES' | 'NINETIES' | 'MIXED',
      difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD',
      title: `${formatDecade(decade)} ${capitalizeFirst(category)} Challenge`,
      description: `Test your memory of ${formatDecade(decade)} ${category}!`,
      timeLimit: difficulty === 'HARD' ? 120 : null,
      maxScore: validated.questions.length * 10,
      passingScore: Math.floor(validated.questions.length * 10 * 0.6),
      excellentScore: Math.floor(validated.questions.length * 10 * 0.9),
      content: validated,
      resultMessages: {
        excellent: `Amazing! You really lived through the ${formatDecade(decade)}!`,
        good: `Not bad! Those ${formatDecade(decade)} memories are still there.`,
        needsWork: `Time to dust off some old photo albums from the ${formatDecade(decade)}!`,
      },
    },
  });

  // Log generation
  await prisma.generationLog.create({
    data: {
      challengeDate: new Date(),
      gameType: 'TRIVIA',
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
