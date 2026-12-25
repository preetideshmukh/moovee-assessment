import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiResponse, MoviePage } from '../models/movie.model';
import { toMovies } from '../utils/movie-mapper';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/movies';

  getMovies(page: number, pageSize: number, search = ''): Observable<MoviePage> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    const term = search.trim();
    if (term) {
      params = params.set('search', term);
    }

    return this.http.get<ApiResponse>(this.url, { params }).pipe(
      map((response) => {
        if (!response || !Array.isArray(response.items)) {
          throw new Error('Unexpected response from the movie API');
        }
        const total = Number(response.total) || 0;
        return {
          movies: toMovies(response.items),
          total,
          hasMore: page * pageSize < total,
        };
      }),
    );
  }
}