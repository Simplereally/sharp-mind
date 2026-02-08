/**
 * OpenCode Generation Script
 * 
 * Generates Sharp Mind daily challenges using template-based content
 * WITHOUT requiring ANTHROPIC_API_KEY. Uses:
 * - Procedural algorithms for Word Search and Word Scramble
 * - Rotating template pools for Trivia, Fill-Blank, Sequence, Memory-Match
 * 
 * Usage:
 *   pnpm exec tsx scripts/opencode-generate.ts --date 2026-02-15
 *   pnpm exec tsx scripts/opencode-generate.ts --date 2026-02-15 --force
 */

import { prisma } from '../src/db/client';
import { buildWordSearchGrid } from '../src/algorithms/word-search-builder';
import { scrambleWord } from '../src/algorithms/scrambler';

// ============================================================================
// TYPES
// ============================================================================

type DecadeFocus = 'FIFTIES' | 'SIXTIES' | 'SEVENTIES' | 'EIGHTIES' | 'NINETIES' | 'MIXED';
type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';
type GameType = 'TRIVIA' | 'FILL_BLANK' | 'SEQUENCE' | 'WORD_SEARCH' | 'MEMORY_MATCH';

interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

interface FillBlankPhrase {
  id: string;
  before: string;
  blank: string;
  after: string;
  hint: string;
  acceptableAnswers: string[];
  points: number;
}

interface SequenceItem {
  id: string;
  text: string;
  year: number;
}

interface MemoryPair {
  id: string;
  type: 'text';
  itemA: string;
  itemB: string;
  category: string;
}

interface WordSearchWord {
  word: string;
  hint: string;
  startRow: number;
  startCol: number;
  direction: 'horizontal' | 'vertical' | 'diagonal';
}

// ============================================================================
// CONSTANTS
// ============================================================================

const DECADES: DecadeFocus[] = ['FIFTIES', 'SIXTIES', 'SEVENTIES', 'EIGHTIES', 'NINETIES'];
const TRIVIA_CATEGORIES = ['music', 'tv', 'movies', 'news', 'products'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function formatDecade(decade: string): string {
  const map: Record<string, string> = {
    FIFTIES: '1950s',
    SIXTIES: '1960s',
    SEVENTIES: '1970s',
    EIGHTIES: '1980s',
    NINETIES: '1990s',
    MIXED: 'Multi-Decade',
  };
  return map[decade] || decade;
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function parseArgs(): { date: string; force: boolean } {
  const args = process.argv.slice(2);
  let date = '';
  let force = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--date' && args[i + 1]) {
      date = args[i + 1];
      i++;
    } else if (args[i] === '--force') {
      force = true;
    }
  }

  if (!date) {
    // Default to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    date = tomorrow.toISOString().split('T')[0];
  }

  return { date, force };
}

// ============================================================================
// TRIVIA TEMPLATE POOLS
// ============================================================================

const TRIVIA_POOLS: Record<string, Record<string, TriviaQuestion[]>> = {
  FIFTIES: {
    music: [
      { id: 'q-1', question: 'Who was known as "The King of Rock and Roll"?', options: ['Chuck Berry', 'Elvis Presley', 'Little Richard', 'Buddy Holly'], correctIndex: 1, explanation: 'Elvis Presley became a cultural icon in the 1950s, revolutionizing American music with hits like "Heartbreak Hotel" and "Hound Dog."', points: 10 },
      { id: 'q-2', question: 'What 1957 song by Elvis Presley spent 7 weeks at #1?', options: ['Jailhouse Rock', 'Hound Dog', 'All Shook Up', 'Love Me Tender'], correctIndex: 2, explanation: '"All Shook Up" topped the charts for 7 weeks in 1957 and became one of Elvis\'s signature songs.', points: 10 },
      { id: 'q-3', question: 'Which 1950s doo-wop group had a hit with "Earth Angel"?', options: ['The Platters', 'The Penguins', 'The Drifters', 'The Coasters'], correctIndex: 1, explanation: 'The Penguins released "Earth Angel" in 1954, and it became one of the most iconic doo-wop songs ever recorded.', points: 10 },
      { id: 'q-4', question: 'What instrument did Chuck Berry famously play?', options: ['Piano', 'Drums', 'Guitar', 'Saxophone'], correctIndex: 2, explanation: 'Chuck Berry\'s guitar playing and showmanship, including his famous duck walk, influenced generations of rock musicians.', points: 10 },
      { id: 'q-5', question: 'Which song starts with "A-wop-bom-a-loo-mop-a-lomp-bom-bom"?', options: ['Tutti Frutti', 'Good Golly Miss Molly', 'Lucille', 'Long Tall Sally'], correctIndex: 0, explanation: 'Little Richard\'s "Tutti Frutti" (1955) featured one of rock\'s most recognizable opening lines.', points: 10 },
    ],
    tv: [
      { id: 'q-1', question: 'What was the name of Lucy\'s husband in "I Love Lucy"?', options: ['Fred', 'Ricky', 'Ethel', 'Desi'], correctIndex: 1, explanation: 'Ricky Ricardo, played by Desi Arnaz (who was also Lucille Ball\'s real husband), was the Cuban bandleader husband.', points: 10 },
      { id: 'q-2', question: 'Which Western series began in 1955 and ran for 20 years?', options: ['Bonanza', 'Gunsmoke', 'Rawhide', 'Wagon Train'], correctIndex: 1, explanation: 'Gunsmoke premiered in 1955 and became the longest-running prime-time live-action series in TV history.', points: 10 },
      { id: 'q-3', question: 'What show featured the catchphrase "To the moon, Alice!"?', options: ['I Love Lucy', 'The Honeymooners', 'Leave It to Beaver', 'Father Knows Best'], correctIndex: 1, explanation: 'Ralph Kramden\'s famous (if empty) threat to his wife Alice became one of TV\'s most quoted lines.', points: 10 },
      { id: 'q-4', question: 'Who hosted "The Ed Sullivan Show"?', options: ['Johnny Carson', 'Ed Sullivan', 'Milton Berle', 'Steve Allen'], correctIndex: 1, explanation: 'Ed Sullivan hosted the variety show from 1948-1971, introducing Americans to Elvis, The Beatles, and countless others.', points: 10 },
      { id: 'q-5', question: 'What 1950s show featured the Cleaver family?', options: ['Father Knows Best', 'The Donna Reed Show', 'Leave It to Beaver', 'Ozzie and Harriet'], correctIndex: 2, explanation: 'Leave It to Beaver (1957-1963) became the quintessential portrayal of suburban American family life.', points: 10 },
    ],
    movies: [
      { id: 'q-1', question: 'Which 1955 film starred James Dean as a troubled teenager?', options: ['East of Eden', 'Rebel Without a Cause', 'Giant', 'The Wild One'], correctIndex: 1, explanation: 'Rebel Without a Cause defined teen angst for a generation. Tragically, James Dean died just weeks before its release.', points: 10 },
      { id: 'q-2', question: 'What actress starred alongside Humphrey Bogart in "Sabrina" (1954)?', options: ['Grace Kelly', 'Audrey Hepburn', 'Marilyn Monroe', 'Elizabeth Taylor'], correctIndex: 1, explanation: 'Audrey Hepburn\'s elegant performance helped cement her status as a fashion icon.', points: 10 },
      { id: 'q-3', question: 'Which 1959 comedy featured Marilyn Monroe with Tony Curtis and Jack Lemmon?', options: ['Gentlemen Prefer Blondes', 'Some Like It Hot', 'The Seven Year Itch', 'Bus Stop'], correctIndex: 1, explanation: 'Some Like It Hot is often ranked as one of the greatest comedies ever made by the AFI.', points: 10 },
      { id: 'q-4', question: 'What epic 1956 film told the story of Moses?', options: ['Ben-Hur', 'The Ten Commandments', 'The Robe', 'Samson and Delilah'], correctIndex: 1, explanation: 'The Ten Commandments featured groundbreaking special effects for the parting of the Red Sea.', points: 10 },
      { id: 'q-5', question: 'Which Alfred Hitchcock film from 1958 is considered one of the greatest films ever made?', options: ['Rear Window', 'Vertigo', 'North by Northwest', 'Psycho'], correctIndex: 1, explanation: 'Vertigo topped Sight & Sound\'s greatest films poll in 2012, surpassing Citizen Kane.', points: 10 },
    ],
    news: [
      { id: 'q-1', question: 'What year did the Korean War end?', options: ['1951', '1952', '1953', '1954'], correctIndex: 2, explanation: 'The Korean War armistice was signed on July 27, 1953, though technically the war never officially ended.', points: 10 },
      { id: 'q-2', question: 'What was launched into space in 1957, starting the Space Race?', options: ['Explorer 1', 'Sputnik', 'Vanguard', 'Luna 1'], correctIndex: 1, explanation: 'Sputnik 1, launched by the Soviet Union on October 4, 1957, was the first artificial satellite.', points: 10 },
      { id: 'q-3', question: 'Which state became the 50th US state in 1959?', options: ['Alaska', 'Hawaii', 'Puerto Rico', 'Guam'], correctIndex: 1, explanation: 'Hawaii became the 50th state on August 21, 1959, a few months after Alaska became the 49th.', points: 10 },
      { id: 'q-4', question: 'What Supreme Court case in 1954 ruled segregation in schools unconstitutional?', options: ['Plessy v. Ferguson', 'Brown v. Board of Education', 'Dred Scott', 'Miranda v. Arizona'], correctIndex: 1, explanation: 'Brown v. Board of Education unanimously overturned "separate but equal" and began school desegregation.', points: 10 },
      { id: 'q-5', question: 'Who led the Montgomery Bus Boycott starting in 1955?', options: ['Malcolm X', 'Martin Luther King Jr.', 'Rosa Parks', 'Thurgood Marshall'], correctIndex: 1, explanation: 'Dr. King emerged as a civil rights leader during the 381-day boycott that followed Rosa Parks\' arrest.', points: 10 },
    ],
    products: [
      { id: 'q-1', question: 'What toy became a massive fad in 1958?', options: ['Slinky', 'Hula Hoop', 'Mr. Potato Head', 'Silly Putty'], correctIndex: 1, explanation: 'Wham-O sold 25 million Hula Hoops in the first four months of 1958, creating one of the biggest fads ever.', points: 10 },
      { id: 'q-2', question: 'What new restaurant concept did Ray Kroc franchise in 1955?', options: ['Burger King', 'McDonald\'s', 'Wendy\'s', 'White Castle'], correctIndex: 1, explanation: 'Ray Kroc opened his first McDonald\'s franchise in Des Plaines, Illinois in 1955 and later bought the company.', points: 10 },
      { id: 'q-3', question: 'What type of TV became popular in homes during the 1950s?', options: ['Color TV', 'Black and White TV', 'Plasma TV', 'Portable TV'], correctIndex: 1, explanation: 'Black and white TVs became household fixtures in the 50s, with ownership rising from 9% to 90% of homes.', points: 10 },
      { id: 'q-4', question: 'Which credit card was introduced in 1958?', options: ['Visa', 'American Express', 'Mastercard', 'Discover'], correctIndex: 1, explanation: 'American Express launched their credit card in 1958, initially as a charge card requiring full monthly payment.', points: 10 },
      { id: 'q-5', question: 'What frozen dinner brand launched "TV Dinners" in 1954?', options: ['Stouffer\'s', 'Swanson', 'Banquet', 'Lean Cuisine'], correctIndex: 1, explanation: 'Swanson\'s TV Dinners came in aluminum trays designed to look like TV screens, perfect for eating while watching.', points: 10 },
    ],
  },
  SIXTIES: {
    music: [
      { id: 'q-1', question: 'Which band led the "British Invasion" starting in 1964?', options: ['The Rolling Stones', 'The Beatles', 'The Who', 'The Kinks'], correctIndex: 1, explanation: 'The Beatles appeared on Ed Sullivan in February 1964, watched by 73 million Americans, launching the British Invasion.', points: 10 },
      { id: 'q-2', question: 'What music festival in 1969 attracted over 400,000 people?', options: ['Monterey Pop', 'Woodstock', 'Isle of Wight', 'Altamont'], correctIndex: 1, explanation: 'Woodstock\'s "3 Days of Peace & Music" became a defining moment of the counterculture movement.', points: 10 },
      { id: 'q-3', question: 'Which Motown group sang "Stop! In the Name of Love"?', options: ['The Temptations', 'The Supremes', 'The Four Tops', 'Martha and the Vandellas'], correctIndex: 1, explanation: 'The Supremes, led by Diana Ross, had five consecutive #1 hits in 1964-65.', points: 10 },
      { id: 'q-4', question: 'Who performed the national anthem at Woodstock?', options: ['Janis Joplin', 'Jimi Hendrix', 'Joan Baez', 'Richie Havens'], correctIndex: 1, explanation: 'Jimi Hendrix\'s electric guitar rendition of "The Star-Spangled Banner" became an iconic moment.', points: 10 },
      { id: 'q-5', question: 'What song begins "Hello darkness, my old friend"?', options: ['Mrs. Robinson', 'The Sound of Silence', 'Bridge Over Troubled Water', 'Scarborough Fair'], correctIndex: 1, explanation: 'Simon & Garfunkel\'s "The Sound of Silence" reached #1 in January 1966.', points: 10 },
    ],
    tv: [
      { id: 'q-1', question: 'What science fiction series premiered in 1966 with Captain Kirk?', options: ['Lost in Space', 'Star Trek', 'The Twilight Zone', 'The Outer Limits'], correctIndex: 1, explanation: 'Star Trek premiered on NBC in 1966 and became a cultural phenomenon despite initial cancellation.', points: 10 },
      { id: 'q-2', question: 'Which show featured a family of monsters living in a normal neighborhood?', options: ['The Addams Family', 'The Munsters', 'Dark Shadows', 'Bewitched'], correctIndex: 1, explanation: 'The Munsters premiered in 1964, featuring Herman, Lily, Grandpa, Eddie, and Marilyn.', points: 10 },
      { id: 'q-3', question: 'What spy series featured Napoleon Solo and Illya Kuryakin?', options: ['Mission: Impossible', 'The Man from U.N.C.L.E.', 'I Spy', 'Get Smart'], correctIndex: 1, explanation: 'The Man from U.N.C.L.E. capitalized on James Bond mania and ran from 1964-1968.', points: 10 },
      { id: 'q-4', question: 'Which sitcom featured a genie and her master?', options: ['Bewitched', 'I Dream of Jeannie', 'My Favorite Martian', 'Green Acres'], correctIndex: 1, explanation: 'I Dream of Jeannie starred Barbara Eden as a 2,000-year-old genie found by an astronaut.', points: 10 },
      { id: 'q-5', question: 'What variety show host famously introduced The Beatles to America?', options: ['Johnny Carson', 'Ed Sullivan', 'Dick Clark', 'Merv Griffin'], correctIndex: 1, explanation: 'Ed Sullivan\'s introduction of The Beatles on February 9, 1964, is considered a pivotal moment in TV history.', points: 10 },
    ],
    movies: [
      { id: 'q-1', question: 'What 1967 film starred Dustin Hoffman as a recent college graduate?', options: ['Bonnie and Clyde', 'The Graduate', 'Cool Hand Luke', 'In the Heat of the Night'], correctIndex: 1, explanation: 'The Graduate launched Dustin Hoffman\'s career and featured the iconic Simon & Garfunkel soundtrack.', points: 10 },
      { id: 'q-2', question: 'Which 1968 film featured a mysterious monolith?', options: ['Planet of the Apes', '2001: A Space Odyssey', 'Fantastic Voyage', 'Barbarella'], correctIndex: 1, explanation: 'Stanley Kubrick\'s 2001: A Space Odyssey revolutionized science fiction cinema with its visual effects.', points: 10 },
      { id: 'q-3', question: 'What 1965 musical film starred Julie Andrews as a governess?', options: ['Mary Poppins', 'The Sound of Music', 'My Fair Lady', 'Oliver!'], correctIndex: 1, explanation: 'The Sound of Music became the highest-grossing film of 1965 and won five Academy Awards.', points: 10 },
      { id: 'q-4', question: 'Which James Bond film was released first?', options: ['Goldfinger', 'Dr. No', 'From Russia with Love', 'Thunderball'], correctIndex: 1, explanation: 'Dr. No (1962) introduced Sean Connery as James Bond and launched one of cinema\'s longest-running franchises.', points: 10 },
      { id: 'q-5', question: 'What 1969 film featured Butch and Sundance?', options: ['The Wild Bunch', 'Butch Cassidy and the Sundance Kid', 'True Grit', 'Easy Rider'], correctIndex: 1, explanation: 'Butch Cassidy and the Sundance Kid starred Paul Newman and Robert Redford, becoming a landmark Western.', points: 10 },
    ],
    news: [
      { id: 'q-1', question: 'Who was the first human to walk on the moon?', options: ['Buzz Aldrin', 'Neil Armstrong', 'Michael Collins', 'John Glenn'], correctIndex: 1, explanation: 'Neil Armstrong took "one small step for man" on July 20, 1969, watched by 600 million people worldwide.', points: 10 },
      { id: 'q-2', question: 'In what city was President JFK assassinated in 1963?', options: ['Washington D.C.', 'Boston', 'Dallas', 'Los Angeles'], correctIndex: 2, explanation: 'JFK was shot in Dealey Plaza, Dallas, on November 22, 1963, a moment that shocked the nation.', points: 10 },
      { id: 'q-3', question: 'What leader delivered the "I Have a Dream" speech in 1963?', options: ['Malcolm X', 'Martin Luther King Jr.', 'John Lewis', 'Jesse Jackson'], correctIndex: 1, explanation: 'Dr. King delivered this iconic speech during the March on Washington to 250,000 people.', points: 10 },
      { id: 'q-4', question: 'The Cuban Missile Crisis occurred in what year?', options: ['1960', '1961', '1962', '1963'], correctIndex: 2, explanation: 'The 13-day standoff in October 1962 brought the world to the brink of nuclear war.', points: 10 },
      { id: 'q-5', question: 'What major civil rights law was signed in 1964?', options: ['Voting Rights Act', 'Civil Rights Act', 'Fair Housing Act', 'Equal Pay Act'], correctIndex: 1, explanation: 'The Civil Rights Act of 1964 outlawed discrimination based on race, color, religion, sex, or national origin.', points: 10 },
    ],
    products: [
      { id: 'q-1', question: 'What toy introduced in 1959 became hugely popular in the 60s?', options: ['G.I. Joe', 'Barbie', 'Hot Wheels', 'Etch A Sketch'], correctIndex: 1, explanation: 'Barbie was introduced by Mattel in 1959 and became a cultural phenomenon throughout the 1960s.', points: 10 },
      { id: 'q-2', question: 'What new kind of TV dinner packaging was introduced in the 60s?', options: ['Plastic trays', 'Cardboard boxes', 'Glass containers', 'Styrofoam'], correctIndex: 0, explanation: 'Swanson introduced plastic trays in 1962, replacing the original aluminum trays.', points: 10 },
      { id: 'q-3', question: 'Which soft drink introduced Tab in 1963?', options: ['Pepsi', 'Coca-Cola', 'RC Cola', '7-Up'], correctIndex: 1, explanation: 'Tab was Coca-Cola\'s first diet soft drink, marketed primarily to women.', points: 10 },
      { id: 'q-4', question: 'What Ford car became an instant classic when introduced in 1964?', options: ['Thunderbird', 'Mustang', 'Falcon', 'Galaxie'], correctIndex: 1, explanation: 'The Ford Mustang debuted at the 1964 World\'s Fair and sold over 400,000 units in its first year.', points: 10 },
      { id: 'q-5', question: 'What children\'s toy line was introduced by Hasbro in 1964?', options: ['Transformers', 'G.I. Joe', 'My Little Pony', 'Play-Doh'], correctIndex: 1, explanation: 'G.I. Joe was introduced as an "action figure" to appeal to boys who wouldn\'t play with "dolls."', points: 10 },
    ],
  },
  SEVENTIES: {
    music: [
      { id: 'q-1', question: 'What disco group had hits with "Stayin\' Alive" and "How Deep Is Your Love"?', options: ['ABBA', 'Bee Gees', 'Donna Summer', 'KC and the Sunshine Band'], correctIndex: 1, explanation: 'The Bee Gees dominated the Saturday Night Fever soundtrack and the disco era.', points: 10 },
      { id: 'q-2', question: 'What 1977 album by Fleetwood Mac became one of the best-selling of all time?', options: ['Tusk', 'Rumours', 'Mirage', 'Tango in the Night'], correctIndex: 1, explanation: 'Rumours spent 31 weeks at #1 and has sold over 40 million copies worldwide.', points: 10 },
      { id: 'q-3', question: 'Who was known as the "Queen of Disco"?', options: ['Gloria Gaynor', 'Donna Summer', 'Diana Ross', 'Cher'], correctIndex: 1, explanation: 'Donna Summer\'s hits like "Hot Stuff" and "Bad Girls" defined the disco era.', points: 10 },
      { id: 'q-4', question: 'What iconic rock song features the lyrics "Is this the real life? Is this just fantasy?"', options: ['Stairway to Heaven', 'Bohemian Rhapsody', 'Hotel California', 'Free Bird'], correctIndex: 1, explanation: 'Queen\'s "Bohemian Rhapsody" (1975) broke all conventions with its operatic middle section.', points: 10 },
      { id: 'q-5', question: 'Which band released "Hotel California" in 1977?', options: ['Fleetwood Mac', 'The Eagles', 'Chicago', 'Boston'], correctIndex: 1, explanation: 'The Eagles\' "Hotel California" won Record of the Year at the 1978 Grammy Awards.', points: 10 },
    ],
    tv: [
      { id: 'q-1', question: 'What sitcom set in the 1950s featured the character "The Fonz"?', options: ['Laverne & Shirley', 'Happy Days', 'Mork & Mindy', 'Joanie Loves Chachi'], correctIndex: 1, explanation: 'Happy Days ran from 1974-1984, with Henry Winkler\'s Fonzie becoming a cultural icon.', points: 10 },
      { id: 'q-2', question: 'Which show featured Archie Bunker?', options: ['The Jeffersons', 'All in the Family', 'Good Times', 'Sanford and Son'], correctIndex: 1, explanation: 'All in the Family tackled controversial topics and was the #1 show for five consecutive years.', points: 10 },
      { id: 'q-3', question: 'What 1972 show followed the 4077th Mobile Army Surgical Hospital?', options: ['China Beach', 'M*A*S*H', 'Tour of Duty', 'Combat!'], correctIndex: 1, explanation: 'M*A*S*H ran for 11 years, and its finale remains one of the most-watched broadcasts in history.', points: 10 },
      { id: 'q-4', question: 'Which show featured Charlie\'s three female private investigators?', options: ['Police Woman', 'Charlie\'s Angels', 'Get Christie Love!', 'The Bionic Woman'], correctIndex: 1, explanation: 'Charlie\'s Angels (1976-1981) starred Farrah Fawcett, Kate Jackson, and Jaclyn Smith.', points: 10 },
      { id: 'q-5', question: 'What groundbreaking miniseries about slavery aired in 1977?', options: ['Roots', 'Shogun', 'The Thorn Birds', 'Rich Man, Poor Man'], correctIndex: 0, explanation: 'Roots captivated 130 million viewers and sparked national conversation about slavery\'s legacy.', points: 10 },
    ],
    movies: [
      { id: 'q-1', question: 'What 1975 film about a great white shark became the first summer blockbuster?', options: ['The Deep', 'Jaws', 'Orca', 'The Poseidon Adventure'], correctIndex: 1, explanation: 'Jaws invented the summer blockbuster and made people afraid to go in the water.', points: 10 },
      { id: 'q-2', question: 'What 1977 science fiction film began with "A long time ago in a galaxy far, far away"?', options: ['Close Encounters', 'Star Wars', 'Alien', 'Star Trek'], correctIndex: 1, explanation: 'Star Wars became a cultural phenomenon and changed blockbuster filmmaking forever.', points: 10 },
      { id: 'q-3', question: 'What 1972 film featured Marlon Brando as Don Corleone?', options: ['The French Connection', 'The Godfather', 'Chinatown', 'Serpico'], correctIndex: 1, explanation: 'The Godfather is considered one of the greatest films ever made and won Best Picture.', points: 10 },
      { id: 'q-4', question: 'Which 1976 film starred Sylvester Stallone as a boxer?', options: ['Raging Bull', 'Rocky', 'The Champ', 'Fat City'], correctIndex: 1, explanation: 'Rocky was made for just $1 million and won Best Picture, launching a franchise.', points: 10 },
      { id: 'q-5', question: 'What 1977 disco film starred John Travolta?', options: ['Grease', 'Saturday Night Fever', 'Urban Cowboy', 'Staying Alive'], correctIndex: 1, explanation: 'Saturday Night Fever\'s soundtrack became one of the best-selling albums of all time.', points: 10 },
    ],
    news: [
      { id: 'q-1', question: 'What scandal forced President Nixon to resign in 1974?', options: ['Iran-Contra', 'Watergate', 'Teapot Dome', 'Whitewater'], correctIndex: 1, explanation: 'The Watergate break-in and cover-up led to Nixon becoming the only president to resign.', points: 10 },
      { id: 'q-2', question: 'What year did the Vietnam War officially end?', options: ['1973', '1974', '1975', '1976'], correctIndex: 2, explanation: 'Saigon fell on April 30, 1975, marking the end of the Vietnam War.', points: 10 },
      { id: 'q-3', question: 'What energy crisis affected the US in 1973?', options: ['Coal shortage', 'Oil embargo', 'Natural gas shortage', 'Electric blackouts'], correctIndex: 1, explanation: 'OPEC\'s oil embargo caused gas shortages, long lines, and economic turmoil.', points: 10 },
      { id: 'q-4', question: 'What hostage crisis began in Iran in 1979?', options: ['Beirut hostages', 'Tehran embassy', 'Kuwait crisis', 'Libya hostages'], correctIndex: 1, explanation: '52 Americans were held hostage at the US Embassy in Tehran for 444 days.', points: 10 },
      { id: 'q-5', question: 'What nuclear accident occurred in Pennsylvania in 1979?', options: ['Chernobyl', 'Three Mile Island', 'Fukushima', 'Hanford'], correctIndex: 1, explanation: 'Three Mile Island was the most significant accident in US nuclear power history.', points: 10 },
    ],
    products: [
      { id: 'q-1', question: 'What handheld electronic game with colored buttons became a sensation in 1978?', options: ['Merlin', 'Simon', 'Speak & Spell', 'Microvision'], correctIndex: 1, explanation: 'Simon challenged players to repeat increasingly complex color patterns.', points: 10 },
      { id: 'q-2', question: 'What video game console did Atari release in 1977?', options: ['Atari 5200', 'Atari 2600', 'Atari 7800', 'Atari Jaguar'], correctIndex: 1, explanation: 'The Atari 2600 (originally VCS) popularized home video gaming and sold 30 million units.', points: 10 },
      { id: 'q-3', question: 'What Sony portable music player was introduced in 1979?', options: ['Discman', 'Walkman', 'Minidisc', 'iPod'], correctIndex: 1, explanation: 'The Sony Walkman revolutionized portable music and sold over 400 million units.', points: 10 },
      { id: 'q-4', question: 'What mood-responsive jewelry became a 1970s fad?', options: ['Friendship bracelets', 'Mood rings', 'Pet rocks', 'Lava lamps'], correctIndex: 1, explanation: 'Mood rings used thermochromic liquid crystals to change color with body temperature.', points: 10 },
      { id: 'q-5', question: 'What iconic toy oven used a light bulb to bake treats?', options: ['Snoopy Sno-Cone', 'Easy-Bake Oven', 'Creepy Crawlers', 'Lite-Brite'], correctIndex: 1, explanation: 'The Easy-Bake Oven let kids bake real mini cakes and cookies.', points: 10 },
    ],
  },
  EIGHTIES: {
    music: [
      { id: 'q-1', question: 'Which Michael Jackson album became the best-selling album of all time in 1982?', options: ['Off the Wall', 'Thriller', 'Bad', 'Dangerous'], correctIndex: 1, explanation: 'Thriller sold over 70 million copies worldwide and spawned seven Top 10 singles.', points: 10 },
      { id: 'q-2', question: 'Which band performed the first music video played on MTV?', options: ['Duran Duran', 'The Buggles', 'Blondie', 'A Flock of Seagulls'], correctIndex: 1, explanation: 'The Buggles\' "Video Killed the Radio Star" launched MTV on August 1, 1981.', points: 10 },
      { id: 'q-3', question: 'What 1985 charity single brought together 45 American artists?', options: ['Do They Know It\'s Christmas?', 'We Are the World', 'That\'s What Friends Are For', 'Hands Across America'], correctIndex: 1, explanation: '"We Are the World" raised over $63 million for African famine relief.', points: 10 },
      { id: 'q-4', question: 'Who had hits with "Like a Virgin" and "Material Girl"?', options: ['Cyndi Lauper', 'Whitney Houston', 'Madonna', 'Janet Jackson'], correctIndex: 2, explanation: 'Madonna dominated the mid-80s and became known as the "Queen of Pop."', points: 10 },
      { id: 'q-5', question: 'What 1983 Police song spent 8 weeks at #1?', options: ['Roxanne', 'Message in a Bottle', 'Every Breath You Take', 'Don\'t Stand So Close'], correctIndex: 2, explanation: '"Every Breath You Take" became the biggest song of 1983.', points: 10 },
    ],
    tv: [
      { id: 'q-1', question: 'What primetime soap featured the Ewing family?', options: ['Dynasty', 'Dallas', 'Falcon Crest', 'Knots Landing'], correctIndex: 1, explanation: '"Who shot J.R.?" became a national phenomenon in 1980, watched by 83 million viewers.', points: 10 },
      { id: 'q-2', question: 'Which Miami Vice stars were Crockett and Tubbs?', options: ['Action heroes', 'Lawyers', 'Detectives', 'Doctors'], correctIndex: 2, explanation: 'Miami Vice defined 80s style with its pastel suits and New Wave soundtrack.', points: 10 },
      { id: 'q-3', question: 'What show featured a talking car named KITT?', options: ['Airwolf', 'Knight Rider', 'Street Hawk', 'Blue Thunder'], correctIndex: 1, explanation: 'Knight Rider starred David Hasselhoff and his AI-powered Trans Am, KITT.', points: 10 },
      { id: 'q-4', question: 'Which sitcom featured the Huxtable family?', options: ['Family Ties', 'The Cosby Show', 'Growing Pains', 'Who\'s the Boss?'], correctIndex: 1, explanation: 'The Cosby Show was the #1 show for five consecutive seasons.', points: 10 },
      { id: 'q-5', question: 'What show\'s theme song said "Where everybody knows your name"?', options: ['Happy Days', 'Cheers', 'Family Ties', 'Night Court'], correctIndex: 1, explanation: 'Cheers ran from 1982-1993 and is considered one of the greatest sitcoms ever.', points: 10 },
    ],
    movies: [
      { id: 'q-1', question: 'What 1985 film featured a time-traveling DeLorean?', options: ['The Terminator', 'Back to the Future', 'Flight of the Navigator', 'Bill & Ted'], correctIndex: 1, explanation: 'Back to the Future became the highest-grossing film of 1985.', points: 10 },
      { id: 'q-2', question: 'Which 1984 film featured Bill Murray busting ghosts?', options: ['Gremlins', 'Ghostbusters', 'Beetlejuice', 'The Monster Squad'], correctIndex: 1, explanation: 'Ghostbusters\' theme song and characters became 80s pop culture icons.', points: 10 },
      { id: 'q-3', question: 'What 1982 Spielberg film featured an alien who wanted to "phone home"?', options: ['Close Encounters', 'E.T.', 'Poltergeist', 'Gremlins'], correctIndex: 1, explanation: 'E.T. the Extra-Terrestrial became the highest-grossing film of the decade.', points: 10 },
      { id: 'q-4', question: 'Which 1986 film featured Tom Cruise as a Navy pilot?', options: ['An Officer and a Gentleman', 'Top Gun', 'Iron Eagle', 'The Right Stuff'], correctIndex: 1, explanation: 'Top Gun boosted Navy recruitment and made "I feel the need for speed" iconic.', points: 10 },
      { id: 'q-5', question: 'What 1984 film featured Sarah Connor and a killer robot?', options: ['RoboCop', 'The Terminator', 'Blade Runner', 'Total Recall'], correctIndex: 1, explanation: 'The Terminator launched Arnold Schwarzenegger\'s action movie career.', points: 10 },
    ],
    news: [
      { id: 'q-1', question: 'What space shuttle disaster occurred in 1986?', options: ['Columbia', 'Challenger', 'Discovery', 'Atlantis'], correctIndex: 1, explanation: 'The Challenger disaster on January 28, 1986, killed all seven crew members.', points: 10 },
      { id: 'q-2', question: 'What wall fell on November 9, 1989?', options: ['Great Wall', 'Berlin Wall', 'Hadrian\'s Wall', 'Korean DMZ'], correctIndex: 1, explanation: 'The fall of the Berlin Wall marked the beginning of German reunification.', points: 10 },
      { id: 'q-3', question: 'What nuclear disaster occurred in the USSR in 1986?', options: ['Three Mile Island', 'Fukushima', 'Chernobyl', 'Kyshtym'], correctIndex: 2, explanation: 'Chernobyl remains the worst nuclear disaster in history.', points: 10 },
      { id: 'q-4', question: 'Who was elected US President in 1980?', options: ['Jimmy Carter', 'Ronald Reagan', 'George H.W. Bush', 'Walter Mondale'], correctIndex: 1, explanation: 'Ronald Reagan won in a landslide over incumbent Jimmy Carter.', points: 10 },
      { id: 'q-5', question: 'What disease was first identified in 1981?', options: ['Ebola', 'AIDS', 'SARS', 'Lyme Disease'], correctIndex: 1, explanation: 'AIDS was first reported in 1981 and became a defining health crisis of the decade.', points: 10 },
    ],
    products: [
      { id: 'q-1', question: 'What Apple computer was introduced with a famous 1984 Super Bowl ad?', options: ['Apple II', 'Macintosh', 'Lisa', 'Apple III'], correctIndex: 1, explanation: 'The Macintosh\'s "1984" ad is considered one of the greatest commercials ever made.', points: 10 },
      { id: 'q-2', question: 'What Nintendo console was released in North America in 1985?', options: ['Super Nintendo', 'Nintendo 64', 'NES', 'Game Boy'], correctIndex: 2, explanation: 'The Nintendo Entertainment System revived the video game industry after the 1983 crash.', points: 10 },
      { id: 'q-3', question: 'What toy line featured "robots in disguise"?', options: ['Go-Bots', 'Transformers', 'Voltron', 'Robotix'], correctIndex: 1, explanation: 'Transformers toys and cartoon launched in 1984, spawning a massive franchise.', points: 10 },
      { id: 'q-4', question: 'What doll was the must-have toy of 1983, causing store riots?', options: ['Barbie', 'Cabbage Patch Kids', 'Rainbow Brite', 'Strawberry Shortcake'], correctIndex: 1, explanation: 'Cabbage Patch Kids caused shopping frenzies with their "adoption" certificates.', points: 10 },
      { id: 'q-5', question: 'What portable gaming device did Nintendo release in 1989?', options: ['Game Gear', 'Game Boy', 'Lynx', 'TurboExpress'], correctIndex: 1, explanation: 'The Game Boy, bundled with Tetris, dominated handheld gaming.', points: 10 },
    ],
  },
  NINETIES: {
    music: [
      { id: 'q-1', question: 'What Nirvana album changed rock music in 1991?', options: ['Bleach', 'Nevermind', 'In Utero', 'MTV Unplugged'], correctIndex: 1, explanation: 'Nevermind knocked Michael Jackson off #1 and launched the grunge movement.', points: 10 },
      { id: 'q-2', question: 'Which British band sang "Wonderwall" in 1995?', options: ['Blur', 'Oasis', 'Pulp', 'Radiohead'], correctIndex: 1, explanation: 'Oasis\'s "Wonderwall" became an anthem of the Britpop era.', points: 10 },
      { id: 'q-3', question: 'What Spice Girls song was their debut hit in 1996?', options: ['2 Become 1', 'Wannabe', 'Spice Up Your Life', 'Say You\'ll Be There'], correctIndex: 1, explanation: '"Wannabe" reached #1 in 37 countries and launched Spice mania.', points: 10 },
      { id: 'q-4', question: 'What Celine Dion song was featured in Titanic?', options: ['Because You Loved Me', 'My Heart Will Go On', 'The Power of Love', 'All By Myself'], correctIndex: 1, explanation: '"My Heart Will Go On" won the Oscar for Best Original Song in 1998.', points: 10 },
      { id: 'q-5', question: 'Which boy band had hits with "I Want It That Way"?', options: ['NSYNC', 'Backstreet Boys', '98 Degrees', 'New Kids on the Block'], correctIndex: 1, explanation: 'Backstreet Boys\' "I Want It That Way" (1999) is considered one of the best pop songs ever.', points: 10 },
    ],
    tv: [
      { id: 'q-1', question: 'What coffee shop did the Friends gang hang out at?', options: ['The Coffee Bean', 'Central Perk', 'Monica\'s Cafe', 'The Daily Grind'], correctIndex: 1, explanation: 'Central Perk\'s orange couch became one of TV\'s most recognizable set pieces.', points: 10 },
      { id: 'q-2', question: 'What was Kramer\'s first name in Seinfeld?', options: ['Kenny', 'Kevin', 'Cosmo', 'Carl'], correctIndex: 2, explanation: 'Cosmo Kramer\'s first name wasn\'t revealed until Season 6.', points: 10 },
      { id: 'q-3', question: 'Which 90s show featured FBI agents investigating paranormal cases?', options: ['Twin Peaks', 'The X-Files', 'Millennium', 'Dark Skies'], correctIndex: 1, explanation: 'The X-Files ran 1993-2002 and popularized "The truth is out there."', points: 10 },
      { id: 'q-4', question: 'What hospital drama launched George Clooney\'s career?', options: ['Chicago Hope', 'ER', 'Grey\'s Anatomy', 'St. Elsewhere'], correctIndex: 1, explanation: 'ER revolutionized medical dramas with its fast-paced storytelling.', points: 10 },
      { id: 'q-5', question: 'What show featured the phrase "How you doin\'?"', options: ['Seinfeld', 'Mad About You', 'Friends', 'Frasier'], correctIndex: 2, explanation: 'Joey Tribbiani\'s pickup line became one of the most quoted phrases from Friends.', points: 10 },
    ],
    movies: [
      { id: 'q-1', question: 'What 1997 film became the highest-grossing movie of all time?', options: ['Jurassic Park', 'Titanic', 'Independence Day', 'The Lion King'], correctIndex: 1, explanation: 'Titanic held the record until 2010 when Avatar surpassed it.', points: 10 },
      { id: 'q-2', question: 'What 1994 film featured a box of chocolates metaphor?', options: ['Schindler\'s List', 'Forrest Gump', 'The Shawshank Redemption', 'Pulp Fiction'], correctIndex: 1, explanation: '"Life is like a box of chocolates" became one of cinema\'s most quoted lines.', points: 10 },
      { id: 'q-3', question: 'What 1999 film featured the choice between a red pill and blue pill?', options: ['The Truman Show', 'The Matrix', 'Fight Club', 'The Sixth Sense'], correctIndex: 1, explanation: 'The Matrix revolutionized action films with "bullet time" effects.', points: 10 },
      { id: 'q-4', question: 'What 1993 film brought dinosaurs to life?', options: ['Congo', 'Jurassic Park', 'The Lost World', 'Godzilla'], correctIndex: 1, explanation: 'Jurassic Park\'s CGI dinosaurs changed visual effects forever.', points: 10 },
      { id: 'q-5', question: 'What 1994 Disney film featured "Hakuna Matata"?', options: ['Aladdin', 'The Lion King', 'Pocahontas', 'Beauty and the Beast'], correctIndex: 1, explanation: 'The Lion King became the highest-grossing traditionally animated film.', points: 10 },
    ],
    news: [
      { id: 'q-1', question: 'What car chase was watched live by millions in 1994?', options: ['Princess Diana', 'O.J. Simpson', 'Michael Jackson', 'Bill Clinton'], correctIndex: 1, explanation: 'O.J. Simpson\'s white Bronco chase was watched by 95 million Americans.', points: 10 },
      { id: 'q-2', question: 'What princess died in a Paris car crash in 1997?', options: ['Princess Grace', 'Princess Diana', 'Princess Margaret', 'Princess Anne'], correctIndex: 1, explanation: 'Princess Diana\'s death sparked unprecedented global mourning.', points: 10 },
      { id: 'q-3', question: 'What tech "bug" caused worldwide panic before 2000?', options: ['Y2K', 'Millennium Bug', 'Both A and B', 'Computer virus'], correctIndex: 2, explanation: 'Y2K fears led to billions spent on computer fixes before January 1, 2000.', points: 10 },
      { id: 'q-4', question: 'What Oklahoma City building was bombed in 1995?', options: ['State Capitol', 'Federal Building', 'City Hall', 'Courthouse'], correctIndex: 1, explanation: 'The Alfred P. Murrah Federal Building bombing killed 168 people.', points: 10 },
      { id: 'q-5', question: 'What president was impeached in 1998?', options: ['George H.W. Bush', 'Bill Clinton', 'Ronald Reagan', 'Jimmy Carter'], correctIndex: 1, explanation: 'Bill Clinton was impeached by the House but acquitted by the Senate.', points: 10 },
    ],
    products: [
      { id: 'q-1', question: 'What virtual pet became a 1996-97 craze?', options: ['Furby', 'Tamagotchi', 'Giga Pet', 'Neopets'], correctIndex: 1, explanation: 'Tamagotchi sold 82 million units worldwide in its first run.', points: 10 },
      { id: 'q-2', question: 'What Sony gaming console was released in 1995?', options: ['PlayStation', 'PS2', 'PSP', 'Dreamcast'], correctIndex: 0, explanation: 'PlayStation became the first console to ship 100 million units.', points: 10 },
      { id: 'q-3', question: 'What furry talking toy was a must-have in 1998?', options: ['Tickle Me Elmo', 'Furby', 'Beanie Baby', 'Giga Pet'], correctIndex: 1, explanation: 'Furby\'s ability to "learn" English made it a phenomenon.', points: 10 },
      { id: 'q-4', question: 'What collectible plush toys caused a 1990s craze?', options: ['Cabbage Patch Kids', 'Beanie Babies', 'Pound Puppies', 'Care Bears'], correctIndex: 1, explanation: 'Beanie Babies became a speculative investment craze at their peak.', points: 10 },
      { id: 'q-5', question: 'What mobile phone brand launched the iconic "brick" phones?', options: ['Motorola', 'Nokia', 'Ericsson', 'Samsung'], correctIndex: 1, explanation: 'Nokia dominated the 1990s phone market with near-indestructible devices.', points: 10 },
    ],
  },
};

// ============================================================================
// FILL-BLANK TEMPLATE POOLS
// ============================================================================

const FILL_BLANK_POOLS: Record<string, FillBlankPhrase[]> = {
  FIFTIES: [
    { id: 'fb-1', before: "That's all ", blank: "folks", after: "!", hint: "Looney Tunes ending", acceptableAnswers: ["folks", "Folks", "FOLKS"], points: 10 },
    { id: 'fb-2', before: "Here's looking at you, ", blank: "kid", after: ".", hint: "Humphrey Bogart in Casablanca", acceptableAnswers: ["kid", "Kid"], points: 10 },
    { id: 'fb-3', before: "To the moon, ", blank: "Alice", after: "!", hint: "Ralph Kramden's catchphrase", acceptableAnswers: ["Alice", "alice", "ALICE"], points: 10 },
    { id: 'fb-4', before: "I coulda been a ", blank: "contender", after: ".", hint: "Marlon Brando in On the Waterfront", acceptableAnswers: ["contender", "Contender"], points: 10 },
    { id: 'fb-5', before: "Lucy, you got some ", blank: "explaining", after: " to do!", hint: "Ricky Ricardo's famous line", acceptableAnswers: ["explaining", "Explaining", "esplainin", "'splainin"], points: 10 },
  ],
  SIXTIES: [
    { id: 'fb-1', before: "Ask not what your country can do for you, ask what you can do for your ", blank: "country", after: ".", hint: "JFK's inaugural address", acceptableAnswers: ["country", "Country"], points: 10 },
    { id: 'fb-2', before: "I have a ", blank: "dream", after: ".", hint: "MLK's 1963 speech", acceptableAnswers: ["dream", "Dream", "DREAM"], points: 10 },
    { id: 'fb-3', before: "That's one small step for man, one giant leap for ", blank: "mankind", after: ".", hint: "First words on the moon", acceptableAnswers: ["mankind", "Mankind", "man kind"], points: 10 },
    { id: 'fb-4', before: "Live long and ", blank: "prosper", after: ".", hint: "Mr. Spock's greeting", acceptableAnswers: ["prosper", "Prosper", "PROSPER"], points: 10 },
    { id: 'fb-5', before: "Bond. James ", blank: "Bond", after: ".", hint: "007's introduction", acceptableAnswers: ["Bond", "bond", "BOND"], points: 10 },
  ],
  SEVENTIES: [
    { id: 'fb-1', before: "Have a Coke and a ", blank: "smile", after: ".", hint: "Coca-Cola slogan", acceptableAnswers: ["smile", "Smile", "SMILE"], points: 10 },
    { id: 'fb-2', before: "You deserve a break ", blank: "today", after: ".", hint: "McDonald's jingle", acceptableAnswers: ["today", "Today", "TODAY"], points: 10 },
    { id: 'fb-3', before: "May the ", blank: "Force", after: " be with you.", hint: "Star Wars blessing", acceptableAnswers: ["Force", "force", "FORCE"], points: 10 },
    { id: 'fb-4', before: "I'm gonna make him an offer he can't ", blank: "refuse", after: ".", hint: "The Godfather", acceptableAnswers: ["refuse", "Refuse"], points: 10 },
    { id: 'fb-5', before: "Keep on ", blank: "truckin", after: "!", hint: "70s catchphrase", acceptableAnswers: ["truckin", "truckin'", "Truckin", "trucking"], points: 10 },
  ],
  EIGHTIES: [
    { id: 'fb-1', before: "I want my ", blank: "MTV", after: "!", hint: "1980s cable channel slogan", acceptableAnswers: ["MTV", "mtv"], points: 10 },
    { id: 'fb-2', before: "Where's the ", blank: "beef", after: "?", hint: "1984 Wendy's commercial", acceptableAnswers: ["beef", "Beef"], points: 10 },
    { id: 'fb-3', before: "Just Do ", blank: "It", after: ".", hint: "Nike's famous slogan", acceptableAnswers: ["It", "it", "IT"], points: 10 },
    { id: 'fb-4', before: "I'll be ", blank: "back", after: ".", hint: "The Terminator", acceptableAnswers: ["back", "Back"], points: 10 },
    { id: 'fb-5', before: "Here's ", blank: "Johnny", after: "!", hint: "The Shining", acceptableAnswers: ["Johnny", "johnny", "JOHNNY"], points: 10 },
    { id: 'fb-6', before: "E.T. phone ", blank: "home", after: ".", hint: "Spielberg's alien", acceptableAnswers: ["home", "Home", "HOME"], points: 10 },
    { id: 'fb-7', before: "Wax on, wax ", blank: "off", after: ".", hint: "Karate Kid training", acceptableAnswers: ["off", "Off", "OFF"], points: 10 },
  ],
  NINETIES: [
    { id: 'fb-1', before: "No soup for ", blank: "you", after: "!", hint: "Seinfeld's Soup Nazi", acceptableAnswers: ["you", "You", "YOU"], points: 10 },
    { id: 'fb-2', before: "You can't handle the ", blank: "truth", after: "!", hint: "A Few Good Men", acceptableAnswers: ["truth", "Truth", "TRUTH"], points: 10 },
    { id: 'fb-3', before: "Life is like a box of ", blank: "chocolates", after: ".", hint: "Forrest Gump", acceptableAnswers: ["chocolates", "Chocolates", "chocolate"], points: 10 },
    { id: 'fb-4', before: "Show me the ", blank: "money", after: "!", hint: "Jerry Maguire", acceptableAnswers: ["money", "Money", "MONEY"], points: 10 },
    { id: 'fb-5', before: "I see ", blank: "dead", after: " people.", hint: "The Sixth Sense", acceptableAnswers: ["dead", "Dead", "DEAD"], points: 10 },
    { id: 'fb-6', before: "You had me at ", blank: "hello", after: ".", hint: "Jerry Maguire", acceptableAnswers: ["hello", "Hello", "HELLO"], points: 10 },
    { id: 'fb-7', before: "I'm the king of the ", blank: "world", after: "!", hint: "Titanic", acceptableAnswers: ["world", "World", "WORLD"], points: 10 },
  ],
};

// ============================================================================
// SEQUENCE TEMPLATE POOLS
// ============================================================================

const SEQUENCE_POOLS: Record<string, SequenceItem[][]> = {
  FIFTIES: [
    [
      { id: 'seq-1', text: 'I Love Lucy premieres', year: 1951 },
      { id: 'seq-2', text: 'Singin\' in the Rain released', year: 1952 },
      { id: 'seq-3', text: 'Korean War ends', year: 1953 },
      { id: 'seq-4', text: 'Brown v. Board of Education', year: 1954 },
      { id: 'seq-5', text: 'Disneyland opens', year: 1955 },
      { id: 'seq-6', text: 'Elvis appears on Ed Sullivan', year: 1956 },
    ],
    [
      { id: 'seq-1', text: 'The Catcher in the Rye published', year: 1951 },
      { id: 'seq-2', text: 'Queen Elizabeth II coronation', year: 1953 },
      { id: 'seq-3', text: 'Rosa Parks refuses to give up seat', year: 1955 },
      { id: 'seq-4', text: 'The Ten Commandments released', year: 1956 },
      { id: 'seq-5', text: 'Sputnik launched', year: 1957 },
      { id: 'seq-6', text: 'Alaska becomes 49th state', year: 1959 },
    ],
  ],
  SIXTIES: [
    [
      { id: 'seq-1', text: 'JFK inaugurated as President', year: 1961 },
      { id: 'seq-2', text: 'Cuban Missile Crisis', year: 1962 },
      { id: 'seq-3', text: 'JFK assassination', year: 1963 },
      { id: 'seq-4', text: 'Civil Rights Act signed', year: 1964 },
      { id: 'seq-5', text: 'First Super Bowl played', year: 1967 },
      { id: 'seq-6', text: 'Moon landing', year: 1969 },
    ],
    [
      { id: 'seq-1', text: 'Berlin Wall constructed', year: 1961 },
      { id: 'seq-2', text: 'Beatles appear on Ed Sullivan', year: 1964 },
      { id: 'seq-3', text: 'Muhammad Ali defeats Sonny Liston', year: 1965 },
      { id: 'seq-4', text: 'Star Trek premieres', year: 1966 },
      { id: 'seq-5', text: 'MLK assassination', year: 1968 },
      { id: 'seq-6', text: 'Woodstock festival', year: 1969 },
    ],
  ],
  SEVENTIES: [
    [
      { id: 'seq-1', text: 'Email invented', year: 1971 },
      { id: 'seq-2', text: 'First mobile phone call', year: 1973 },
      { id: 'seq-3', text: 'Nixon resigns', year: 1974 },
      { id: 'seq-4', text: 'Saturday Night Live premieres', year: 1975 },
      { id: 'seq-5', text: 'Star Wars released', year: 1977 },
      { id: 'seq-6', text: 'Sony Walkman introduced', year: 1979 },
    ],
    [
      { id: 'seq-1', text: 'The Godfather released', year: 1972 },
      { id: 'seq-2', text: 'Roe v. Wade decision', year: 1973 },
      { id: 'seq-3', text: 'Vietnam War ends', year: 1975 },
      { id: 'seq-4', text: 'Apple Computer founded', year: 1976 },
      { id: 'seq-5', text: 'Elvis Presley dies', year: 1977 },
      { id: 'seq-6', text: 'Iran hostage crisis begins', year: 1979 },
    ],
  ],
  EIGHTIES: [
    [
      { id: 'seq-1', text: 'MTV launches', year: 1981 },
      { id: 'seq-2', text: 'Michael Jackson releases Thriller', year: 1982 },
      { id: 'seq-3', text: 'Apple Macintosh introduced', year: 1984 },
      { id: 'seq-4', text: 'Live Aid concerts held', year: 1985 },
      { id: 'seq-5', text: 'Chernobyl disaster', year: 1986 },
      { id: 'seq-6', text: 'Berlin Wall falls', year: 1989 },
    ],
    [
      { id: 'seq-1', text: 'The Empire Strikes Back released', year: 1980 },
      { id: 'seq-2', text: 'E.T. the Extra-Terrestrial', year: 1982 },
      { id: 'seq-3', text: 'Ghostbusters released', year: 1984 },
      { id: 'seq-4', text: 'Back to the Future released', year: 1985 },
      { id: 'seq-5', text: 'Top Gun released', year: 1986 },
      { id: 'seq-6', text: 'Rain Man wins Oscar', year: 1989 },
    ],
  ],
  NINETIES: [
    [
      { id: 'seq-1', text: 'Nirvana releases Nevermind', year: 1991 },
      { id: 'seq-2', text: 'Jurassic Park released', year: 1993 },
      { id: 'seq-3', text: 'O.J. Simpson car chase', year: 1994 },
      { id: 'seq-4', text: 'Princess Diana dies', year: 1997 },
      { id: 'seq-5', text: 'Titanic becomes highest-grossing', year: 1998 },
      { id: 'seq-6', text: 'Y2K fears reach peak', year: 1999 },
    ],
    [
      { id: 'seq-1', text: 'The Simpsons debuts as series', year: 1989 },
      { id: 'seq-2', text: 'Seinfeld premieres', year: 1990 },
      { id: 'seq-3', text: 'The X-Files premieres', year: 1993 },
      { id: 'seq-4', text: 'Friends premieres', year: 1994 },
      { id: 'seq-5', text: 'Buffy the Vampire Slayer premieres', year: 1997 },
      { id: 'seq-6', text: 'The Sopranos premieres', year: 1999 },
    ],
  ],
};

// ============================================================================
// MEMORY MATCH TEMPLATE POOLS
// ============================================================================

const MEMORY_MATCH_POOLS: Record<string, MemoryPair[][]> = {
  FIFTIES: [
    [
      { id: 'mm-1', type: 'text', itemA: 'I Love Lucy', itemB: 'Lucy and Ethel at chocolate factory', category: '50s TV' },
      { id: 'mm-2', type: 'text', itemA: 'The Honeymooners', itemB: 'To the moon, Alice!', category: '50s TV' },
      { id: 'mm-3', type: 'text', itemA: 'Leave It to Beaver', itemB: 'Ward and June Cleaver', category: '50s TV' },
      { id: 'mm-4', type: 'text', itemA: 'The Ed Sullivan Show', itemB: 'Really big shew!', category: '50s TV' },
      { id: 'mm-5', type: 'text', itemA: 'Gunsmoke', itemB: 'Marshal Matt Dillon', category: '50s TV' },
      { id: 'mm-6', type: 'text', itemA: 'Dragnet', itemB: 'Just the facts, ma\'am', category: '50s TV' },
      { id: 'mm-7', type: 'text', itemA: 'Father Knows Best', itemB: 'The Anderson family', category: '50s TV' },
      { id: 'mm-8', type: 'text', itemA: 'The Twilight Zone', itemB: 'Submitted for your approval', category: '50s TV' },
    ],
  ],
  SIXTIES: [
    [
      { id: 'mm-1', type: 'text', itemA: 'The Beatles', itemB: 'Ed Sullivan debut 1964', category: '60s Music' },
      { id: 'mm-2', type: 'text', itemA: 'The Beach Boys', itemB: 'Surfin\' USA', category: '60s Music' },
      { id: 'mm-3', type: 'text', itemA: 'The Supremes', itemB: 'Stop! In the Name of Love', category: '60s Music' },
      { id: 'mm-4', type: 'text', itemA: 'The Rolling Stones', itemB: '(I Can\'t Get No) Satisfaction', category: '60s Music' },
      { id: 'mm-5', type: 'text', itemA: 'Jimi Hendrix', itemB: 'Purple Haze', category: '60s Music' },
      { id: 'mm-6', type: 'text', itemA: 'Simon & Garfunkel', itemB: 'The Sound of Silence', category: '60s Music' },
      { id: 'mm-7', type: 'text', itemA: 'The Doors', itemB: 'Light My Fire', category: '60s Music' },
      { id: 'mm-8', type: 'text', itemA: 'Aretha Franklin', itemB: 'R-E-S-P-E-C-T', category: '60s Music' },
    ],
  ],
  SEVENTIES: [
    [
      { id: 'mm-1', type: 'text', itemA: 'Bee Gees', itemB: 'Stayin\' Alive', category: '70s Music' },
      { id: 'mm-2', type: 'text', itemA: 'ABBA', itemB: 'Dancing Queen', category: '70s Music' },
      { id: 'mm-3', type: 'text', itemA: 'Donna Summer', itemB: 'Last Dance', category: '70s Music' },
      { id: 'mm-4', type: 'text', itemA: 'Fleetwood Mac', itemB: 'Rumours album', category: '70s Music' },
      { id: 'mm-5', type: 'text', itemA: 'Eagles', itemB: 'Hotel California', category: '70s Music' },
      { id: 'mm-6', type: 'text', itemA: 'Queen', itemB: 'Bohemian Rhapsody', category: '70s Music' },
      { id: 'mm-7', type: 'text', itemA: 'Led Zeppelin', itemB: 'Stairway to Heaven', category: '70s Music' },
      { id: 'mm-8', type: 'text', itemA: 'Earth, Wind & Fire', itemB: 'September', category: '70s Music' },
    ],
  ],
  EIGHTIES: [
    [
      { id: 'mm-1', type: 'text', itemA: 'Knight Rider', itemB: 'KITT the talking car', category: '80s TV' },
      { id: 'mm-2', type: 'text', itemA: 'The A-Team', itemB: 'I love it when a plan comes together', category: '80s TV' },
      { id: 'mm-3', type: 'text', itemA: 'Miami Vice', itemB: 'Crockett and Tubbs', category: '80s TV' },
      { id: 'mm-4', type: 'text', itemA: 'Cheers', itemB: 'Where everybody knows your name', category: '80s TV' },
      { id: 'mm-5', type: 'text', itemA: 'Dallas', itemB: 'Who shot J.R.?', category: '80s TV' },
      { id: 'mm-6', type: 'text', itemA: 'Magnum P.I.', itemB: 'Tom Selleck\'s mustache', category: '80s TV' },
      { id: 'mm-7', type: 'text', itemA: 'The Cosby Show', itemB: 'Huxtable family', category: '80s TV' },
      { id: 'mm-8', type: 'text', itemA: 'Family Ties', itemB: 'Alex P. Keaton', category: '80s TV' },
    ],
    [
      { id: 'mm-1', type: 'text', itemA: 'Ghostbusters', itemB: 'Who you gonna call?', category: '80s Movies' },
      { id: 'mm-2', type: 'text', itemA: 'The Breakfast Club', itemB: 'Don\'t you forget about me', category: '80s Movies' },
      { id: 'mm-3', type: 'text', itemA: 'Ferris Bueller\'s Day Off', itemB: 'Life moves pretty fast', category: '80s Movies' },
      { id: 'mm-4', type: 'text', itemA: 'Back to the Future', itemB: 'Great Scott!', category: '80s Movies' },
      { id: 'mm-5', type: 'text', itemA: 'E.T.', itemB: 'Phone home', category: '80s Movies' },
      { id: 'mm-6', type: 'text', itemA: 'The Princess Bride', itemB: 'As you wish', category: '80s Movies' },
      { id: 'mm-7', type: 'text', itemA: 'Dirty Dancing', itemB: 'Nobody puts Baby in a corner', category: '80s Movies' },
      { id: 'mm-8', type: 'text', itemA: 'Top Gun', itemB: 'I feel the need for speed', category: '80s Movies' },
    ],
  ],
  NINETIES: [
    [
      { id: 'mm-1', type: 'text', itemA: 'Friends', itemB: 'Central Perk coffee shop', category: '90s TV' },
      { id: 'mm-2', type: 'text', itemA: 'Seinfeld', itemB: 'Show about nothing', category: '90s TV' },
      { id: 'mm-3', type: 'text', itemA: 'The Fresh Prince', itemB: 'Will Smith from West Philly', category: '90s TV' },
      { id: 'mm-4', type: 'text', itemA: 'Home Improvement', itemB: 'More power!', category: '90s TV' },
      { id: 'mm-5', type: 'text', itemA: 'Full House', itemB: 'You got it, dude!', category: '90s TV' },
      { id: 'mm-6', type: 'text', itemA: 'Boy Meets World', itemB: 'Cory and Topanga', category: '90s TV' },
      { id: 'mm-7', type: 'text', itemA: 'The X-Files', itemB: 'The truth is out there', category: '90s TV' },
      { id: 'mm-8', type: 'text', itemA: 'ER', itemB: 'Dr. Doug Ross', category: '90s TV' },
    ],
    [
      { id: 'mm-1', type: 'text', itemA: 'Titanic', itemB: 'I\'m the king of the world!', category: '90s Movies' },
      { id: 'mm-2', type: 'text', itemA: 'Forrest Gump', itemB: 'Life is like a box of chocolates', category: '90s Movies' },
      { id: 'mm-3', type: 'text', itemA: 'The Matrix', itemB: 'Red pill or blue pill', category: '90s Movies' },
      { id: 'mm-4', type: 'text', itemA: 'Jerry Maguire', itemB: 'Show me the money!', category: '90s Movies' },
      { id: 'mm-5', type: 'text', itemA: 'The Lion King', itemB: 'Hakuna Matata', category: '90s Movies' },
      { id: 'mm-6', type: 'text', itemA: 'Home Alone', itemB: 'Kevin McCallister', category: '90s Movies' },
      { id: 'mm-7', type: 'text', itemA: 'Clueless', itemB: 'As if!', category: '90s Movies' },
      { id: 'mm-8', type: 'text', itemA: 'The Sixth Sense', itemB: 'I see dead people', category: '90s Movies' },
    ],
  ],
};

// ============================================================================
// WORD SEARCH TEMPLATE POOLS
// ============================================================================

const WORD_SEARCH_POOLS: Record<string, { words: { word: string; hint: string }[]; theme: string }[]> = {
  FIFTIES: [
    {
      theme: '1950s Hollywood',
      words: [
        { word: 'ELVIS', hint: 'The King of Rock' },
        { word: 'MONROE', hint: 'Marilyn ___' },
        { word: 'DEAN', hint: 'James ___, rebel' },
        { word: 'SINATRA', hint: 'Ol\' Blue Eyes' },
        { word: 'BRANDO', hint: 'Godfather actor' },
        { word: 'LUCY', hint: 'I Love ___' },
        { word: 'HEPBURN', hint: 'Audrey ___' },
        { word: 'BOGART', hint: 'Casablanca star' },
      ],
    },
  ],
  SIXTIES: [
    {
      theme: '1960s Moments',
      words: [
        { word: 'BEATLES', hint: 'British Invasion band' },
        { word: 'APOLLO', hint: 'Moon mission' },
        { word: 'KENNEDY', hint: 'JFK\'s last name' },
        { word: 'WOODSTOCK', hint: '1969 music festival' },
        { word: 'HIPPIE', hint: 'Counterculture member' },
        { word: 'MOTOWN', hint: 'Detroit soul music' },
        { word: 'VIETNAM', hint: 'Controversial war' },
        { word: 'DREAM', hint: 'I Have a ___' },
      ],
    },
  ],
  SEVENTIES: [
    {
      theme: '1970s Culture',
      words: [
        { word: 'DISCO', hint: 'Dance music genre' },
        { word: 'JAWS', hint: 'Spielberg shark film' },
        { word: 'FONZIE', hint: 'Happy Days cool guy' },
        { word: 'TRAVOLTA', hint: 'Saturday Night Fever star' },
        { word: 'GREASE', hint: 'Musical with Danny' },
        { word: 'PONG', hint: 'First video game hit' },
        { word: 'STARWARS', hint: 'Space epic' },
        { word: 'MUPPETS', hint: 'Kermit and friends' },
      ],
    },
  ],
  EIGHTIES: [
    {
      theme: '1980s Pop Culture',
      words: [
        { word: 'MADONNA', hint: 'Material Girl singer' },
        { word: 'ATARI', hint: 'Popular gaming system' },
        { word: 'RUBIK', hint: '___ Cube puzzle' },
        { word: 'PACMAN', hint: 'Arcade game hero' },
        { word: 'MIAMI', hint: '___ Vice TV show' },
        { word: 'PRINCE', hint: 'Purple Rain artist' },
        { word: 'WALKMAN', hint: 'Sony portable player' },
        { word: 'MOONWALK', hint: 'MJ\'s signature dance' },
      ],
    },
    {
      theme: '1980s Movies',
      words: [
        { word: 'MARTY', hint: 'Back to the Future hero' },
        { word: 'RAMBO', hint: 'Stallone action hero' },
        { word: 'FERRIS', hint: '___ Bueller' },
        { word: 'ALIENS', hint: 'Ripley\'s sequel' },
        { word: 'INDY', hint: 'Indiana Jones nickname' },
        { word: 'GOONIES', hint: 'Never say die kids' },
        { word: 'KARATE', hint: '___ Kid' },
        { word: 'ROBOCOP', hint: 'Detroit cyborg cop' },
      ],
    },
  ],
  NINETIES: [
    {
      theme: '1990s Television',
      words: [
        { word: 'FRIENDS', hint: 'NYC sitcom' },
        { word: 'SEINFELD', hint: 'Show about nothing' },
        { word: 'SIMPSONS', hint: 'Animated family' },
        { word: 'FRASIER', hint: 'Seattle psychiatrist' },
        { word: 'MULDER', hint: 'X-Files agent' },
        { word: 'RACHEL', hint: 'Jennifer Aniston\'s role' },
        { word: 'CARLTON', hint: 'Fresh Prince cousin' },
        { word: 'BUFFY', hint: 'Vampire Slayer' },
      ],
    },
    {
      theme: '1990s Love',
      words: [
        { word: 'TITANIC', hint: 'Jack and Rose\'s ship' },
        { word: 'GUMP', hint: 'Forrest ___' },
        { word: 'ROMEO', hint: '___ + Juliet (1996)' },
        { word: 'GHOST', hint: 'Swayze pottery scene' },
        { word: 'SLEEPLESS', hint: '___ in Seattle' },
        { word: 'WEDDING', hint: 'My Best Friend\'s ___' },
        { word: 'JULIA', hint: 'Roberts first name' },
        { word: 'NOTTING', hint: '___ Hill' },
      ],
    },
  ],
};

// ============================================================================
// CONTENT SELECTION FUNCTIONS
// ============================================================================

function selectTrivia(decade: DecadeFocus, category: string, dayIndex: number): TriviaQuestion[] {
  const decadeKey = decade === 'MIXED' ? DECADES[dayIndex % DECADES.length] : decade;
  const pool = TRIVIA_POOLS[decadeKey]?.[category] || TRIVIA_POOLS[decadeKey]?.['music'] || [];
  
  // Return 5 questions, cycling through if needed
  return pool.slice(0, 5);
}

function selectFillBlank(decade: DecadeFocus, dayIndex: number): FillBlankPhrase[] {
  const decadeKey = decade === 'MIXED' ? DECADES[dayIndex % DECADES.length] : decade;
  const pool = FILL_BLANK_POOLS[decadeKey] || FILL_BLANK_POOLS['EIGHTIES'];
  
  // Return 5 phrases
  return pool.slice(0, 5);
}

function selectSequence(decade: DecadeFocus, dayIndex: number): { items: SequenceItem[]; instruction: string } {
  const decadeKey = decade === 'MIXED' ? DECADES[dayIndex % DECADES.length] : decade;
  const pools = SEQUENCE_POOLS[decadeKey] || SEQUENCE_POOLS['EIGHTIES'];
  const items = pools[dayIndex % pools.length];
  
  return {
    items,
    instruction: `Put these ${formatDecade(decadeKey)} events in chronological order`,
  };
}

function selectMemoryMatch(decade: DecadeFocus, dayIndex: number): { pairs: MemoryPair[]; gridSize: { rows: number; cols: number } } {
  const decadeKey = decade === 'MIXED' ? DECADES[dayIndex % DECADES.length] : decade;
  const pools = MEMORY_MATCH_POOLS[decadeKey] || MEMORY_MATCH_POOLS['EIGHTIES'];
  const pairs = pools[dayIndex % pools.length];
  
  return {
    pairs,
    gridSize: { rows: 4, cols: 4 },
  };
}

function selectWordSearch(decade: DecadeFocus, dayIndex: number): { words: { word: string; hint: string }[]; theme: string } {
  const decadeKey = decade === 'MIXED' ? DECADES[dayIndex % DECADES.length] : decade;
  const pools = WORD_SEARCH_POOLS[decadeKey] || WORD_SEARCH_POOLS['EIGHTIES'];
  return pools[dayIndex % pools.length];
}

// ============================================================================
// MAIN GENERATION FUNCTION
// ============================================================================

async function generateForDate(dateStr: string, force: boolean): Promise<void> {
  const date = new Date(dateStr);
  date.setUTCHours(0, 0, 0, 0);
  
  const dayOfYear = getDayOfYear(date);
  const dayName = DAY_NAMES[date.getDay()];
  const primaryDecade = DECADES[dayOfYear % DECADES.length];
  const triviaCategory = TRIVIA_CATEGORIES[dayOfYear % TRIVIA_CATEGORIES.length];

  console.log('\nOpenCode Generate - Sharp Mind');
  console.log('================================');
  console.log(`Date: ${dateStr} (${dayName})`);
  console.log(`Decade: ${primaryDecade}, Category: ${triviaCategory}`);
  console.log(`Force: ${force}\n`);

  // Check if already exists
  const existing = await prisma.dailyChallenge.findUnique({
    where: { slug: dateStr },
    include: { games: true },
  });

  if (existing && !force) {
    console.log(`Content already exists for ${dateStr}.`);
    console.log(`Use --force to regenerate.`);
    console.log(`\nExisting challenge: ${existing.title}`);
    console.log(`Games: ${existing.games.length}`);
    existing.games.forEach((g) => console.log(`  - ${g.type}: ${g.title}`));
    return;
  }

  if (existing && force) {
    console.log(`Deleting existing content for ${dateStr}...`);
    // Delete challenge first (due to foreign key constraint on featuredGameId)
    await prisma.dailyChallenge.delete({
      where: { slug: dateStr },
    });
    // Then delete games
    await prisma.game.deleteMany({
      where: { id: { in: existing.games.map((g) => g.id) } },
    });
    console.log(`Deleted.\n`);
  }

  const gameIds: string[] = [];
  const dayIndex = dayOfYear;

  try {
    // 1. Generate Trivia Game
    console.log('Creating Trivia game...');
    const triviaQuestions = selectTrivia(primaryDecade, triviaCategory, dayIndex);
    const triviaGame = await prisma.game.create({
      data: {
        type: 'TRIVIA',
        decade: primaryDecade,
        difficulty: 'MEDIUM',
        title: `${formatDecade(primaryDecade)} ${capitalizeFirst(triviaCategory)} Trivia`,
        description: `Test your knowledge of ${formatDecade(primaryDecade)} ${triviaCategory}!`,
        timeLimit: 120,
        maxScore: triviaQuestions.length * 10,
        passingScore: Math.floor(triviaQuestions.length * 10 * 0.6),
        excellentScore: Math.floor(triviaQuestions.length * 10 * 0.9),
        content: JSON.parse(JSON.stringify({ questions: triviaQuestions })),
        resultMessages: {
          excellent: 'Outstanding! You really know your stuff!',
          good: 'Great job! Your memory is sharp!',
          needsWork: 'Keep trying! These memories will come back to you.',
        },
      },
    });
    gameIds.push(triviaGame.id);
    console.log(`  Created: ${triviaGame.title} (${triviaQuestions.length} questions)`);

    // 2. Generate Fill-in-the-Blank Game
    console.log('Creating Fill-in-the-Blank game...');
    const fillBlankPhrases = selectFillBlank(primaryDecade, dayIndex);
    const fillBlankGame = await prisma.game.create({
      data: {
        type: 'FILL_BLANK',
        decade: primaryDecade,
        difficulty: 'EASY',
        title: 'Complete the Famous Quote',
        description: 'Fill in the missing words from these iconic catchphrases!',
        timeLimit: 90,
        maxScore: fillBlankPhrases.length * 10,
        passingScore: Math.floor(fillBlankPhrases.length * 10 * 0.6),
        excellentScore: Math.floor(fillBlankPhrases.length * 10 * 0.9),
        content: JSON.parse(JSON.stringify({ phrases: fillBlankPhrases })),
        resultMessages: {
          excellent: 'Word perfect! You remember every line!',
          good: 'Nice work! These phrases are coming back to you!',
          needsWork: 'These classics will stick with you - try again!',
        },
      },
    });
    gameIds.push(fillBlankGame.id);
    console.log(`  Created: ${fillBlankGame.title} (${fillBlankPhrases.length} phrases)`);

    // 3. Generate Sequence Game
    console.log('Creating Sequence game...');
    const sequenceData = selectSequence(primaryDecade, dayIndex);
    const sequenceGame = await prisma.game.create({
      data: {
        type: 'SEQUENCE',
        decade: primaryDecade,
        difficulty: 'MEDIUM',
        title: 'Put Events in Order',
        description: sequenceData.instruction,
        timeLimit: 90,
        maxScore: 60,
        passingScore: 36,
        excellentScore: 54,
        content: JSON.parse(JSON.stringify(sequenceData)),
        resultMessages: {
          excellent: 'Perfect timeline! Your memory is impressive!',
          good: 'Good sequencing! You remember most of these!',
          needsWork: 'History can be tricky - give it another shot!',
        },
      },
    });
    gameIds.push(sequenceGame.id);
    console.log(`  Created: ${sequenceGame.title} (${sequenceData.items.length} items)`);

    // 4. Generate Word Search Game (using procedural algorithm)
    console.log('Creating Word Search game...');
    const wordSearchData = selectWordSearch(primaryDecade, dayIndex);
    const { grid, placements } = buildWordSearchGrid(wordSearchData.words, 12);
    const wordSearchGame = await prisma.game.create({
      data: {
        type: 'WORD_SEARCH',
        decade: 'MIXED',
        difficulty: 'EASY',
        title: wordSearchData.theme,
        description: `Find all the hidden words related to ${wordSearchData.theme}!`,
        timeLimit: 180,
        maxScore: placements.length * 10,
        passingScore: Math.floor(placements.length * 10 * 0.6),
        excellentScore: Math.floor(placements.length * 10 * 0.9),
        content: JSON.parse(JSON.stringify({ grid, words: placements, theme: wordSearchData.theme })),
        resultMessages: {
          excellent: 'Eagle eyes! You found them all!',
          good: 'Sharp searching! You found most of them!',
          needsWork: 'Keep looking - these words are hiding in plain sight!',
        },
      },
    });
    gameIds.push(wordSearchGame.id);
    console.log(`  Created: ${wordSearchGame.title} (${placements.length} words)`);

    // 5. Generate Memory Match Game
    console.log('Creating Memory Match game...');
    const memoryMatchData = selectMemoryMatch(primaryDecade, dayIndex);
    const memoryMatchGame = await prisma.game.create({
      data: {
        type: 'MEMORY_MATCH',
        decade: primaryDecade,
        difficulty: 'MEDIUM',
        title: `${formatDecade(primaryDecade)} Memory Match`,
        description: `Match the pairs of ${formatDecade(primaryDecade)} icons!`,
        timeLimit: 120,
        maxScore: memoryMatchData.pairs.length * 10,
        passingScore: Math.floor(memoryMatchData.pairs.length * 10 * 0.6),
        excellentScore: Math.floor(memoryMatchData.pairs.length * 10 * 0.9),
        content: JSON.parse(JSON.stringify(memoryMatchData)),
        resultMessages: {
          excellent: 'Perfect memory! You matched them all!',
          good: 'Great matching! Your memory is working well!',
          needsWork: 'Keep practicing - your memory will sharpen!',
        },
      },
    });
    gameIds.push(memoryMatchGame.id);
    console.log(`  Created: ${memoryMatchGame.title} (${memoryMatchData.pairs.length} pairs)`);

    // Create the Daily Challenge
    console.log('\nCreating Daily Challenge...');
    const challenge = await prisma.dailyChallenge.create({
      data: {
        publishDate: date,
        slug: dateStr,
        title: `${dayName}'s Mind Workout`,
        subtitle: `Featuring ${formatDecade(primaryDecade)} ${capitalizeFirst(triviaCategory)}`,
        featuredGameId: triviaGame.id,
        games: {
          connect: gameIds.map((id) => ({ id })),
        },
        shareText: `I just completed ${dayName}'s Sharp Mind challenge! Can you beat my score?`,
        seo: {
          title: `Daily Brain Training - ${dateStr} | Sharp Mind`,
          description: `Today's brain workout features ${formatDecade(primaryDecade)} trivia and puzzles. Keep your mind sharp with our free daily challenges!`,
          keywords: [
            'brain training',
            'daily trivia',
            `${formatDecade(primaryDecade)} trivia`,
            'memory games',
            'cognitive exercises',
            'nostalgia quiz',
          ],
        },
        cacheTag: `daily-${dateStr}`,
        status: 'SCHEDULED',
      },
    });

    console.log(`\nSuccess! Created challenge: ${challenge.title}`);
    console.log(`Slug: ${challenge.slug}`);
    console.log(`Status: ${challenge.status}`);
    console.log(`Games: ${gameIds.length}`);

  } catch (error) {
    console.error('\nError generating content:', error);
    throw error;
  }
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  const { date, force } = parseArgs();
  
  try {
    await generateForDate(date, force);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
