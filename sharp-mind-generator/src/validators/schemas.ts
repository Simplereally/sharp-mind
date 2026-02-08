import { z } from 'zod';

// Trivia schemas
export const TriviaQuestionSchema = z.object({
  id: z.string().optional(),
  question: z.string().min(20).max(300),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(20).max(400),
  imageUrl: z.string().url().optional(),
  points: z.number().int().default(10),
});

export const TriviaContentSchema = z.object({
  questions: z.array(TriviaQuestionSchema).min(5).max(15),
});

// Fill Blank schemas
export const PhraseSchema = z.object({
  id: z.string().optional(),
  before: z.string(),
  blank: z.string().min(1).max(50),
  after: z.string(),
  hint: z.string().min(5).max(150),
  acceptableAnswers: z.array(z.string()).min(1).max(10),
  points: z.number().int().default(10),
});

export const FillBlankContentSchema = z.object({
  phrases: z.array(PhraseSchema).min(5).max(15),
});

// Sequence schemas
export const SequenceItemSchema = z.object({
  id: z.string().optional(),
  text: z.string().min(5).max(200),
  year: z.number().int().min(1950).max(1999),
  imageUrl: z.string().url().optional(),
});

export const SequenceContentSchema = z.object({
  items: z.array(SequenceItemSchema).min(4).max(10),
  instruction: z.string().default('Put these events in chronological order'),
});

// Memory Match schemas
export const MemoryPairSchema = z.object({
  id: z.string().optional(),
  type: z.enum(['text', 'image']),
  itemA: z.string().min(1).max(100),
  itemB: z.string().min(1).max(100),
  category: z.string().optional(),
});

export const MemoryMatchContentSchema = z.object({
  pairs: z.array(MemoryPairSchema).min(4).max(12),
  gridSize: z.object({
    rows: z.number().int().min(2).max(6),
    cols: z.number().int().min(2).max(6),
  }),
});

// Word Scramble schemas
export const ScrambleWordSchema = z.object({
  id: z.string().optional(),
  scrambled: z.string().min(3).max(20),
  answer: z.string().min(3).max(20),
  hint: z.string().min(5).max(150),
  category: z.string(),
  points: z.number().int().default(10),
});

export const WordScrambleContentSchema = z.object({
  words: z.array(ScrambleWordSchema).min(5).max(15),
});

// Word Search schemas
export const WordSearchWordSchema = z.object({
  word: z.string().min(3).max(15),
  hint: z.string().min(5).max(100),
  startRow: z.number().int().min(0),
  startCol: z.number().int().min(0),
  direction: z.enum(['horizontal', 'vertical', 'diagonal']),
});

export const WordSearchContentSchema = z.object({
  grid: z.array(z.array(z.string().length(1))),
  words: z.array(WordSearchWordSchema).min(5).max(15),
  theme: z.string(),
});

// Type exports
export type TriviaContent = z.infer<typeof TriviaContentSchema>;
export type FillBlankContent = z.infer<typeof FillBlankContentSchema>;
export type SequenceContent = z.infer<typeof SequenceContentSchema>;
export type MemoryMatchContent = z.infer<typeof MemoryMatchContentSchema>;
export type WordScrambleContent = z.infer<typeof WordScrambleContentSchema>;
export type WordSearchContent = z.infer<typeof WordSearchContentSchema>;
