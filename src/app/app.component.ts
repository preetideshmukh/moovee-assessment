import { Component } from '@angular/core';
import { MovieListComponent } from './components/movie-list/movie-list.component';
import { SiteFooterComponent } from './components/site-footer/site-footer.component';
import { SiteHeaderComponent } from './components/site-header/site-header.component';

@Component({
  selector: 'app-root',
  imports: [SiteHeaderComponent, MovieListComponent, SiteFooterComponent],
  template: `
    <app-site-header />
    <main>
      <app-movie-list />
    </main>
    <app-site-footer />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
      height: 100dvh;
    }

    app-site-header,
    app-site-footer {
      flex: none;
    }

    main {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
    }
  `,
})
export class AppComponent {}