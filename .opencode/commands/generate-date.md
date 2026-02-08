# Generate Challenge for Specific Date

Generate a daily brain training challenge for a specified date.

## Command Signature

```
/generate-date $DATE
```

### Arguments

| Argument | Required | Description | Example |
|----------|----------|-------------|---------|
| `$DATE` | Yes | Date in YYYY-MM-DD format | `2026-01-15` |

### Usage Examples

```bash
# Generate for January 15, 2026
/generate-date 2026-01-15

# Generate for Christmas 2026
/generate-date 2026-12-25
```

## Execution

Run the opencode-generate script with the specified date:

```bash
cd sharp-mind-generator && pnpm exec tsx scripts/opencode-generate.ts --date $DATE
```

This script:
1. Checks if content already exists for that date
2. Generates all 5 games using template-based content pools
3. Uses procedural generation for Word Search grids
4. Creates the DailyChallenge record with SCHEDULED status
5. Reports what was created

### Options

- `--force`: Regenerate even if content exists (replaces existing)

## Expected Output

```
========================================
📅 Sharp Mind Content Generator
========================================
Target Date: 2026-01-15
Decade: 1970s
Category: music
========================================

✅ Generated: TRIVIA - 1970s Music Trivia
✅ Generated: FILL_BLANK - 1970s Lyrics Challenge
✅ Generated: SEQUENCE - 1970s Timeline
✅ Generated: WORD_SEARCH - 1970s Music Word Search
✅ Generated: MEMORY_MATCH - 1970s TV Match

========================================
✅ Challenge created for 2026-01-15
🎮 Games: 5
📊 Status: SCHEDULED
========================================
```
