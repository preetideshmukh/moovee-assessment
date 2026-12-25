import { Directive, ElementRef, NgZone, OnDestroy, OnInit, inject, output } from '@angular/core';

/**
 * Used on the bottom of the movie grid to load the next page.
 */
@Directive({
  selector: '[appInView]',
})
export class InViewDirective implements OnInit, OnDestroy {
  readonly inView = output<void>();

  private readonly element = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);
  private observer?: IntersectionObserver;

  ngOnInit() {
    /**
     * Emits an event when the element comes into view.
     * It is placed at the end of the movie list to load the next page (lazy loading).
     */
    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            this.zone.run(() => this.inView.emit());
          }
        },
        { root: this.findScrollParent(), rootMargin: '300px' },
      );
      this.observer.observe(this.element.nativeElement);
    });
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }

  private findScrollParent(): HTMLElement | null {
    let parent = this.element.nativeElement.parentElement as HTMLElement | null;
    while (parent) {
      const overflowY = getComputedStyle(parent).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll') return parent;
      parent = parent.parentElement;
    }
    return null;
  }
}