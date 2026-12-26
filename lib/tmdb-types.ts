// Types for TMDB data. Safe to import from client components.

export type MediaType = 'movie' | 'tv';

export interface Movie {
  id: number;
  title: string;
  original_title?: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  vote_count?: number;
  release_date: string;
  overview: string;
  genre_ids?: number[];
  runtime?: number;
  original_language?: string;
  status?: string;
  media_type?: 'movie' | 'tv';
  name?: string;
  first_air_date?: string;
  genres?: { id: number; name: string }[];
  production_companies?: { id: number; logo_path: string | null; name: string; origin_country?: string }[];
  production_countries?: { iso_3166_1: string; name: string }[];
  spoken_languages?: { english_name: string; iso_639_1: string; name: string }[];
}

export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  known_for_department?: string;
}

export interface Crew {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
  known_for_department?: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
}

export interface Keyword {
  id: number;
  name: string;
}

export interface MediaImage {
  aspect_ratio: number;
  file_path: string;
  width: number;
  height: number;
}

export interface Person {
  id: number;
  name: string;
  biography: string;
  profile_path: string | null;
  known_for_department: string;
}

export interface Review {
  id: string;
  author: string;
  author_details: {
    name: string;
    username: string;
    avatar_path: string;
    rating: number | null;
  };
  content: string;
  created_at: string;
  updated_at: string;
  url: string;
}

export interface TVShow {
  id: number;
  name: string;
  original_name: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  vote_count: number;
  first_air_date: string;
  last_air_date: string;
  overview: string;
  genres: { id: number; name: string }[];
  number_of_seasons: number;
  number_of_episodes: number;
  status: string;
  original_language: string;
  seasons: {
    id: number;
    name: string;
    overview: string;
    poster_path: string;
    season_number: number;
    episode_count: number;
    air_date: string;
  }[];
  episode_run_time: number[];
  created_by?: { id: number; name: string; profile_path: string | null }[];
  networks?: { id: number; name: string }[];
}

export interface Page<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

/** Everything a movie or TV page needs, loaded with one TMDB request. */
export interface TitleDetails<T> {
  item: T;
  cast: Cast[];
  /** The best known jobs, one entry per person and job. */
  crew: Crew[];
  videos: Video[];
  keywords: Keyword[];
  images: { backdrops: MediaImage[] };
  /** TMDB's recommendations, then similar titles that are not among them. */
  related: Movie[];
  similar: Movie[];
  reviews: Page<Review>;
}

/** A title as shown in lists, with its trailer. */
export interface TitleSummary extends Movie {
  trailerKey: string | null;
}

/** A search or browse result. TV shows use `name`, movies use `title`. */
export interface TitleCard {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
  genre_ids?: number[];
  media_type?: string;
}
