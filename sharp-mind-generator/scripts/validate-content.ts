import { z } from 'zod';
import { prisma } from '../src/db/client';
import { 
  TriviaContentSchema,
  FillBlankContentSchema,
  SequenceContentSchema,
  MemoryMatchContentSchema,
  WordScrambleContentSchema,
  WordSearchContentSchema,
} from '../src/validators/schemas';

type ContentSchema = z.ZodTypeAny;

async function main(): Promise<void> {
  console.log('Validating game content...\n');

  const games = await prisma.game.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  let valid: number = 0;
  let invalid: number = 0;

  for (const game of games) {
    let schema: ContentSchema | null = null;
    
    switch (game.type) {
      case 'TRIVIA':
        schema = TriviaContentSchema;
        break;
      case 'FILL_BLANK':
        schema = FillBlankContentSchema;
        break;
      case 'SEQUENCE':
        schema = SequenceContentSchema;
        break;
      case 'MEMORY_MATCH':
        schema = MemoryMatchContentSchema;
        break;
      case 'WORD_SCRAMBLE':
        schema = WordScrambleContentSchema;
        break;
      case 'WORD_SEARCH':
        schema = WordSearchContentSchema;
        break;
      default:
        console.log(`Warning: Unknown game type: ${game.type} (${game.id})`);
        continue;
    }

    const result = schema.safeParse(game.content);
    
    if (result.success) {
      valid++;
    } else {
      invalid++;
      console.log(`Invalid: ${game.type} - ${game.title} (${game.id})`);
      console.log(`  Errors: ${JSON.stringify(result.error.issues, null, 2)}`);
    }
  }

  console.log(`\n✓ Validation complete: ${valid} valid, ${invalid} invalid`);
  
  if (invalid > 0) {
    process.exit(1);
  }
}

main()
  .catch((error: unknown) => {
    console.error('Error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
