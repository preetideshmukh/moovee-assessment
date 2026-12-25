import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { MoviePage } from '../../models/movie.model';
import { MovieService } from '../../services/movie.service';
import { MovieListComponent } from './movie-list.component';

const emptyPage: MoviePage = { movies: [], total: 0, hasMore: false };

describe('MovieListComponent', () => {
  let getMovies: jasmine.Spy;

  function create() {
    TestBed.configureTestingModule({
      providers: [{ provide: MovieService, useValue: { getMovies } }],
    });
    return TestBed.createComponent(MovieListComponent).componentInstance;
  }

  beforeEach(() => {
    getMovies = jasmine.createSpy('getMovies').and.returnValue(of(emptyPage));
  });

  it('loads the first page straight away', () => {
    create();
    expect(getMovies).toHaveBeenCalledWith(1, 20, '');
  });

  it('waits for typing to stop, then searches from page 1', fakeAsync(() => {
    const list = create();
    getMovies.calls.reset();

    list.onSearch('bat');
    list.onSearch('batman');
    tick(299);
    expect(getMovies).not.toHaveBeenCalled();

    tick(1);
    expect(getMovies).toHaveBeenCalledTimes(1);
    expect(getMovies).toHaveBeenCalledWith(1, 20, 'batman');
  }));

  it('shows an error and does not keep retrying on its own', () => {
    spyOn(console, 'error');
    getMovies.and.returnValue(throwError(() => new Error('boom')));
    const list = create();

    expect(list.error()).toBeTruthy();

    list.loadNextPage();
    expect(getMovies).toHaveBeenCalledTimes(1);

    getMovies.and.returnValue(of(emptyPage));
    list.retry();
    expect(getMovies).toHaveBeenCalledTimes(2);
    expect(list.error()).toBeNull();
  });
});