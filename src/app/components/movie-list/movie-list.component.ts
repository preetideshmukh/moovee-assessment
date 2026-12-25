import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { InViewDirective } from '../../directives/in-view.directive';
import { Movie } from '../../models/movie.model';
import { MovieService } from '../../services/movie.service';
import { accentFor } from '../../utils/accent';
import { MovieCardComponent } from '../movie-card/movie-card.component';
import { MovieDetailComponent } from '../movie-detail/movie-detail.component';
import { SearchBoxComponent } from '../search-box/search-box.component';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-movie-list',
  imports: [SearchBoxComponent, MovieCardComponent, MovieDetailComponent, InViewDirective],
  templateUrl: './movie-list.component.html',
  styleUrl: './movie-list.component.scss',
})
export class MovieListComponent {
  private readonly movieService = inject(MovieService);

  readonly movies = signal<Movie[]>([]);
  readonly loading = signal(false);
  readonly hasMore = signal(true);
  readonly error = signal<string | null>(null);
  readonly selected = signal<{ movie: Movie; accent: string } | null>(null);

  private term = '';
  private page = 1;
  private request?: Subscription;
  private readonly searchInput = new Subject<string>();

  constructor() {
    // wait for the person to stop typing before hitting the API
    this.searchInput
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((term) => {
        this.term = term.trim();
        this.reset();
        this.loadNextPage();
      });

    inject(DestroyRef).onDestroy(() => this.request?.unsubscribe());

    this.loadNextPage();
  }

  accent(index: number) {
    return accentFor(index);
  }

  onSearch(term: string) {
    this.searchInput.next(term);
  }

  open(movie: Movie, index: number) {
    this.selected.set({ movie, accent: accentFor(index) });
  }

  loadNextPage() {
    if (this.loading() || !this.hasMore() || this.error()) return;

    this.loading.set(true);
    this.request = this.movieService.getMovies(this.page, PAGE_SIZE, this.term).subscribe({
      next: (result) => {
        this.movies.update((current) => [...current, ...result.movies]);
        this.hasMore.set(result.hasMore);
        this.page++;
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Could not load movies', err);
        this.error.set("Sorry, we couldn't load the movies right now.");
        this.loading.set(false);
      },
    });
  }

  retry() {
    this.error.set(null);
    this.loadNextPage();
  }

  private reset() {
    this.request?.unsubscribe();
    this.movies.set([]);
    this.page = 1;
    this.hasMore.set(true);
    this.loading.set(false);
    this.error.set(null);
  }
}