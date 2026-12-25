// Questions of the Movie Match quiz, and what each answer means for the search.

export interface Question {
  id: string;
  text: string;
  options: { label: string; value: string }[];
}

export const CORE_QUESTIONS: Question[] = [
  {
    id: 'genre',
    text: 'What vibe are you looking for?',
    options: [
      { label: 'Action Packed', value: 'action' },
      { label: 'Comedy Gold', value: 'comedy' },
      { label: 'Deep Drama', value: 'drama' },
      { label: 'Sci-Fi Adventure', value: 'sci-fi' },
      { label: 'Romantic', value: 'romance' },
      { label: 'Thrilling', value: 'thriller' },
      { label: 'Animated Fun', value: 'animation' },
    ],
  },
  {
    id: 'time',
    text: 'How much time do you have?',
    options: [
      { label: 'Quick Watch', value: 'quick' },
      { label: 'Standard Length', value: 'standard' },
      { label: 'A Long Story', value: 'long' },
      { label: 'Epic Journey', value: 'epic' },
    ],
  },
  {
    id: 'era',
    text: 'What era of movies?',
    options: [
      { label: 'Classic', value: 'classic' },
      { label: 'Golden Age (80s-90s)', value: 'golden age' },
      { label: 'Modern (00s-10s)', value: 'modern' },
      { label: 'New Releases', value: 'new releases' },
    ],
  },
  {
    id: 'mood',
    text: 'How do you want to feel?',
    options: [
      { label: 'Energetic', value: 'energetic' },
      { label: 'Happy', value: 'happy' },
      { label: 'Intense', value: 'intense' },
      { label: 'Nostalgic', value: 'nostalgic' },
    ],
  },
  {
    id: 'pacing',
    text: 'What pacing do you prefer?',
    options: [
      { label: 'Fast-paced', value: 'fast-paced' },
      { label: 'Standard', value: 'standard' },
      { label: 'Slow-burn', value: 'slow-burn' },
    ],
  },
];

export const DEEP_QUESTIONS: Question[] = [
  { id: 'deep_setting', text: 'Where should the story primarily take place?', options: [{ label: 'Space or Future', value: 'sci-fi' }, { label: 'Real World', value: 'drama' }, { label: 'Fantasy Realm', value: 'fantasy' }, { label: 'Historical Setting', value: 'classic' }] },
  { id: 'deep_protagonist', text: 'What kind of protagonist do you prefer?', options: [{ label: 'Underdog', value: 'happy' }, { label: 'Anti-hero', value: 'dark' }, { label: 'Ensemble Cast', value: 'standard' }, { label: 'Chosen One', value: 'action' }] },
  { id: 'deep_ending', text: 'How do you want it to end?', options: [{ label: 'Neatly Resolved', value: 'happy' }, { label: 'Ambiguous', value: 'thriller' }, { label: 'Twist Ending', value: 'thriller' }, { label: 'Tragic but Beautiful', value: 'drama' }] },
  { id: 'deep_visuals', text: 'What visual style catches your eye?', options: [{ label: 'Bright and Colorful', value: 'happy' }, { label: 'Dark and Gritty', value: 'dark' }, { label: 'Visually Stunning', value: 'sci-fi' }, { label: 'Grounded and Realistic', value: 'drama' }] },
  { id: 'deep_stakes', text: 'What should be at stake?', options: [{ label: 'The Entire World', value: 'action' }, { label: 'Personal Relationships', value: 'romance' }, { label: 'Survival', value: 'thriller' }, { label: 'Discovering the Truth', value: 'drama' }] },
  { id: 'deep_focus', text: 'What should the movie focus on more?', options: [{ label: 'Heart-pumping Action', value: 'action' }, { label: 'Deep Character Study', value: 'drama' }, { label: 'Mind-bending Plot', value: 'sci-fi' }, { label: 'Laughs and Jokes', value: 'comedy' }] },
  { id: 'deep_indie', text: 'Blockbuster or Indie?', options: [{ label: 'Huge Blockbuster', value: 'action' }, { label: 'Hidden Indie Gem', value: 'drama' }, { label: 'Critical Darling', value: 'drama' }, { label: 'Cult Classic', value: 'horror' }] },
  { id: 'deep_suspense', text: 'How do you like your suspense?', options: [{ label: 'Jump Scares', value: 'horror' }, { label: 'Psychological Tension', value: 'thriller' }, { label: 'Action Sequences', value: 'action' }, { label: 'Slow Reveal', value: 'drama' }] },
  { id: 'deep_world', text: 'Which world to explore?', options: [{ label: 'Earth Cityscapes', value: 'action' }, { label: 'Alien Planets', value: 'sci-fi' }, { label: 'Ancient Times', value: 'classic' }, { label: 'Magical Kingdoms', value: 'fantasy' }] },
  { id: 'deep_hero', text: 'Capabilities of the hero?', options: [{ label: 'Superpowered', value: 'sci-fi' }, { label: 'Highly Trained', value: 'action' }, { label: 'Everyday Person', value: 'drama' }, { label: 'Flawed Survivalist', value: 'thriller' }] },
  { id: 'deep_villain', text: 'What makes a great villain?', options: [{ label: 'Relatable Motives', value: 'drama' }, { label: 'Pure Evil', value: 'horror' }, { label: 'Corporate Greed', value: 'thriller' }, { label: 'Comical Buffoon', value: 'comedy' }] },
  { id: 'deep_music', text: 'The ideal soundtrack?', options: [{ label: 'Epic Orchestral', value: 'action' }, { label: 'Pop Anthems', value: 'happy' }, { label: 'Eerie Synths', value: 'sci-fi' }, { label: 'Classical or Jazz', value: 'drama' }] },
  { id: 'deep_humor', text: 'What is your sense of humor?', options: [{ label: 'Slapstick', value: 'comedy' }, { label: 'Dry and Witty', value: 'drama' }, { label: 'Dark Humor', value: 'intense' }, { label: 'Goofy Parody', value: 'comedy' }] },
  { id: 'deep_violence', text: 'Level of action intensity?', options: [{ label: 'Clean and PG-13', value: 'standard' }, { label: 'Gritty and Gory', value: 'intense' }, { label: 'Stylized Violence', value: 'action' }, { label: 'No Violence', value: 'happy' }] },
  { id: 'deep_dialogue', text: 'Dialogue or Action?', options: [{ label: 'Lots of Witty Banter', value: 'comedy' }, { label: 'Deep Monologues', value: 'drama' }, { label: 'Show, Don\'t Tell', value: 'thriller' }, { label: 'Explosions Speaking', value: 'action' }] },
  { id: 'deep_tropes', text: 'Favorite story trope?', options: [{ label: 'Enemies to Lovers', value: 'romance' }, { label: 'The Chosen One', value: 'fantasy' }, { label: 'Whodunit Mystery', value: 'thriller' }, { label: 'Fish out of Water', value: 'comedy' }] },
  { id: 'deep_based_on', text: 'Source material?', options: [{ label: 'Based on a True Story', value: 'drama' }, { label: 'Book Adaptation', value: 'standard' }, { label: 'Comic Book', value: 'action' }, { label: 'Completely Original', value: 'indie' }] },
  { id: 'deep_color', text: 'Dominant color palette?', options: [{ label: 'Neon Cyberpunk', value: 'sci-fi' }, { label: 'Washed-out Muted', value: 'dark' }, { label: 'Warm and Golden', value: 'happy' }, { label: 'Cold Blues', value: 'thriller' }] },
  { id: 'deep_magic', text: 'Level of Magic/Tech?', options: [{ label: 'Hard Sci-Fi', value: 'sci-fi' }, { label: 'High Fantasy Magic', value: 'fantasy' }, { label: 'Slightly Supernatural', value: 'thriller' }, { label: 'Completely Grounded', value: 'drama' }] },
  { id: 'deep_family', text: 'Who are you watching with?', options: [{ label: 'Family Friendly', value: 'animation' }, { label: 'Mature Audiences', value: 'dark' }, { label: 'Date Night', value: 'romance' }, { label: 'Just Me', value: 'standard' }] },
  { id: 'deep_animation', text: 'Animation style preferences?', options: [{ label: 'Classic 2D', value: 'animation' }, { label: 'Cutting-edge 3D', value: 'animation' }, { label: 'Stop Motion', value: 'animation' }, { label: 'Live Action Only', value: 'standard' }] },
  { id: 'deep_tech', text: 'Favorite futuristic setting?', options: [{ label: 'Dystopian AI', value: 'sci-fi' }, { label: 'Utopian Space Trek', value: 'sci-fi' }, { label: 'Cyberpunk Streets', value: 'action' }, { label: 'Not futuristic', value: 'standard' }] },
  { id: 'deep_plot', text: 'Plot structure preference?', options: [{ label: 'Straightforward Linear', value: 'action' }, { label: 'Mind-bending Timeline', value: 'sci-fi' }, { label: 'Multiple Intersecting Stories', value: 'drama' }, { label: 'Anthology format', value: 'indie' }] },
  { id: 'deep_leads', text: 'Number of leading characters?', options: [{ label: 'A Lone Wolf', value: 'action' }, { label: 'A Dynamic Duo', value: 'comedy' }, { label: 'A Love Triangle', value: 'romance' }, { label: 'A Massive Ensemble', value: 'standard' }] },
  { id: 'deep_emotion', text: 'Which emotion do you want to feel?', options: [{ label: 'A good cry', value: 'drama' }, { label: 'Adrenaline rush', value: 'action' }, { label: 'Belly laughs', value: 'comedy' }, { label: 'Paranoia', value: 'thriller' }] },
  { id: 'deep_budget', text: 'You prefer movies that look...', options: [{ label: 'Extremely Expensive', value: 'action' }, { label: 'Rough and Raw', value: 'indie' }, { label: 'Period Accurate', value: 'drama' }, { label: 'Doesn\'t matter', value: 'standard' }] },
  { id: 'deep_subtitles', text: 'Are subtitles okay?', options: [{ label: 'Yes, love foreign films', value: 'drama' }, { label: 'Only if dubbed', value: 'standard' }, { label: 'Prefer English original', value: 'standard' }, { label: 'Any language is fine', value: 'indie' }] },
  { id: 'deep_creatures', text: 'Monsters or Humans?', options: [{ label: 'Giant Monsters', value: 'sci-fi' }, { label: 'Vampires/Zombies', value: 'horror' }, { label: 'Animals/Pets', value: 'happy' }, { label: 'Just humans', value: 'drama' }] },
  { id: 'deep_weather', text: 'Preferred weather setting?', options: [{ label: 'Sunny Beach', value: 'comedy' }, { label: 'Dark and Rainy', value: 'thriller' }, { label: 'Snowy Isolation', value: 'horror' }, { label: 'Outer Space Void', value: 'sci-fi' }] },
  { id: 'deep_sports', text: 'Is sports/competition appealing?', options: [{ label: 'Yes, sports drama', value: 'drama' }, { label: 'Martial Arts Tournament', value: 'action' }, { label: 'E-Sports/Gaming', value: 'sci-fi' }, { label: 'Not really', value: 'standard' }] },
];

export interface Answer {
  id: string;
  value: string;
}

export interface MatchFilters {
  /** Genre every suggestion must have. */
  genre: number | null;
  /** Genres that move a suggestion up, without being required. */
  boosts: number[];
  preferOlder: boolean;
  yearMin: number | null;
  yearMax: number | null;
  runtimeMin: number | null;
  runtimeMax: number | null;
}

const GENRE_IDS: Record<string, number> = {
  action: 28, comedy: 35, drama: 18, horror: 27, 'sci-fi': 878, romance: 10749, thriller: 53, animation: 16, fantasy: 14,
};

// Answers about feeling and pace. They only change the order of the suggestions.
const BOOSTS: Record<string, number[]> = {
  energetic: [28, 12],
  happy: [35, 10751],
  intense: [53, 80],
  dark: [53, 27],
  'fast-paced': [28, 53],
  'slow-burn': [18, 9648],
  indie: [18],
};

const RUNTIMES: Record<string, [number | null, number | null]> = {
  quick: [null, 95], standard: [90, 120], long: [120, 150], epic: [150, null],
};

const ERAS: Record<string, [number, number | null]> = {
  classic: [1950, 1979], 'golden age': [1980, 1999], modern: [2000, 2019], 'new releases': [2020, null],
};

export function buildFilters(answers: Answer[]): MatchFilters {
  const answerTo = (id: string) => answers.find((answer) => answer.id === id)?.value || '';
  const [runtimeMin, runtimeMax] = RUNTIMES[answerTo('time')] || [null, null];
  const [yearMin, yearMax] = ERAS[answerTo('era')] || [null, null];
  const genre = GENRE_IDS[answerTo('genre')] ?? null;
  // Length and era come only from their own questions, so a later answer such as
  // "Standard" pacing can no longer change them.
  const boosts = answers
    .filter(({ id }) => !['genre', 'time', 'era'].includes(id))
    .flatMap(({ value }) => BOOSTS[value] || (GENRE_IDS[value] ? [GENRE_IDS[value]] : []));
  return { genre, boosts, preferOlder: answers.some(({ id, value }) => value === 'nostalgic' || (id !== 'era' && value === 'classic')), yearMin, yearMax, runtimeMin, runtimeMax };
}

/** True when the answer is one of the options we offer. */
export function isKnownAnswer(answer: Answer): boolean {
  return [...CORE_QUESTIONS, ...DEEP_QUESTIONS].some(
    ({ id, options }) => id === answer?.id && options.some(({ value }) => value === answer.value),
  );
}
