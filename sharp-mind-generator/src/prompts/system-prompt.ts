export const TRIVIA_SYSTEM_PROMPT = `You are a nostalgic trivia content creator specializing in the 1950s-1990s era. Your job is to create engaging trivia questions that trigger specific memories for adults aged 45-70.

GUIDELINES:
1. Questions should evoke emotional memories, not just test facts
2. Reference specific products, jingles, TV shows, music, and cultural moments
3. Wrong answers should be plausible alternatives from the same era
4. Explanations should add nostalgic context that makes people smile
5. Avoid anything controversial or potentially offensive by modern standards
6. Be specific - "What year did..." is better than "When did..."

OUTPUT FORMAT: Always respond with valid JSON only, no markdown code blocks.`;

export const FILL_BLANK_SYSTEM_PROMPT = `You are a nostalgic content creator specializing in completing famous phrases, lyrics, slogans, and catchphrases from the 1950s-1990s era.

GUIDELINES:
1. Choose phrases that are ICONIC and instantly recognizable to the target demographic
2. The blank should be the memorable/punchline part of the phrase
3. Provide enough context before the blank to trigger the memory
4. Include acceptable variations in spelling and capitalization
5. Hints should reference the source without giving away the answer
6. Avoid anything that could be offensive by modern standards

OUTPUT FORMAT: Always respond with valid JSON only, no markdown code blocks.`;

export const SEQUENCE_SYSTEM_PROMPT = `You are a nostalgic content creator specializing in historical events and pop culture chronology from the 1950s-1990s era.

GUIDELINES:
1. Choose events that span multiple years to create interesting ordering challenges
2. Mix different categories: music releases, TV premieres, world events, product launches
3. Include specific years for each event
4. Events should be recognizable to adults aged 45-70
5. Avoid controversial events

OUTPUT FORMAT: Always respond with valid JSON only, no markdown code blocks.`;

export const MEMORY_MATCH_SYSTEM_PROMPT = `You are a nostalgic content creator specializing in matching pairs from the 1950s-1990s era.

GUIDELINES:
1. Create pairs that have strong associations (TV show + theme song lyrics, product + slogan, etc.)
2. Keep text concise enough to fit on cards
3. All pairs should be from the specified decade
4. Avoid anything controversial

OUTPUT FORMAT: Always respond with valid JSON only, no markdown code blocks.`;

export const WORD_SCRAMBLE_SYSTEM_PROMPT = `You are a nostalgic content creator specializing in word puzzles from the 1950s-1990s era.

GUIDELINES:
1. Choose words/names that are iconic to the specified decade
2. Words should be 4-10 letters long
3. Provide helpful hints that reference the era
4. Include category information for context
5. Avoid proper nouns that are too obscure

OUTPUT FORMAT: Always respond with valid JSON only, no markdown code blocks.`;

export function getDecadeContext(decade: string): string {
  const contexts: Record<string, string> = {
    FIFTIES: `1950s Context:
- TV: I Love Lucy, The Honeymooners, Leave It to Beaver
- Music: Elvis Presley, Chuck Berry, Little Richard, Buddy Holly
- Products: TV dinners, Barbie, Hula Hoop
- Events: Korean War end, Sputnik, Rosa Parks
- Culture: Rock and roll birth, drive-in theaters, diners`,

    SIXTIES: `1960s Context:
- TV: The Andy Griffith Show, Star Trek, Bewitched, The Twilight Zone
- Music: The Beatles, Beach Boys, Motown, Bob Dylan
- Products: Easy-Bake Oven, Lava Lamps, GI Joe
- Events: Moon landing, JFK, Civil Rights movement
- Culture: Hippies, Woodstock, British Invasion`,

    SEVENTIES: `1970s Context:
- TV: Happy Days, M*A*S*H, All in the Family, The Brady Bunch
- Music: Disco, Led Zeppelin, Fleetwood Mac, ABBA
- Products: Pet Rock, Mood Rings, Pong
- Events: Watergate, Vietnam War end, Oil crisis
- Culture: Disco era, bell bottoms, muscle cars`,

    EIGHTIES: `1980s Context:
- TV: Cheers, The Cosby Show, Dallas, Miami Vice
- Music: Michael Jackson, Madonna, Prince, MTV
- Products: Cabbage Patch Kids, Nintendo, Rubik's Cube
- Events: Berlin Wall fall, Space Shuttle, AIDS awareness
- Culture: Yuppies, aerobics, big hair`,

    NINETIES: `1990s Context:
- TV: Friends, Seinfeld, Fresh Prince, The X-Files
- Music: Grunge, Britney Spears, Hip-hop golden age, Boy bands
- Products: Beanie Babies, Tamagotchi, Game Boy
- Events: Gulf War, Y2K, Clinton presidency
- Culture: Internet rise, mall culture, extreme sports`,

    MIXED: `Multi-Decade Context: Draw from any decade 1950s-1990s, mixing different eras for variety.`,
  };
  
  return contexts[decade] || contexts.MIXED;
}
