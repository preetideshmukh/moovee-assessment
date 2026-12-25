import { DatePipe } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, input, output, signal, viewChild } from '@angular/core';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movie-detail',
  imports: [DatePipe],
  templateUrl: './movie-detail.component.html',
  styleUrl: './movie-detail.component.scss',
})
export class MovieDetailComponent implements AfterViewInit, OnDestroy {
  readonly movie = input.required<Movie>();
  readonly accent = input('var(--red)');
  readonly closed = output<void>();

  readonly imageFailed = signal(false);
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  ngAfterViewInit() {
    // stop the page scrolling behind the dialog and put focus inside it
    document.body.style.overflow = 'hidden';
    this.closeButton().nativeElement.focus();
  }

  ngOnDestroy() {
    document.body.style.overflow = '';
  }

  @HostListener('document:keydown.escape')
  close() {
    this.closed.emit();
  }

  get runtime(): string | null {
    const mins = this.movie().runtimeMins;
    if (!mins) return null;
    const hours = Math.floor(mins / 60);
    const rest = mins % 60;
    return hours ? `${hours}h ${rest}m` : `${rest}m`;
  }
}