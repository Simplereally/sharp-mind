# Generate Today's Challenge

Generate a daily brain training challenge for today's date.

## Command Signature

```
/generate-today
```

No arguments required - uses the current system date.

## Execution

Run the opencode-generate script for today:

```bash
cd sharp-mind-generator && pnpm exec tsx scripts/opencode-generate.ts
```

This script:
1. Gets today's date in local timezone
2. Checks if content already exists for today
3. Generates all 5 games using template-based content pools
4. Uses procedural generation for Word Search grids
5. Creates the DailyChallenge record with SCHEDULED status
6. Reports what was created

### Options

- `--force`: Regenerate even if content exists (replaces existing)

## Expected Output

```
========================================
📅 Sharp Mind Content Generator
========================================
Target Date: 2026-02-08
Decade: 1980s
Category: tv
========================================

✅ Generated: TRIVIA - 1980s TV Trivia
✅ Generated: FILL_BLANK - 1980s Quotes Challenge
✅ Generated: SEQUENCE - 1980s Timeline
✅ Generated: WORD_SEARCH - 1980s TV Word Search
✅ Generated: MEMORY_MATCH - 1980s TV Match

========================================
✅ Challenge created for 2026-02-08
🎮 Games: 5
📊 Status: SCHEDULED
========================================
```
