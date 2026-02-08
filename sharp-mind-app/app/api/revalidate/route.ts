import { NextRequest, NextResponse } from 'next/server';
import { updateTag } from 'next/cache';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const expectedToken = `Bearer ${process.env.REVALIDATE_SECRET}`;

  if (authHeader !== expectedToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { tag } = body;

    if (!tag || typeof tag !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid tag' },
        { status: 400 }
      );
    }

    // In Next.js 16+, updateTag is the single-argument function for tag invalidation
    updateTag(tag);

    return NextResponse.json({
      success: true,
      revalidated: tag,
      now: Date.now(),
    });
  } catch (error) {
    console.error('Revalidation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
