export interface RawMovie {
  id?: number;
  Title?: unknown;
  Year?: unknown;
  Directors?: unknown;
  'Release Date'?: unknown;
  Rating?: unknown;
  Genres?: unknown;
  'Image URL'?: unknown;
  Plot?: unknown;
  Rank?: unknown;
  'Running Time (secs)'?: unknown;
  Actors?: unknown;
}

export interface Movie {
  id: number;
  title: string;
  year: number | null;
  rating: number | null;
  genres: string[];
  directors: string[];
  actors: string[];
  plot: string;
  imageUrl: string | null;
  runtimeMins: number | null;
  releaseDate: Date | null;
  rank: number | null;
}

export interface ApiResponse {
  items: RawMovie[];
  total: number;
  page: number;
  pageSize: number;
}

export interface MoviePage {
  movies: Movie[];
  total: number;
  hasMore: boolean;
}