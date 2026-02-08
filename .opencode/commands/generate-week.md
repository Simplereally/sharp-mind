# Generate Challenges for Next Week

Generate daily brain training challenges for the next 7 days.

## Command Signature

```
/generate-week
```

No arguments required.

## Execution

Run the opencode-generate script for each of the next 7 days:

```bash
cd sharp-mind-generator

# Generate for each of the next 7 days
for i in 1 2 3 4 5 6 7; do
  DATE=$(node -e "const d=new Date();d.setDate(d.getDate()+$i);console.log(d.toISOString().split('T')[0])")
  echo "Generating for $DATE..."
  pnpm exec tsx scripts/opencode-generate.ts --date $DATE
  echo ""
done
```

Alternatively, use the npm script with DAYS_AHEAD:

```bash
cd sharp-mind-generator
DAYS_AHEAD=7 pnpm run generate:daily
```

## What Gets Generated

For each day:
1. Checks if content already exists (skips if so)
2. Selects decade and category based on day-of-year rotation
3. Generates all 5 games using template-based content pools
4. Creates the DailyChallenge record with SCHEDULED status

## Expected Output

```
Generating for 2026-02-09...
Success! Created challenge: Monday's Mind Workout

Generating for 2026-02-10...
Success! Created challenge: Tuesday's Mind Workout

Generating for 2026-02-11...
Success! Created challenge: Wednesday's Mind Workout

... (continues for 7 days)

========================================
📊 Week Generation Complete
========================================
```
