import { prisma } from '../src/db/client';

// Constants
const DECADES = ['FIFTIES', 'SIXTIES', 'SEVENTIES', 'EIGHTIES', 'NINETIES'] as const;
const TRIVIA_CATEGORIES = ['music', 'tv', 'movies', 'news', 'products'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type DecadeFocus = 'FIFTIES' | 'SIXTIES' | 'SEVENTIES' | 'EIGHTIES' | 'NINETIES' | 'MIXED';
type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';
type GameType = 'TRIVIA' | 'FILL_BLANK' | 'SEQUENCE' | 'WORD_SEARCH' | 'MEMORY_MATCH';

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

// ============================================================================
// TRIVIA CONTENT - 7 days
// ============================================================================

interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

interface TriviaContent {
  questions: TriviaQuestion[];
}

const TRIVIA_CONTENT: Record<string, TriviaContent> = {
  // Day 1 - EIGHTIES - music
  '2026-02-08': {
    questions: [
      {
        id: 'q-1',
        question: 'Which Michael Jackson album became the best-selling album of all time in 1982?',
        options: ['Off the Wall', 'Thriller', 'Bad', 'Dangerous'],
        correctIndex: 1,
        explanation: 'Thriller sold over 70 million copies worldwide and spawned seven Top 10 singles including "Billie Jean" and "Beat It."',
        points: 10,
      },
      {
        id: 'q-2',
        question: 'What 1983 song by The Police became their biggest hit and won two Grammy Awards?',
        options: ['Roxanne', 'Message in a Bottle', 'Every Breath You Take', 'Don\'t Stand So Close to Me'],
        correctIndex: 2,
        explanation: '"Every Breath You Take" spent eight weeks at #1 and became the biggest song of 1983. Sting later revealed the song was about jealousy and surveillance.',
        points: 10,
      },
      {
        id: 'q-3',
        question: 'Which band performed the first music video ever played on MTV on August 1, 1981?',
        options: ['Duran Duran', 'The Buggles', 'Blondie', 'A Flock of Seagulls'],
        correctIndex: 1,
        explanation: 'The Buggles\' "Video Killed the Radio Star" was prophetically chosen as MTV\'s first video, launching the music video era.',
        points: 10,
      },
      {
        id: 'q-4',
        question: 'What 1985 charity single brought together 45 American artists to raise money for African famine relief?',
        options: ['Do They Know It\'s Christmas?', 'We Are the World', 'That\'s What Friends Are For', 'Hands Across America'],
        correctIndex: 1,
        explanation: '"We Are the World" was written by Michael Jackson and Lionel Richie and recorded in one night. It raised over $63 million for humanitarian aid.',
        points: 10,
      },
      {
        id: 'q-5',
        question: 'Which female artist had hits with "Like a Virgin" and "Material Girl" in 1984-85?',
        options: ['Cyndi Lauper', 'Whitney Houston', 'Madonna', 'Janet Jackson'],
        correctIndex: 2,
        explanation: 'Madonna dominated the mid-80s pop scene and became known as the "Queen of Pop." "Like a Virgin" was the first #1 hit for her.',
        points: 10,
      },
    ],
  },
  // Day 2 - NINETIES - tv
  '2026-02-09': {
    questions: [
      {
        id: 'q-1',
        question: 'What was the name of the coffee shop where the characters hung out in "Friends"?',
        options: ['The Coffee Bean', 'Central Perk', 'Monica\'s Café', 'The Daily Grind'],
        correctIndex: 1,
        explanation: 'Central Perk became iconic, and the orange couch where the gang sat is one of TV\'s most recognizable set pieces.',
        points: 10,
      },
      {
        id: 'q-2',
        question: 'In "Seinfeld," what was Kramer\'s first name?',
        options: ['Kenny', 'Kevin', 'Cosmo', 'Carl'],
        correctIndex: 2,
        explanation: 'Cosmo Kramer\'s first name wasn\'t revealed until Season 6. The character was based on co-creator Larry David\'s real-life neighbor.',
        points: 10,
      },
      {
        id: 'q-3',
        question: 'Which 90s show featured FBI agents Mulder and Scully investigating paranormal cases?',
        options: ['Twin Peaks', 'The X-Files', 'Millennium', 'Dark Skies'],
        correctIndex: 1,
        explanation: 'The X-Files ran from 1993-2002 and popularized the phrase "The truth is out there." It was a cultural phenomenon of the decade.',
        points: 10,
      },
      {
        id: 'q-4',
        question: 'What sitcom featured Tim Allen as a TV show host who was always injuring himself?',
        options: ['Home Improvement', 'The Tim Allen Show', 'Tool Time', 'Last Man Standing'],
        correctIndex: 0,
        explanation: 'Home Improvement ran from 1991-1999. Tim Taylor\'s catchphrase "More power!" and his neighbor Wilson became pop culture staples.',
        points: 10,
      },
      {
        id: 'q-5',
        question: 'Which animated show debuted on Fox in 1989 and became the longest-running American animated program?',
        options: ['Family Guy', 'King of the Hill', 'The Simpsons', 'Futurama'],
        correctIndex: 2,
        explanation: 'The Simpsons started as shorts on The Tracey Ullman Show before getting its own series. "D\'oh!" was added to the Oxford English Dictionary in 2001.',
        points: 10,
      },
    ],
  },
  // Day 3 - FIFTIES - movies
  '2026-02-10': {
    questions: [
      {
        id: 'q-1',
        question: 'Which 1955 film starred James Dean as a troubled teenager and became a symbol of youth rebellion?',
        options: ['East of Eden', 'Rebel Without a Cause', 'Giant', 'The Wild One'],
        correctIndex: 1,
        explanation: 'Rebel Without a Cause defined teen angst for a generation. Tragically, James Dean died in a car crash just weeks before the film\'s release.',
        points: 10,
      },
      {
        id: 'q-2',
        question: 'What actress starred opposite Humphrey Bogart in "Sabrina" (1954)?',
        options: ['Grace Kelly', 'Audrey Hepburn', 'Marilyn Monroe', 'Elizabeth Taylor'],
        correctIndex: 1,
        explanation: 'Audrey Hepburn\'s elegant performance helped cement her status as a fashion icon. The film was remade in 1995 with Harrison Ford.',
        points: 10,
      },
      {
        id: 'q-3',
        question: 'Which 1959 comedy featured Marilyn Monroe, Tony Curtis, and Jack Lemmon?',
        options: ['Gentlemen Prefer Blondes', 'Some Like It Hot', 'The Seven Year Itch', 'Bus Stop'],
        correctIndex: 1,
        explanation: 'Some Like It Hot is often ranked as one of the greatest comedies ever made. The American Film Institute named it the funniest American movie of all time.',
        points: 10,
      },
      {
        id: 'q-4',
        question: 'What epic 1956 film starring Charlton Heston told the story of Moses?',
        options: ['Ben-Hur', 'The Ten Commandments', 'The Robe', 'Samson and Delilah'],
        correctIndex: 1,
        explanation: 'The Ten Commandments was one of the most expensive films ever made at the time and featured groundbreaking special effects for the parting of the Red Sea.',
        points: 10,
      },
      {
        id: 'q-5',
        question: 'Which Alfred Hitchcock film from 1958 is considered one of the greatest films ever made?',
        options: ['Rear Window', 'Vertigo', 'North by Northwest', 'Psycho'],
        correctIndex: 1,
        explanation: 'Vertigo was initially a box office disappointment but has since been recognized as Hitchcock\'s masterpiece. In 2012, it topped Sight & Sound\'s greatest films poll.',
        points: 10,
      },
    ],
  },
  // Day 4 - SIXTIES - news
  '2026-02-11': {
    questions: [
      {
        id: 'q-1',
        question: 'On July 20, 1969, who became the first human to walk on the moon?',
        options: ['Buzz Aldrin', 'Neil Armstrong', 'Michael Collins', 'John Glenn'],
        correctIndex: 1,
        explanation: 'Neil Armstrong\'s first words on the moon, "That\'s one small step for man, one giant leap for mankind," were heard by an estimated 600 million people worldwide.',
        points: 10,
      },
      {
        id: 'q-2',
        question: 'Where was President John F. Kennedy assassinated on November 22, 1963?',
        options: ['Washington D.C.', 'Boston', 'Dallas', 'Los Angeles'],
        correctIndex: 2,
        explanation: 'JFK was shot while riding in a motorcade through Dealey Plaza in Dallas, Texas. The event shocked the nation and remains one of the most analyzed moments in American history.',
        points: 10,
      },
      {
        id: 'q-3',
        question: 'What civil rights leader delivered the "I Have a Dream" speech in 1963?',
        options: ['Malcolm X', 'Martin Luther King Jr.', 'John Lewis', 'Jesse Jackson'],
        correctIndex: 1,
        explanation: 'Dr. King delivered this iconic speech during the March on Washington to a crowd of 250,000. It became a defining moment of the civil rights movement.',
        points: 10,
      },
      {
        id: 'q-4',
        question: 'What music festival in 1969 became a symbol of the counterculture movement?',
        options: ['Monterey Pop Festival', 'Woodstock', 'Isle of Wight', 'Altamont'],
        correctIndex: 1,
        explanation: 'Woodstock attracted over 400,000 people to a dairy farm in upstate New York. The "3 Days of Peace & Music" featured Jimi Hendrix, Janis Joplin, and The Who.',
        points: 10,
      },
      {
        id: 'q-5',
        question: 'The Cuban Missile Crisis of 1962 brought the world to the brink of nuclear war. Who was the Soviet leader?',
        options: ['Leonid Brezhnev', 'Nikita Khrushchev', 'Joseph Stalin', 'Mikhail Gorbachev'],
        correctIndex: 1,
        explanation: 'The 13-day standoff between Kennedy and Khrushchev is considered the closest the Cold War came to escalating into full-scale nuclear war.',
        points: 10,
      },
    ],
  },
  // Day 5 - SEVENTIES - products
  '2026-02-12': {
    questions: [
      {
        id: 'q-1',
        question: 'What handheld electronic game featuring falling geometric pieces was introduced by Milton Bradley in 1978?',
        options: ['Merlin', 'Simon', 'Speak & Spell', 'Microvision'],
        correctIndex: 1,
        explanation: 'Simon became a sensation with its four colored buttons and memory challenge. The game has sold over 30 million units worldwide.',
        points: 10,
      },
      {
        id: 'q-2',
        question: 'What was the name of the first successful home video game console, released by Atari in 1977?',
        options: ['Atari 5200', 'Atari 2600', 'Magnavox Odyssey', 'ColecoVision'],
        correctIndex: 1,
        explanation: 'Originally called the Atari VCS (Video Computer System), the 2600 popularized the use of game cartridges and sold over 30 million units.',
        points: 10,
      },
      {
        id: 'q-3',
        question: 'Which iconic mood-responsive jewelry became a 1970s fad?',
        options: ['Friendship bracelets', 'Mood rings', 'Pet rocks', 'Lava lamps'],
        correctIndex: 1,
        explanation: 'Mood rings contained thermochromic liquid crystals that changed color with body temperature. They were invented in 1975 and sold for $45-$250.',
        points: 10,
      },
      {
        id: 'q-4',
        question: 'What Sony portable music player, introduced in 1979, revolutionized how people listened to music?',
        options: ['Discman', 'Walkman', 'Boombox', 'iPod'],
        correctIndex: 1,
        explanation: 'The Sony Walkman TPS-L2 let people listen to cassette tapes anywhere. It sold over 400 million units and changed music culture forever.',
        points: 10,
      },
      {
        id: 'q-5',
        question: 'What 1970s toy featured a small plastic oven that used a light bulb to bake mini treats?',
        options: ['Snoopy Sno-Cone Machine', 'Easy-Bake Oven', 'Creepy Crawlers', 'Lite-Brite'],
        correctIndex: 1,
        explanation: 'The Easy-Bake Oven was actually invented in 1963 but became hugely popular in the 70s. Over 30 million have been sold since.',
        points: 10,
      },
    ],
  },
  // Day 6 - EIGHTIES - music (cycling back)
  '2026-02-13': {
    questions: [
      {
        id: 'q-1',
        question: 'What 1987 U2 album included the hits "With or Without You" and "I Still Haven\'t Found What I\'m Looking For"?',
        options: ['War', 'The Unforgettable Fire', 'The Joshua Tree', 'Rattle and Hum'],
        correctIndex: 2,
        explanation: 'The Joshua Tree won Album of the Year at the Grammys and made U2 one of the biggest bands in the world.',
        points: 10,
      },
      {
        id: 'q-2',
        question: 'Which 1986 song by Bon Jovi became an anthem for the decade?',
        options: ['You Give Love a Bad Name', 'Livin\' on a Prayer', 'Wanted Dead or Alive', 'Bad Medicine'],
        correctIndex: 1,
        explanation: '"Livin\' on a Prayer" reached #1 and has become one of the most played songs in classic rock radio history. Tommy and Gina became iconic characters.',
        points: 10,
      },
      {
        id: 'q-3',
        question: 'Who sang the 1984 hit "Wake Me Up Before You Go-Go"?',
        options: ['Duran Duran', 'Culture Club', 'Wham!', 'Tears for Fears'],
        correctIndex: 2,
        explanation: 'Wham!, featuring George Michael and Andrew Ridgeley, had this as their first US #1 hit. The "Choose Life" t-shirts from the video became iconic.',
        points: 10,
      },
      {
        id: 'q-4',
        question: 'What Prince album and film shared a name and dominated 1984?',
        options: ['1999', 'Purple Rain', 'Sign o\' the Times', 'Batman'],
        correctIndex: 1,
        explanation: 'Purple Rain spent 24 consecutive weeks at #1 on the Billboard 200 and spawned hits like "When Doves Cry" and "Let\'s Go Crazy."',
        points: 10,
      },
      {
        id: 'q-5',
        question: 'Which hair metal band had hits with "Pour Some Sugar on Me" and "Love Bites"?',
        options: ['Poison', 'Mötley Crüe', 'Def Leppard', 'Whitesnake'],
        correctIndex: 2,
        explanation: 'Def Leppard\'s "Hysteria" album took over 3 years to make and sold over 20 million copies. It produced an unprecedented 7 hit singles.',
        points: 10,
      },
    ],
  },
  // Day 7 - NINETIES - tv (cycling back)
  '2026-02-14': {
    questions: [
      {
        id: 'q-1',
        question: 'What hospital drama premiered in 1994 and launched the career of George Clooney?',
        options: ['Chicago Hope', 'ER', 'Grey\'s Anatomy', 'St. Elsewhere'],
        correctIndex: 1,
        explanation: 'ER was created by Michael Crichton and ran for 15 seasons. Its fast-paced style revolutionized medical dramas.',
        points: 10,
      },
      {
        id: 'q-2',
        question: 'In "The Fresh Prince of Bel-Air," what was the name of Will\'s wealthy uncle?',
        options: ['Uncle Phil', 'Uncle Carlton', 'Uncle Geoffrey', 'Uncle James'],
        correctIndex: 0,
        explanation: 'Philip Banks, played by James Avery, was a Princeton-educated lawyer. The show ran from 1990-1996 and made Will Smith a star.',
        points: 10,
      },
      {
        id: 'q-3',
        question: 'What show featured the catchphrase "How you doin\'?"',
        options: ['Seinfeld', 'Mad About You', 'Friends', 'Frasier'],
        correctIndex: 2,
        explanation: 'Joey Tribbiani\'s signature pickup line became one of the most quoted phrases from Friends. Matt LeBlanc got a spin-off series called "Joey."',
        points: 10,
      },
      {
        id: 'q-4',
        question: 'Which 90s sitcom was set in a Boston bar "where everybody knows your name"?',
        options: ['Cheers', 'Wings', 'Frasier', 'NewsRadio'],
        correctIndex: 0,
        explanation: 'Though Cheers actually started in 1982, it remained hugely popular into the 90s. The finale in 1993 was watched by 93 million viewers.',
        points: 10,
      },
      {
        id: 'q-5',
        question: 'What sci-fi show created by Chris Carter featured the tagline "Trust No One"?',
        options: ['Babylon 5', 'The X-Files', 'Star Trek: Deep Space Nine', 'Sliders'],
        correctIndex: 1,
        explanation: '"Trust No One" and "The Truth Is Out There" became cultural touchstones of 90s paranoia. The show influenced countless sci-fi series that followed.',
        points: 10,
      },
    ],
  },
};

// ============================================================================
// FILL_BLANK CONTENT - 7 days
// ============================================================================

interface FillBlankPhrase {
  id: string;
  before: string;
  blank: string;
  after: string;
  hint: string;
  acceptableAnswers: string[];
  points: number;
}

interface FillBlankContent {
  phrases: FillBlankPhrase[];
}

const FILL_BLANK_CONTENT: Record<string, FillBlankContent> = {
  '2026-02-08': {
    phrases: [
      { id: 'fb-1', before: "I want my ", blank: "MTV", after: "!", hint: "1980s cable channel slogan", acceptableAnswers: ["MTV", "mtv"], points: 10 },
      { id: 'fb-2', before: "Where's the ", blank: "beef", after: "?", hint: "1984 Wendy's commercial", acceptableAnswers: ["beef", "Beef"], points: 10 },
      { id: 'fb-3', before: "Just Do ", blank: "It", after: ".", hint: "Nike's famous slogan from 1988", acceptableAnswers: ["It", "it", "IT"], points: 10 },
      { id: 'fb-4', before: "I'll be ", blank: "back", after: ".", hint: "Arnold Schwarzenegger in The Terminator", acceptableAnswers: ["back", "Back"], points: 10 },
      { id: 'fb-5', before: "Here's ", blank: "Johnny", after: "!", hint: "Jack Nicholson in The Shining", acceptableAnswers: ["Johnny", "johnny", "JOHNNY"], points: 10 },
    ],
  },
  '2026-02-09': {
    phrases: [
      { id: 'fb-1', before: "No soup for ", blank: "you", after: "!", hint: "Seinfeld's Soup Nazi", acceptableAnswers: ["you", "You", "YOU"], points: 10 },
      { id: 'fb-2', before: "How ", blank: "rude", after: "!", hint: "Stephanie Tanner on Full House", acceptableAnswers: ["rude", "Rude", "RUDE"], points: 10 },
      { id: 'fb-3', before: "I'm the king of the ", blank: "world", after: "!", hint: "Leonardo DiCaprio in Titanic", acceptableAnswers: ["world", "World", "WORLD"], points: 10 },
      { id: 'fb-4', before: "You can't handle the ", blank: "truth", after: "!", hint: "Jack Nicholson in A Few Good Men", acceptableAnswers: ["truth", "Truth", "TRUTH"], points: 10 },
      { id: 'fb-5', before: "Life is like a box of ", blank: "chocolates", after: ".", hint: "Forrest Gump's mama always said", acceptableAnswers: ["chocolates", "Chocolates", "chocolate"], points: 10 },
    ],
  },
  '2026-02-10': {
    phrases: [
      { id: 'fb-1', before: "Here's looking at you, ", blank: "kid", after: ".", hint: "Humphrey Bogart in Casablanca", acceptableAnswers: ["kid", "Kid", "KID"], points: 10 },
      { id: 'fb-2', before: "I coulda been a ", blank: "contender", after: ".", hint: "Marlon Brando in On the Waterfront", acceptableAnswers: ["contender", "Contender"], points: 10 },
      { id: 'fb-3', before: "Make him an offer he can't ", blank: "refuse", after: ".", hint: "The Godfather (1972)", acceptableAnswers: ["refuse", "Refuse"], points: 10 },
      { id: 'fb-4', before: "Frankly, my dear, I don't give a ", blank: "damn", after: ".", hint: "Gone with the Wind ending", acceptableAnswers: ["damn", "Damn", "DAMN"], points: 10 },
      { id: 'fb-5', before: "There's no place like ", blank: "home", after: ".", hint: "Dorothy clicks her ruby slippers", acceptableAnswers: ["home", "Home", "HOME"], points: 10 },
    ],
  },
  '2026-02-11': {
    phrases: [
      { id: 'fb-1', before: "Ask not what your country can do for you, ask what you can do for your ", blank: "country", after: ".", hint: "JFK's 1961 inaugural address", acceptableAnswers: ["country", "Country"], points: 10 },
      { id: 'fb-2', before: "I have a ", blank: "dream", after: ".", hint: "MLK's 1963 speech", acceptableAnswers: ["dream", "Dream", "DREAM"], points: 10 },
      { id: 'fb-3', before: "That's one small step for man, one giant leap for ", blank: "mankind", after: ".", hint: "First words on the moon", acceptableAnswers: ["mankind", "Mankind", "man kind"], points: 10 },
      { id: 'fb-4', before: "Here's ", blank: "Johnny", after: "!", hint: "Ed McMahon introducing Carson", acceptableAnswers: ["Johnny", "johnny", "JOHNNY"], points: 10 },
      { id: 'fb-5', before: "Good night and good ", blank: "luck", after: ".", hint: "Edward R. Murrow's sign-off", acceptableAnswers: ["luck", "Luck", "LUCK"], points: 10 },
    ],
  },
  '2026-02-12': {
    phrases: [
      { id: 'fb-1', before: "Have a Coke and a ", blank: "smile", after: ".", hint: "1970s Coca-Cola slogan", acceptableAnswers: ["smile", "Smile", "SMILE"], points: 10 },
      { id: 'fb-2', before: "You deserve a break ", blank: "today", after: ".", hint: "McDonald's classic jingle", acceptableAnswers: ["today", "Today", "TODAY"], points: 10 },
      { id: 'fb-3', before: "I'd like to buy the world a ", blank: "Coke", after: ".", hint: "1971 Coca-Cola commercial", acceptableAnswers: ["Coke", "coke", "COKE"], points: 10 },
      { id: 'fb-4', before: "Plop, plop, fizz, fizz, oh what a relief it ", blank: "is", after: "!", hint: "Alka-Seltzer jingle", acceptableAnswers: ["is", "Is", "IS"], points: 10 },
      { id: 'fb-5', before: "My bologna has a first name, it's ", blank: "Oscar", after: ".", hint: "Oscar Mayer jingle", acceptableAnswers: ["Oscar", "oscar", "OSCAR"], points: 10 },
    ],
  },
  '2026-02-13': {
    phrases: [
      { id: 'fb-1', before: "Bueller? ", blank: "Bueller", after: "?", hint: "Teacher taking attendance", acceptableAnswers: ["Bueller", "bueller", "BUELLER"], points: 10 },
      { id: 'fb-2', before: "Nobody puts Baby in a ", blank: "corner", after: ".", hint: "Patrick Swayze in Dirty Dancing", acceptableAnswers: ["corner", "Corner", "CORNER"], points: 10 },
      { id: 'fb-3', before: "I feel the need... the need for ", blank: "speed", after: "!", hint: "Top Gun's Maverick and Goose", acceptableAnswers: ["speed", "Speed", "SPEED"], points: 10 },
      { id: 'fb-4', before: "E.T. phone ", blank: "home", after: ".", hint: "Steven Spielberg's alien friend", acceptableAnswers: ["home", "Home", "HOME"], points: 10 },
      { id: 'fb-5', before: "Wax on, wax ", blank: "off", after: ".", hint: "Mr. Miyagi's training method", acceptableAnswers: ["off", "Off", "OFF"], points: 10 },
    ],
  },
  '2026-02-14': {
    phrases: [
      { id: 'fb-1', before: "You had me at ", blank: "hello", after: ".", hint: "Renée Zellweger in Jerry Maguire", acceptableAnswers: ["hello", "Hello", "HELLO"], points: 10 },
      { id: 'fb-2', before: "Show me the ", blank: "money", after: "!", hint: "Cuba Gooding Jr.'s demand", acceptableAnswers: ["money", "Money", "MONEY"], points: 10 },
      { id: 'fb-3', before: "As if!", blank: "", after: "", hint: "Alicia Silverstone in Clueless", acceptableAnswers: ["", " "], points: 10 },
      { id: 'fb-4', before: "I see ", blank: "dead", after: " people.", hint: "The Sixth Sense revelation", acceptableAnswers: ["dead", "Dead", "DEAD"], points: 10 },
      { id: 'fb-5', before: "Run, ", blank: "Forrest", after: ", run!", hint: "Jenny's advice", acceptableAnswers: ["Forrest", "forrest", "FORREST"], points: 10 },
    ],
  },
};

// ============================================================================
// SEQUENCE CONTENT - 7 days
// ============================================================================

interface SequenceItem {
  id: string;
  text: string;
  year: number;
}

interface SequenceContent {
  items: SequenceItem[];
  instruction: string;
}

const SEQUENCE_CONTENT: Record<string, SequenceContent> = {
  '2026-02-08': {
    instruction: 'Put these 1980s events in chronological order',
    items: [
      { id: 'seq-1', text: 'MTV launches', year: 1981 },
      { id: 'seq-2', text: 'Michael Jackson releases "Thriller"', year: 1982 },
      { id: 'seq-3', text: 'Apple Macintosh introduced', year: 1984 },
      { id: 'seq-4', text: 'Live Aid concerts held', year: 1985 },
      { id: 'seq-5', text: 'Chernobyl disaster', year: 1986 },
      { id: 'seq-6', text: 'Berlin Wall falls', year: 1989 },
    ],
  },
  '2026-02-09': {
    instruction: 'Put these 1990s TV show premieres in chronological order',
    items: [
      { id: 'seq-1', text: 'The Simpsons debuts as a series', year: 1989 },
      { id: 'seq-2', text: 'Seinfeld premieres', year: 1990 },
      { id: 'seq-3', text: 'The X-Files premieres', year: 1993 },
      { id: 'seq-4', text: 'Friends premieres', year: 1994 },
      { id: 'seq-5', text: 'Buffy the Vampire Slayer premieres', year: 1997 },
      { id: 'seq-6', text: 'The Sopranos premieres', year: 1999 },
    ],
  },
  '2026-02-10': {
    instruction: 'Put these classic 1950s movies in order of release',
    items: [
      { id: 'seq-1', text: 'Singin\' in the Rain', year: 1952 },
      { id: 'seq-2', text: 'Roman Holiday', year: 1953 },
      { id: 'seq-3', text: 'Rear Window', year: 1954 },
      { id: 'seq-4', text: 'Rebel Without a Cause', year: 1955 },
      { id: 'seq-5', text: 'The Ten Commandments', year: 1956 },
      { id: 'seq-6', text: 'Vertigo', year: 1958 },
    ],
  },
  '2026-02-11': {
    instruction: 'Put these 1960s events in chronological order',
    items: [
      { id: 'seq-1', text: 'JFK inaugurated as President', year: 1961 },
      { id: 'seq-2', text: 'Cuban Missile Crisis', year: 1962 },
      { id: 'seq-3', text: 'JFK assassination', year: 1963 },
      { id: 'seq-4', text: 'Civil Rights Act signed', year: 1964 },
      { id: 'seq-5', text: 'First Super Bowl played', year: 1967 },
      { id: 'seq-6', text: 'Moon landing', year: 1969 },
    ],
  },
  '2026-02-12': {
    instruction: 'Put these 1970s product launches in chronological order',
    items: [
      { id: 'seq-1', text: 'Email invented', year: 1971 },
      { id: 'seq-2', text: 'First mobile phone call', year: 1973 },
      { id: 'seq-3', text: 'Mood rings become a fad', year: 1975 },
      { id: 'seq-4', text: 'Apple Computer founded', year: 1976 },
      { id: 'seq-5', text: 'Atari 2600 released', year: 1977 },
      { id: 'seq-6', text: 'Sony Walkman introduced', year: 1979 },
    ],
  },
  '2026-02-13': {
    instruction: 'Put these 1980s movie releases in chronological order',
    items: [
      { id: 'seq-1', text: 'The Empire Strikes Back', year: 1980 },
      { id: 'seq-2', text: 'E.T. the Extra-Terrestrial', year: 1982 },
      { id: 'seq-3', text: 'Ghostbusters', year: 1984 },
      { id: 'seq-4', text: 'Back to the Future', year: 1985 },
      { id: 'seq-5', text: 'Top Gun', year: 1986 },
      { id: 'seq-6', text: 'Rain Man', year: 1988 },
    ],
  },
  '2026-02-14': {
    instruction: 'Put these 1990s cultural moments in chronological order',
    items: [
      { id: 'seq-1', text: 'Nirvana releases "Nevermind"', year: 1991 },
      { id: 'seq-2', text: 'Jurassic Park released', year: 1993 },
      { id: 'seq-3', text: 'OJ Simpson car chase', year: 1994 },
      { id: 'seq-4', text: 'Princess Diana dies', year: 1997 },
      { id: 'seq-5', text: 'Titanic becomes highest-grossing film', year: 1998 },
      { id: 'seq-6', text: 'Y2K fears reach peak', year: 1999 },
    ],
  },
};

// ============================================================================
// MEMORY_MATCH CONTENT - 7 days
// ============================================================================

interface MemoryPair {
  id: string;
  type: 'text';
  itemA: string;
  itemB: string;
  category: string;
}

interface MemoryMatchContent {
  pairs: MemoryPair[];
  gridSize: { rows: number; cols: number };
}

const MEMORY_MATCH_CONTENT: Record<string, MemoryMatchContent> = {
  '2026-02-08': {
    pairs: [
      { id: 'mm-1', type: 'text', itemA: 'Knight Rider', itemB: 'KITT the talking car', category: '80s TV Shows' },
      { id: 'mm-2', type: 'text', itemA: 'The A-Team', itemB: 'I love it when a plan comes together', category: '80s TV Shows' },
      { id: 'mm-3', type: 'text', itemA: 'Miami Vice', itemB: 'Crockett and Tubbs', category: '80s TV Shows' },
      { id: 'mm-4', type: 'text', itemA: 'Cheers', itemB: 'Where everybody knows your name', category: '80s TV Shows' },
      { id: 'mm-5', type: 'text', itemA: 'Dallas', itemB: 'Who shot J.R.?', category: '80s TV Shows' },
      { id: 'mm-6', type: 'text', itemA: 'Magnum P.I.', itemB: 'Tom Selleck\'s mustache', category: '80s TV Shows' },
      { id: 'mm-7', type: 'text', itemA: 'The Cosby Show', itemB: 'Huxtable family', category: '80s TV Shows' },
      { id: 'mm-8', type: 'text', itemA: 'Family Ties', itemB: 'Alex P. Keaton', category: '80s TV Shows' },
    ],
    gridSize: { rows: 4, cols: 4 },
  },
  '2026-02-09': {
    pairs: [
      { id: 'mm-1', type: 'text', itemA: 'Friends', itemB: 'Central Perk coffee shop', category: '90s TV Shows' },
      { id: 'mm-2', type: 'text', itemA: 'Seinfeld', itemB: 'Show about nothing', category: '90s TV Shows' },
      { id: 'mm-3', type: 'text', itemA: 'The Fresh Prince', itemB: 'Will Smith from West Philly', category: '90s TV Shows' },
      { id: 'mm-4', type: 'text', itemA: 'Home Improvement', itemB: 'More power!', category: '90s TV Shows' },
      { id: 'mm-5', type: 'text', itemA: 'Full House', itemB: 'You got it, dude!', category: '90s TV Shows' },
      { id: 'mm-6', type: 'text', itemA: 'Boy Meets World', itemB: 'Cory and Topanga', category: '90s TV Shows' },
      { id: 'mm-7', type: 'text', itemA: 'The X-Files', itemB: 'The truth is out there', category: '90s TV Shows' },
      { id: 'mm-8', type: 'text', itemA: 'ER', itemB: 'Dr. Doug Ross', category: '90s TV Shows' },
    ],
    gridSize: { rows: 4, cols: 4 },
  },
  '2026-02-10': {
    pairs: [
      { id: 'mm-1', type: 'text', itemA: 'I Love Lucy', itemB: 'Lucy and Ethel at the chocolate factory', category: '50s TV Shows' },
      { id: 'mm-2', type: 'text', itemA: 'The Honeymooners', itemB: 'To the moon, Alice!', category: '50s TV Shows' },
      { id: 'mm-3', type: 'text', itemA: 'Leave It to Beaver', itemB: 'Ward and June Cleaver', category: '50s TV Shows' },
      { id: 'mm-4', type: 'text', itemA: 'Father Knows Best', itemB: 'The Anderson family', category: '50s TV Shows' },
      { id: 'mm-5', type: 'text', itemA: 'The Ed Sullivan Show', itemB: 'Really big shew!', category: '50s TV Shows' },
      { id: 'mm-6', type: 'text', itemA: 'Gunsmoke', itemB: 'Marshal Matt Dillon', category: '50s TV Shows' },
      { id: 'mm-7', type: 'text', itemA: 'Dragnet', itemB: 'Just the facts, ma\'am', category: '50s TV Shows' },
      { id: 'mm-8', type: 'text', itemA: 'The Twilight Zone', itemB: 'Submitted for your approval', category: '50s TV Shows' },
    ],
    gridSize: { rows: 4, cols: 4 },
  },
  '2026-02-11': {
    pairs: [
      { id: 'mm-1', type: 'text', itemA: 'The Beatles', itemB: 'Ed Sullivan debut 1964', category: '60s Music' },
      { id: 'mm-2', type: 'text', itemA: 'The Beach Boys', itemB: 'Surfin\' USA', category: '60s Music' },
      { id: 'mm-3', type: 'text', itemA: 'The Supremes', itemB: 'Stop! In the Name of Love', category: '60s Music' },
      { id: 'mm-4', type: 'text', itemA: 'The Rolling Stones', itemB: '(I Can\'t Get No) Satisfaction', category: '60s Music' },
      { id: 'mm-5', type: 'text', itemA: 'Jimi Hendrix', itemB: 'Purple Haze', category: '60s Music' },
      { id: 'mm-6', type: 'text', itemA: 'Simon & Garfunkel', itemB: 'The Sound of Silence', category: '60s Music' },
      { id: 'mm-7', type: 'text', itemA: 'The Doors', itemB: 'Light My Fire', category: '60s Music' },
      { id: 'mm-8', type: 'text', itemA: 'Aretha Franklin', itemB: 'R-E-S-P-E-C-T', category: '60s Music' },
    ],
    gridSize: { rows: 4, cols: 4 },
  },
  '2026-02-12': {
    pairs: [
      { id: 'mm-1', type: 'text', itemA: 'Bee Gees', itemB: 'Stayin\' Alive', category: '70s Music' },
      { id: 'mm-2', type: 'text', itemA: 'ABBA', itemB: 'Dancing Queen', category: '70s Music' },
      { id: 'mm-3', type: 'text', itemA: 'Donna Summer', itemB: 'Last Dance', category: '70s Music' },
      { id: 'mm-4', type: 'text', itemA: 'Fleetwood Mac', itemB: 'Rumours album', category: '70s Music' },
      { id: 'mm-5', type: 'text', itemA: 'Eagles', itemB: 'Hotel California', category: '70s Music' },
      { id: 'mm-6', type: 'text', itemA: 'Queen', itemB: 'Bohemian Rhapsody', category: '70s Music' },
      { id: 'mm-7', type: 'text', itemA: 'Led Zeppelin', itemB: 'Stairway to Heaven', category: '70s Music' },
      { id: 'mm-8', type: 'text', itemA: 'Earth, Wind & Fire', itemB: 'September', category: '70s Music' },
    ],
    gridSize: { rows: 4, cols: 4 },
  },
  '2026-02-13': {
    pairs: [
      { id: 'mm-1', type: 'text', itemA: 'Ghostbusters', itemB: 'Who you gonna call?', category: '80s Movies' },
      { id: 'mm-2', type: 'text', itemA: 'The Breakfast Club', itemB: 'Don\'t you forget about me', category: '80s Movies' },
      { id: 'mm-3', type: 'text', itemA: 'Ferris Bueller\'s Day Off', itemB: 'Life moves pretty fast', category: '80s Movies' },
      { id: 'mm-4', type: 'text', itemA: 'Back to the Future', itemB: 'Great Scott!', category: '80s Movies' },
      { id: 'mm-5', type: 'text', itemA: 'E.T.', itemB: 'Phone home', category: '80s Movies' },
      { id: 'mm-6', type: 'text', itemA: 'The Princess Bride', itemB: 'As you wish', category: '80s Movies' },
      { id: 'mm-7', type: 'text', itemA: 'Dirty Dancing', itemB: 'Nobody puts Baby in a corner', category: '80s Movies' },
      { id: 'mm-8', type: 'text', itemA: 'Top Gun', itemB: 'I feel the need for speed', category: '80s Movies' },
    ],
    gridSize: { rows: 4, cols: 4 },
  },
  '2026-02-14': {
    pairs: [
      { id: 'mm-1', type: 'text', itemA: 'Titanic', itemB: 'I\'m the king of the world!', category: '90s Movies' },
      { id: 'mm-2', type: 'text', itemA: 'Forrest Gump', itemB: 'Life is like a box of chocolates', category: '90s Movies' },
      { id: 'mm-3', type: 'text', itemA: 'The Matrix', itemB: 'Red pill or blue pill', category: '90s Movies' },
      { id: 'mm-4', type: 'text', itemA: 'Jerry Maguire', itemB: 'Show me the money!', category: '90s Movies' },
      { id: 'mm-5', type: 'text', itemA: 'The Lion King', itemB: 'Hakuna Matata', category: '90s Movies' },
      { id: 'mm-6', type: 'text', itemA: 'Home Alone', itemB: 'Kevin McCallister', category: '90s Movies' },
      { id: 'mm-7', type: 'text', itemA: 'Clueless', itemB: 'As if!', category: '90s Movies' },
      { id: 'mm-8', type: 'text', itemA: 'The Sixth Sense', itemB: 'I see dead people', category: '90s Movies' },
    ],
    gridSize: { rows: 4, cols: 4 },
  },
};

// ============================================================================
// WORD_SEARCH CONTENT - 7 days
// ============================================================================

interface WordSearchWord {
  word: string;
  hint: string;
  startRow: number;
  startCol: number;
  direction: 'horizontal' | 'vertical' | 'diagonal';
}

interface WordSearchContent {
  grid: string[][];
  words: WordSearchWord[];
  theme: string;
}

// Helper function to generate word search grid
function generateWordSearchGrid(words: { word: string; hint: string }[], size: number): WordSearchContent {
  const grid: string[][] = Array(size).fill(null).map(() => Array(size).fill(''));
  const placedWords: WordSearchWord[] = [];
  const directions: Array<'horizontal' | 'vertical' | 'diagonal'> = ['horizontal', 'vertical', 'diagonal'];
  
  for (const wordObj of words) {
    const word = wordObj.word.toUpperCase();
    let placed = false;
    let attempts = 0;
    
    while (!placed && attempts < 100) {
      const direction = directions[Math.floor(Math.random() * directions.length)];
      let startRow: number, startCol: number;
      
      switch (direction) {
        case 'horizontal':
          startRow = Math.floor(Math.random() * size);
          startCol = Math.floor(Math.random() * (size - word.length + 1));
          break;
        case 'vertical':
          startRow = Math.floor(Math.random() * (size - word.length + 1));
          startCol = Math.floor(Math.random() * size);
          break;
        case 'diagonal':
          startRow = Math.floor(Math.random() * (size - word.length + 1));
          startCol = Math.floor(Math.random() * (size - word.length + 1));
          break;
      }
      
      // Check if word can be placed
      let canPlace = true;
      for (let i = 0; i < word.length; i++) {
        let row = startRow;
        let col = startCol;
        
        switch (direction) {
          case 'horizontal': col += i; break;
          case 'vertical': row += i; break;
          case 'diagonal': row += i; col += i; break;
        }
        
        if (grid[row][col] !== '' && grid[row][col] !== word[i]) {
          canPlace = false;
          break;
        }
      }
      
      if (canPlace) {
        // Place the word
        for (let i = 0; i < word.length; i++) {
          let row = startRow;
          let col = startCol;
          
          switch (direction) {
            case 'horizontal': col += i; break;
            case 'vertical': row += i; break;
            case 'diagonal': row += i; col += i; break;
          }
          
          grid[row][col] = word[i];
        }
        
        placedWords.push({
          word,
          hint: wordObj.hint,
          startRow,
          startCol,
          direction,
        });
        placed = true;
      }
      
      attempts++;
    }
  }
  
  // Fill empty cells with random letters
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (grid[row][col] === '') {
        grid[row][col] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
  }
  
  return { grid, words: placedWords, theme: '' };
}

const WORD_SEARCH_WORDS: Record<string, { words: { word: string; hint: string }[]; theme: string }> = {
  '2026-02-08': {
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
  '2026-02-09': {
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
  '2026-02-10': {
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
  '2026-02-11': {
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
  '2026-02-12': {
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
  '2026-02-13': {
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
  '2026-02-14': {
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
};

// Generate word search content for each day
const WORD_SEARCH_CONTENT: Record<string, WordSearchContent> = {};
for (const [date, data] of Object.entries(WORD_SEARCH_WORDS)) {
  const content = generateWordSearchGrid(data.words, 12);
  content.theme = data.theme;
  WORD_SEARCH_CONTENT[date] = content;
}

// ============================================================================
// MAIN SEED FUNCTION
// ============================================================================

async function seedInitialContent(): Promise<void> {
  console.log('Sharp Mind Initial Content Seeder');
  console.log('==================================\n');

  const startDate = new Date('2026-02-08');
  const dates: string[] = [];
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    dates.push(date.toISOString().split('T')[0]);
  }

  console.log('Generating content for dates:', dates.join(', '), '\n');

  let challengesCreated = 0;
  let gamesCreated = 0;

  for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
    const dateStr = dates[dayIndex];
    const date = new Date(dateStr);
    const dayOfYear = getDayOfYear(date);
    const primaryDecade = DECADES[dayOfYear % DECADES.length];
    const triviaCategory = TRIVIA_CATEGORIES[dayOfYear % TRIVIA_CATEGORIES.length];
    const dayName = DAY_NAMES[date.getDay()];

    console.log(`\n📅 Day ${dayIndex + 1}: ${dateStr} (${dayName})`);
    console.log(`   Decade: ${primaryDecade}, Category: ${triviaCategory}`);

    // Check if already exists
    const existing = await prisma.dailyChallenge.findUnique({
      where: { slug: dateStr },
    });

    if (existing) {
      console.log(`   ⏭️  Already exists, skipping...`);
      continue;
    }

    const gameIds: string[] = [];

    try {
      // 1. Create Trivia Game (Featured)
      console.log('   Creating Trivia game...');
      const triviaGame = await prisma.game.create({
        data: {
          type: 'TRIVIA',
          decade: primaryDecade as DecadeFocus,
          difficulty: 'MEDIUM',
          title: `${formatDecade(primaryDecade)} ${capitalizeFirst(triviaCategory)} Trivia`,
          description: `Test your knowledge of ${formatDecade(primaryDecade)} ${triviaCategory} with these nostalgic questions!`,
          timeLimit: 120,
          maxScore: 50,
          passingScore: 30,
          excellentScore: 45,
          content: TRIVIA_CONTENT[dateStr],
          resultMessages: {
            excellent: 'Outstanding! You really know your stuff!',
            good: 'Great job! Your memory is sharp!',
            needsWork: 'Keep trying! These memories will come back to you.',
          },
        },
      });
      gameIds.push(triviaGame.id);
      gamesCreated++;

      // 2. Create Fill-in-the-Blank Game
      console.log('   Creating Fill-in-the-Blank game...');
      const fillBlankGame = await prisma.game.create({
        data: {
          type: 'FILL_BLANK',
          decade: primaryDecade as DecadeFocus,
          difficulty: 'EASY',
          title: `Complete the Famous Quote`,
          description: `Fill in the missing words from these iconic catchphrases and quotes!`,
          timeLimit: 90,
          maxScore: 50,
          passingScore: 30,
          excellentScore: 45,
          content: FILL_BLANK_CONTENT[dateStr],
          resultMessages: {
            excellent: 'Word perfect! You remember every line!',
            good: 'Nice work! These phrases are coming back to you!',
            needsWork: 'These classics will stick with you - try again!',
          },
        },
      });
      gameIds.push(fillBlankGame.id);
      gamesCreated++;

      // 3. Create Sequence Game
      console.log('   Creating Sequence game...');
      const sequenceGame = await prisma.game.create({
        data: {
          type: 'SEQUENCE',
          decade: primaryDecade as DecadeFocus,
          difficulty: 'MEDIUM',
          title: `Put Events in Order`,
          description: `Can you arrange these historical moments in the correct chronological order?`,
          timeLimit: 90,
          maxScore: 60,
          passingScore: 36,
          excellentScore: 54,
          content: SEQUENCE_CONTENT[dateStr],
          resultMessages: {
            excellent: 'Perfect timeline! Your memory of these events is impressive!',
            good: 'Good sequencing! You remember most of these moments!',
            needsWork: 'History can be tricky - give it another shot!',
          },
        },
      });
      gameIds.push(sequenceGame.id);
      gamesCreated++;

      // 4. Create Word Search Game
      console.log('   Creating Word Search game...');
      const wordSearchGame = await prisma.game.create({
        data: {
          type: 'WORD_SEARCH',
          decade: 'MIXED',
          difficulty: 'EASY',
          title: WORD_SEARCH_CONTENT[dateStr].theme,
          description: `Find all the hidden words related to ${WORD_SEARCH_CONTENT[dateStr].theme}!`,
          timeLimit: 180,
          maxScore: 80,
          passingScore: 48,
          excellentScore: 72,
          content: WORD_SEARCH_CONTENT[dateStr],
          resultMessages: {
            excellent: 'Eagle eyes! You found them all!',
            good: 'Sharp searching! You found most of them!',
            needsWork: 'Keep looking - these words are hiding in plain sight!',
          },
        },
      });
      gameIds.push(wordSearchGame.id);
      gamesCreated++;

      // 5. Create Memory Match Game
      console.log('   Creating Memory Match game...');
      const memoryMatchGame = await prisma.game.create({
        data: {
          type: 'MEMORY_MATCH',
          decade: primaryDecade as DecadeFocus,
          difficulty: 'MEDIUM',
          title: `${formatDecade(primaryDecade)} Memory Match`,
          description: `Match the pairs of ${formatDecade(primaryDecade)} icons and their famous associations!`,
          timeLimit: 120,
          maxScore: 80,
          passingScore: 48,
          excellentScore: 72,
          content: MEMORY_MATCH_CONTENT[dateStr],
          resultMessages: {
            excellent: 'Perfect memory! You matched them all beautifully!',
            good: 'Great matching! Your memory is working well!',
            needsWork: 'Keep practicing - your memory will sharpen!',
          },
        },
      });
      gameIds.push(memoryMatchGame.id);
      gamesCreated++;

      // Create the Daily Challenge
      console.log('   Creating Daily Challenge...');
      await prisma.dailyChallenge.create({
        data: {
          publishDate: date,
          slug: dateStr,
          title: `${dayName}'s Mind Workout`,
          subtitle: `Featuring ${formatDecade(primaryDecade)} ${capitalizeFirst(triviaCategory)}`,
          featuredGameId: triviaGame.id,
          games: {
            connect: gameIds.map((id) => ({ id })),
          },
          shareText: `I just completed ${dayName}'s Sharp Mind challenge! Can you beat my score? 🧠`,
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

      challengesCreated++;
      console.log(`   ✅ Created challenge with ${gameIds.length} games`);

    } catch (error) {
      console.error(`   ❌ Failed to create content for ${dateStr}:`, error);
      throw error;
    }
  }

  console.log('\n==================================');
  console.log('✅ Seeding Complete!');
  console.log(`   Challenges created: ${challengesCreated}`);
  console.log(`   Games created: ${gamesCreated}`);
}

// Verification function
async function verifyContent(): Promise<void> {
  console.log('\n📊 Verification');
  console.log('================');

  const challenges = await prisma.dailyChallenge.findMany({
    where: {
      publishDate: {
        gte: new Date('2026-02-08'),
        lte: new Date('2026-02-14'),
      },
    },
    include: {
      games: true,
      featuredGame: true,
    },
    orderBy: {
      publishDate: 'asc',
    },
  });

  console.log(`\nFound ${challenges.length} challenges:\n`);

  for (const challenge of challenges) {
    console.log(`📅 ${challenge.slug}: ${challenge.title}`);
    console.log(`   Subtitle: ${challenge.subtitle}`);
    console.log(`   Featured: ${challenge.featuredGame.type} - ${challenge.featuredGame.title}`);
    console.log(`   Games (${challenge.games.length}):`);
    for (const game of challenge.games) {
      console.log(`     - ${game.type}: ${game.title} (${game.difficulty})`);
    }
    console.log('');
  }

  const totalGames = await prisma.game.count();
  console.log(`Total games in database: ${totalGames}`);
}

// Main execution
async function main(): Promise<void> {
  try {
    await seedInitialContent();
    await verifyContent();
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
