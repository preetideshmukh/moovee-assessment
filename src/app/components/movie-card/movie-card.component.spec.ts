import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Movie } from '../../models/movie.model';
import { MovieCardComponent } from './movie-card.component';

const movie: Movie = {
  id: 1,
  title: 'Justice League',
  year: 2017,
  rating: 7.8,
  genres: ['Action', 'Adventure', 'Sci-Fi', 'Fantasy'],
  directors: [],
  actors: [],
  plot: '',
  imageUrl: 'https://example.com/jl.jpg',
  runtimeMins: 120,
  releaseDate: null,
  rank: 1,
};

describe('MovieCardComponent', () => {
  let fixture: ComponentFixture<MovieCardComponent>;
  let el: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(MovieCardComponent);
    fixture.componentRef.setInput('movie', movie);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('shows the title, year and rating', () => {
    expect(el.querySelector('.title')?.textContent).toContain('Justice League');
    expect(el.querySelector('.year')?.textContent).toContain('2017');
    expect(el.querySelector('.rating')?.textContent).toContain('7.8');
  });

  it('only shows the first three genres', () => {
    expect(el.querySelectorAll('.genres li').length).toBe(3);
  });

  it('falls back to a placeholder when the poster fails to load', () => {
    el.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('.placeholder')?.textContent).toContain('J');
  });

  it('emits the movie when clicked', () => {
    let emitted: Movie | undefined;
    fixture.componentInstance.selected.subscribe((m) => (emitted = m));

    el.querySelector('button')!.click();

    expect(emitted).toBe(movie);
  });
});