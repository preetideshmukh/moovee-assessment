import { Movie, RawMovie } from '../models/movie.model';

function splitList(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function toNumber(value: unknown): number | null {
  const n = typeof value === 'string' && value.trim() === '' ? NaN : Number(value);
  return Number.isFinite(n) ? n : null;
}

function toRating(value: unknown): number | null {
  const n = toNumber(value);
  if (n === null || n < 0 || n > 10) return null;
  return Math.round(n * 10) / 10;
}

function toDate(value: unknown): Date | null {
  if (typeof value !== 'string') return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
}

function toImageUrl(value: unknown): string | null {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim()) ? value.trim() : null;
}

export function toMovie(raw: RawMovie | null | undefined, fallbackId = 0): Movie | null {
  if (!raw || typeof raw !== 'object') return null;

  const title = String(raw.Title ?? '').trim();
  if (!title) return null;

  const seconds = toNumber(raw['Running Time (secs)']);

  return {
    id: toNumber(raw.id) ?? fallbackId,
    title,
    year: toNumber(raw.Year),
    rating: toRating(raw.Rating),
    genres: splitList(raw.Genres),
    directors: splitList(raw.Directors),
    actors: splitList(raw.Actors),
    plot: typeof raw.Plot === 'string' ? raw.Plot.trim() : '',
    imageUrl: toImageUrl(raw['Image URL']),
    runtimeMins: seconds !== null && seconds > 0 ? Math.round(seconds / 60) : null,
    releaseDate: toDate(raw['Release Date']),
    rank: toNumber(raw.Rank),
  };
}

export function toMovies(raw: unknown): Movie[] {
  if (!Array.isArray(raw)) return [];

  const movies: Movie[] = [];
  raw.forEach((item, index) => {
    const movie = toMovie(item, index);
    if (movie) movies.push(movie);
  });

  if (movies.length < raw.length) {
    console.warn(`Skipped ${raw.length - movies.length} movie(s) with unusable data`);
  }
  return movies;
}