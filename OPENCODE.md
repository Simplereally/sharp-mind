# Sharp Mind - OpenCode Context Document

## Project Overview

**Sharp Mind** is a daily brain training platform targeting adults aged 45-70 (Gen X and Boomers). The site provides daily challenges with nostalgic trivia and puzzles from **1950s-1990s** pop culture.

### Key Statistics
- **Daily challenges** with 5 games each
- **6 game types**: Trivia, Fill-in-the-Blank, Word Scramble, Memory Match, Sequence, Word Search
- **6 decades**: 1950s, 1960s, 1970s, 1980s, 1990s, Mixed
- **Zero runtime AI** - All content pre-generated into PostgreSQL

### Tech Stack
| Layer | Technology |
|-------|------------|
| Framework | Next.js 16+ (App Router) |
| Database | PostgreSQL (Neon) via Prisma 6 |
| Content Gen | Claude API (Anthropic) |
| State | Zustand 5.x |

---

## Database Schema

### Enums

```prisma
enum GameType {
  TRIVIA           // Multiple choice nostalgia questions
  WORD_SCRAMBLE    // Unscramble decade-themed words
  MEMORY_MATCH     // Match pairs (icons, song lyrics, etc.)
  SEQUENCE         // Put events in chronological order
  WORD_SEARCH      // Find words in grid (themed)
  FILL_BLANK       // Complete the lyric/quote/slogan
}

enum DecadeFocus {
  FIFTIES
  SIXTIES
  SEVENTIES
  EIGHTIES
  NINETIES
  MIXED
}

enum DifficultyLevel {
  EASY
  MEDIUM
  HARD
}

enum ChallengeStatus {
  DRAFT
  SCHEDULED
  PUBLISHED
  ARCHIVED
}
```

### DailyChallenge Model

```prisma
model DailyChallenge {
  id              String            @id @default(uuid()) @db.Uuid
  publishDate     DateTime          @db.Date @unique
  slug            String            @unique // "2026-01-15"
  title           String            // "Wednesday's Mind Workout"
  subtitle        String            // "Featuring 1970s TV & Music"
  featuredGameId  String            @db.Uuid
  featuredGame    Game              @relation("FeaturedGame", ...)
  games           Game[]            @relation("DailyGames")
  shareText       String
  seo             Json
  status          ChallengeStatus   @default(DRAFT)
  cacheTag        String
}
```

### Game Model

```prisma
model Game {
  id              String            @id @default(uuid()) @db.Uuid
  type            GameType
  decade          DecadeFocus
  difficulty      DifficultyLevel
  title           String
  description     String
  timeLimit       Int?
  maxScore        Int
  passingScore    Int
  excellentScore  Int
  content         Json              // Game-specific content
  resultMessages  Json              // { excellent, good, needsWork }
}
```

---

## Game Content Schemas

### TRIVIA
```json
{
  "questions": [
    {
      "id": "string",
      "question": "What song topped the charts in 1985?",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0,
      "explanation": "Nostalgic context...",
      "points": 10
    }
  ]
}
```

### FILL_BLANK
```json
{
  "phrases": [
    {
      "id": "string",
      "before": "Where's the ",
      "blank": "beef",
      "after": "?",
      "hint": "1984 Wendy's commercial",
      "acceptableAnswers": ["beef", "Beef"],
      "points": 10
    }
  ]
}
```

### WORD_SCRAMBLE
```json
{
  "words": [
    {
      "id": "string",
      "scrambled": "OCSDI",
      "answer": "DISCO",
      "hint": "70s dance craze",
      "category": "1970s Music",
      "points": 10
    }
  ]
}
```

### SEQUENCE
```json
{
  "items": [
    {
      "id": "string",
      "text": "Man walks on the moon",
      "year": 1969
    }
  ],
  "instruction": "Put these events in chronological order"
}
```

### MEMORY_MATCH
```json
{
  "pairs": [
    {
      "id": "string",
      "type": "text",
      "itemA": "The Brady Bunch",
      "itemB": "Here's the story...",
      "category": "TV Theme Songs"
    }
  ],
  "gridSize": { "rows": 4, "cols": 4 }
}
```

### WORD_SEARCH
```json
{
  "grid": [["A", "B", "C"], ...],
  "words": [
    {
      "word": "DISCO",
      "hint": "70s dance style",
      "startRow": 0,
      "startCol": 0,
      "direction": "horizontal"
    }
  ],
  "theme": "1970s Music"
}
```

---

## Generation Rules

### 1. Always Check for Existing Content

Before generating, query the database:

```typescript
const existing = await prisma.dailyChallenge.findUnique({
  where: { slug: dateSlug },
  select: { status: true }
});

if (existing?.status === 'PUBLISHED') {
  console.log(`Skipping ${dateSlug} - already published`);
  return;
}
```

### 2. Slug Format

Daily challenge slugs follow: `YYYY-MM-DD`
- Example: `2026-01-15`, `2026-12-25`

### 3. Games Per Challenge

Each DailyChallenge has exactly **5 games**:
1. Featured TRIVIA (MEDIUM)
2. FILL_BLANK (EASY)
3. SEQUENCE (MEDIUM)
4. WORD_SEARCH (EASY)
5. MEMORY_MATCH (MEDIUM)

### 4. Decade Rotation

Games rotate through decades based on day of year:
```typescript
const DECADES = ['FIFTIES', 'SIXTIES', 'SEVENTIES', 'EIGHTIES', 'NINETIES'];
const dayOfYear = getDayOfYear(date);
const primaryDecade = DECADES[dayOfYear % DECADES.length];
```

### 5. Category Rotation

Trivia categories rotate: music, tv, movies, news, products

---

## Content Guidelines

### Target Audience
Adults aged 45-70 who were teenagers/young adults during 1950s-1990s.

### Tone & Voice
- Warm and nostalgic
- Trigger specific memories
- Use "you" and "your" for personal connection
- Include "Did you know?" facts
- Conversational, not encyclopedic

### Era Context

| Era | Cultural Context |
|-----|------------------|
| 1950s | Early Rock & Roll, I Love Lucy, Elvis, post-war optimism |
| 1960s | Beatles, Vietnam, Moon landing, counterculture |
| 1970s | Disco, M*A*S*H, Watergate, muscle cars |
| 1980s | MTV, Reagan era, hair metal, video games |
| 1990s | Grunge, Friends, internet, end of Cold War |

---

## Workflow Commands

| Command | Description |
|---------|-------------|
| `/generate-today` | Generate challenge for today |
| `/generate-date YYYY-MM-DD` | Generate challenge for specific date |
| `/generate-week` | Generate challenges for next 7 days |
| `/check-status` | Check database for existing challenges |

### Generation Flow

1. **Query** - Check database for existing content
2. **Generate** - Create 5 games using AI
3. **Validate** - Ensure all games have valid content
4. **Insert** - Upsert to database with SCHEDULED status
5. **Log** - Record generation to GenerationLog
6. **Report** - Output summary

---

## Database Connection

### Environment Variables

Required in `.env`:
```
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"
ANTHROPIC_API_KEY="sk-ant-..."
```

### Common Queries

**Check existing challenge:**
```typescript
const existing = await prisma.dailyChallenge.findUnique({
  where: { slug: '2026-01-15' },
  include: { games: true }
});
```

**Get challenges for date range:**
```typescript
const challenges = await prisma.dailyChallenge.findMany({
  where: {
    publishDate: { gte: startDate, lte: endDate },
    status: 'PUBLISHED'
  }
});
```

---

## Local Generation Workflow

**Content generation happens LOCALLY via OpenCode CLI, not in CI/CD.**

### Quick Start

```bash
# 1. Check current status
opencode run "/check-status"

# 2. Generate today's challenge
opencode run "/generate-today"

# 3. Generate specific date
opencode run "/generate-date 2026-01-15"

# 4. Generate next week
opencode run "/generate-week"
```

### PowerShell Script

Use `generate-content.ps1` for full orchestration:

```powershell
# Generate today
.\generate-content.ps1

# Generate specific date
.\generate-content.ps1 -Date "2026-01-15"

# Generate next 7 days
.\generate-content.ps1 -Days 7

# Dry run (no database writes)
.\generate-content.ps1 -DryRun
```
