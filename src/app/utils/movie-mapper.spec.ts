import { RawMovie } from '../models/movie.model';
import { toMovie, toMovies } from './movie-mapper';

const goodMovie: RawMovie = {
  id: 7,
  Title: 'Gettysburg',
  Year: 1993,
  Directors: 'Ronald F. Maxwell',
  'Release Date': '1993-10-08T00:00:00Z',
  Rating: 7.5,
  Genres: 'Drama, History, War',
  'Image URL': 'https://example.com/poster.jpg',
  Plot: 'A big battle.',
  Rank: 3545,
  'Running Time (secs)': 16260,
  Actors: 'Tom Berenger, Martin Sheen',
};

describe('movie mapper', () => {
  it('maps a well formed record', () => {
    const movie = toMovie(goodMovie)!;

    expect(movie.id).toBe(7);
    expect(movie.title).toBe('Gettysburg');
    expect(movie.year).toBe(1993);
    expect(movie.genres).toEqual(['Drama', 'History', 'War']);
    expect(movie.actors).toEqual(['Tom Berenger', 'Martin Sheen']);
    expect(movie.runtimeMins).toBe(271);
    expect(movie.releaseDate?.getUTCFullYear()).toBe(1993);
  });

  it('keeps movies whose title is a number', () => {
    expect(toMovie({ ...goodMovie, Title: 42 })?.title).toBe('42');
  });

  it('drops records with no usable title', () => {
    expect(toMovie({ ...goodMovie, Title: '   ' })).toBeNull();
    expect(toMovie({ ...goodMovie, Title: undefined })).toBeNull();
    expect(toMovie(null)).toBeNull();
  });

  it('treats a missing or broken image url as no image', () => {
    expect(toMovie({ ...goodMovie, 'Image URL': '' })?.imageUrl).toBeNull();
    expect(toMovie({ ...goodMovie, 'Image URL': 'javascript:alert(1)' })?.imageUrl).toBeNull();
  });

  it('rejects ratings outside 0-10 and rounds the rest', () => {
    expect(toMovie({ ...goodMovie, Rating: 11 })?.rating).toBeNull();
    expect(toMovie({ ...goodMovie, Rating: 'abc' })?.rating).toBeNull();
    expect(toMovie({ ...goodMovie, Rating: 7.56 })?.rating).toBe(7.6);
    expect(toMovie({ ...goodMovie, Rating: 8 })?.rating).toBe(8);
  });

  it('copes with missing optional fields', () => {
    const movie = toMovie({ Title: 'Mystery' })!;

    expect(movie.year).toBeNull();
    expect(movie.genres).toEqual([]);
    expect(movie.runtimeMins).toBeNull();
    expect(movie.releaseDate).toBeNull();
    expect(movie.plot).toBe('');
  });

  it('filters bad entries out of a list and survives a non-array', () => {
    spyOn(console, 'warn');

    expect(toMovies([goodMovie, null, { Title: '' }]).length).toBe(1);
    expect(toMovies('nope')).toEqual([]);
  });
});