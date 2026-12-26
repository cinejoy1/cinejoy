import type { MovieList } from '../types.ts';

export default {
  slug: 'nick-reiner-movies-tv-shows',
  category: 'people',
  // Waiting for the owner's decision. See PHASE_2_5_OWNER_DECISIONS.md, number 3.
  status: 'review',
  title: 'Nick Reiner: The Confirmed Film Credit',
  metaTitle: 'Nick Reiner Movies and TV Shows: What Is Confirmed',
  metaDescription: 'Nick Reiner has one produced film as a writer: Being Charlie, directed by Rob Reiner. This page explains that credit and clears up a common mix-up.',
  focusKeyword: 'Nick Reiner movies',
  keywords: ['Nick Reiner', 'Being Charlie', 'Rob Reiner'],
  coverImage: '/img/lists/1/nick-reiner-movies.webp',
  shortDescription: 'One film, as a co-writer. A short page, because the list of confirmed credits is short.',
  personId: 1612473,
  introduction: `
<p>Many pages mix up Nick Reiner's work with that of his father, the director Rob Reiner. This page lists only what is credited to Nick Reiner himself: one feature film, which he co-wrote. We found no confirmed credits for TV series.</p>
`,
  conclusion: `
<h2>About Being Charlie</h2>
<p>The film follows Charlie, who is 18, leaves a treatment center and is sent to another one by his parents, while his father runs for office. Nick Reiner wrote it with Matt Elisofon. Nick and Rob Reiner told NPR in 2016 that it draws on their own lives. Rob Reiner directed, and Nick Robinson plays Charlie.</p>
<h2>A note on the news</h2>
<p>Rob Reiner and Michele Singer Reiner were killed in December 2025. Nick Reiner is charged with their murder. He has pleaded not guilty, and no court has found him guilty. This page is about film credits only. For the case, please follow established news sources.</p>
`,
  movies: [
    { id: 358895, title: 'Being Charlie (2015)', note: "Co-writer, with Matt Elisofon. A drama about addiction, treatment and a difficult father and son, directed by Rob Reiner." },
  ],
} satisfies MovieList;
