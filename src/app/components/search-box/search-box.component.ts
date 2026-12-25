import { Component, output } from '@angular/core';

@Component({
  selector: 'app-search-box',
  templateUrl: './search-box.component.html',
  styleUrl: './search-box.component.scss',
})
export class SearchBoxComponent {
  readonly searchChange = output<string>();

  onInput(event: Event) {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }
}