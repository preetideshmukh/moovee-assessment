import { Component, input, output, signal } from '@angular/core';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movie-card',
  templateUrl: './movie-card.component.html',
  styleUrl: './movie-card.component.scss',
})
export class MovieCardComponent {
  readonly movie = input.required<Movie>();
  readonly accent = input('var(--red)');
  readonly selected = output<Movie>();
  readonly imageFailed = signal(false);

  get genres(): string[] {
    return this.movie().genres.slice(0, 3);
  }
}