# Check Database Status

Check the current state of generated challenges in the database.

## Command Signature

```
/check-status
```

## Workflow

### Step 1: Query Challenge Counts

```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const counts = await prisma.dailyChallenge.groupBy({
  by: ['status'],
  _count: { status: true }
});

console.log('📊 Challenge Status:');
counts.forEach(c => {
  console.log(`   ${c.status}: ${c._count.status}`);
});
```

### Step 2: Check Upcoming Days

```javascript
const today = new Date();
const nextWeek = new Date(today);
nextWeek.setDate(nextWeek.getDate() + 7);

const upcoming = await prisma.dailyChallenge.findMany({
  where: {
    publishDate: { gte: today, lte: nextWeek }
  },
  select: { slug: true, status: true },
  orderBy: { publishDate: 'asc' }
});

console.log('\n📅 Next 7 Days:');
upcoming.forEach(c => {
  const icon = c.status === 'PUBLISHED' ? '✅' : c.status === 'SCHEDULED' ? '📆' : '❌';
  console.log(`   ${icon} ${c.slug} (${c.status})`);
});
```

### Step 3: Check for Gaps

```javascript
// Find any missing dates in the next week
const existingSlugs = new Set(upcoming.map(c => c.slug));

for (let i = 0; i < 7; i++) {
  const date = new Date(today);
  date.setDate(date.getDate() + i);
  const slug = date.toISOString().split('T')[0];
  
  if (!existingSlugs.has(slug)) {
    console.log(`   ⚠️ MISSING: ${slug}`);
  }
}
```

## Expected Output

```
📊 Challenge Status:
   PUBLISHED: 45
   SCHEDULED: 7
   DRAFT: 2

📅 Next 7 Days:
   ✅ 2026-01-15 (PUBLISHED)
   📆 2026-01-16 (SCHEDULED)
   📆 2026-01-17 (SCHEDULED)
   ⚠️ MISSING: 2026-01-18
   ...
```
