import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MovieService } from './movie.service';

describe('MovieService', () => {
  let service: MovieService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovieService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the right page and search term', () => {
    service.getMovies(2, 20, '  batman ').subscribe();

    const req = http.expectOne((r) => r.url === '/api/movies');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('20');
    expect(req.request.params.get('search')).toBe('batman');
    req.flush({ items: [], total: 0, page: 2, pageSize: 20 });
  });

  it('leaves the search param off when there is no search', () => {
    service.getMovies(1, 20).subscribe();

    const req = http.expectOne((r) => r.url === '/api/movies');
    expect(req.request.params.has('search')).toBeFalse();
    req.flush({ items: [], total: 0, page: 1, pageSize: 20 });
  });

  it('cleans the data and works out if there is more to load', () => {
    spyOn(console, 'warn');
    let result: any;
    service.getMovies(1, 2).subscribe((r) => (result = r));

    http.expectOne((r) => r.url === '/api/movies').flush({
      items: [{ id: 1, Title: 'Good one', Year: 2018 }, { id: 2, Title: '' }],
      total: 5,
      page: 1,
      pageSize: 2,
    });

    expect(result.movies.length).toBe(1);
    expect(result.hasMore).toBeTrue();
  });

  it('errors when the response is not in the expected shape', () => {
    let failed = false;
    service.getMovies(1, 20).subscribe({ error: () => (failed = true) });

    http.expectOne((r) => r.url === '/api/movies').flush({ something: 'else' });

    expect(failed).toBeTrue();
  });
});