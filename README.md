# Sharp Mind - Daily Brain Training Platform

A production-grade daily brain training and nostalgic trivia platform targeting adults aged 45-70.

## Project Structure

```
sharp-mind/
├── sharp-mind-app/         # Next.js 16 web application
│   ├── app/                # App Router pages
│   ├── components/         # React components
│   ├── lib/                # Utilities and database
│   ├── stores/             # Zustand state management
│   └── prisma/             # Database schema
│
├── sharp-mind-generator/   # Content generation system
│   ├── src/
│   │   ├── generators/     # Game content generators
│   │   ├── algorithms/     # Procedural generation
│   │   ├── prompts/        # Claude API prompts
│   │   └── validators/     # Zod schemas
│   └── scripts/            # Automation scripts
│
└── .github/workflows/      # GitHub Actions
```

## Tech Stack

### Web Application
- **Framework:** Next.js 16.1+ (App Router)
- **Runtime:** React 19
- **Language:** TypeScript 5.7+
- **Styling:** Tailwind CSS 4.0
- **UI:** ShadCN/UI (new-york)
- **Database:** PostgreSQL 16+ (Neon Serverless)
- **ORM:** Prisma 6.x
- **State:** Zustand 5.x

### Content Generation
- **AI:** Claude API (Anthropic)
- **Validation:** Zod
- **Email:** Resend

## Getting Started

### Prerequisites
- Node.js 22+
- PostgreSQL database (or Neon account)
- Anthropic API key (for content generation)
- Resend API key (for emails)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   cd sharp-mind-app && npm install
   cd ../sharp-mind-generator && npm install
   ```

3. Set up environment variables:
   ```bash
   # In sharp-mind-app
   cp .env.example .env

   # In sharp-mind-generator
   cp .env.example .env
   ```

4. Set up the database:
   ```bash
   cd sharp-mind-app
   npx prisma generate
   npx prisma db push
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

## Game Types

1. **Trivia** - Multiple choice nostalgia questions
2. **Fill in the Blank** - Complete lyrics, slogans, quotes
3. **Word Scramble** - Unscramble decade-themed words
4. **Memory Match** - Match pairs (shows + theme songs, etc.)
5. **Sequence** - Put events in chronological order
6. **Word Search** - Find words in themed grids

## Content Generation

Generate daily challenges:
```bash
cd sharp-mind-generator
npm run generate:daily
```

Publish today's challenge:
```bash
npm run publish:today
```

## Deployment

The app is designed for Vercel deployment. Set up the following secrets in GitHub:
- `DATABASE_URL`
- `ANTHROPIC_API_KEY`
- `RESEND_API_KEY`
- `APP_URL`
- `REVALIDATE_SECRET`

## License

Proprietary - All rights reserved.
