import { AsyncPipe } from '@angular/common';
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  Directive,
  ElementRef,
  inject,
  Injectable,
  provideBrowserGlobalErrorListeners,
  signal,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  createAction,
  createReducer,
  on,
  provideStore,
  Store,
} from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { fromEvent } from 'rxjs';
import './my-element';

// The result is the same with and without the devtools: add `?devtools` to the
// URL to enable them.
const withDevtools = new URLSearchParams(location.search).has('devtools');

const changed = createAction('[My Element] Changed');
const countReducer = createReducer(
  0,
  on(changed, (count) => count + 1)
);
type AppState = { count: number };

/** Used to compare NgRx with a plain Angular signal. */
@Injectable({ providedIn: 'root' })
class PlainCounter {
  readonly count = signal(0);
}

@Directive({ selector: '[dispatchOnChanged]' })
class DispatchOnChanged {
  readonly #store = inject(Store);

  constructor() {
    // The action is dispatched from an event listener, not from a `computed`
    // or a template expression.
    fromEvent(inject(ElementRef).nativeElement, 'changed').subscribe(() =>
      this.#store.dispatch(changed())
    );
  }
}

@Directive({ selector: '[incrementOnChanged]' })
class IncrementOnChanged {
  readonly #counter = inject(PlainCounter);

  constructor() {
    fromEvent(inject(ElementRef).nativeElement, 'changed').subscribe(() =>
      this.#counter.count.update((count) => count + 1)
    );
  }
}

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, DispatchOnChanged, IncrementOnChanged],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <h1>ngrx/platform#5147</h1>
    <p>Store devtools: {{ withDevtools ? 'enabled' : 'disabled' }}</p>

    <my-element dispatchOnChanged [value]="value()"></my-element>
    <my-element incrementOnChanged [value]="value()"></my-element>

    <button (click)="change()">Change value</button>

    <ul>
      <li>Expected count: <b id="expected">{{ value() }}</b></li>
      <li>store.select(): <b id="select">{{ count$ | async }}</b></li>
      <li>store.selectSignal(): <b id="signal">{{ count() }}</b></li>
      <li>plain Angular signal: <b id="plain">{{ plainCount() }}</b></li>
    </ul>

    <p>Errors (also in the console):</p>
    <pre id="errors">{{ errors().join('\\n') || 'none' }}</pre>
  `,
})
class App {
  readonly #store = inject<Store<AppState>>(Store);

  readonly withDevtools = withDevtools;
  readonly value = signal(0);
  readonly count$ = this.#store.select((state) => state.count);
  readonly count = this.#store.selectSignal((state) => state.count);
  readonly plainCount = inject(PlainCounter).count.asReadonly();
  readonly errors = signal<string[]>([]);

  constructor() {
    window.addEventListener('error', ({ message }) =>
      this.errors.update((errors) => [...errors, message.split('\n')[0]])
    );
  }

  change(): void {
    this.value.update((value) => value + 1);
  }
}

bootstrapApplication(App, {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideStore({ count: countReducer }),
    withDevtools ? provideStoreDevtools() : [],
  ],
}).catch((error) => console.error(error));
