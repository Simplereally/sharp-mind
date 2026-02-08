import { NextRequest, NextResponse } from 'next/server';
import { submitScore } from '@/lib/queries';
import { z } from 'zod';

const ScoreSubmissionSchema = z.object({
  gameId: z.string().uuid(),
  userId: z.string().uuid().optional(),
  score: z.number().int().min(0),
  maxScore: z.number().int().min(1),
  timeSpent: z.number().int().min(0),
  challengeDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = ScoreSubmissionSchema.parse(body);

    const result = await submitScore({
      ...data,
      challengeDate: new Date(data.challengeDate),
    });

    return NextResponse.json({
      success: true,
      result: {
        id: result.id,
        percentage: result.percentage,
        isPersonalBest: result.isPersonalBest,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid data', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Score submission error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
