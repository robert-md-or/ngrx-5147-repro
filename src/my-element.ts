/**
 * A web component that synchronously dispatches an event when its `value`
 * property changes. It knows nothing about Angular or NgRx.
 */
export class MyElement extends HTMLElement {
  #value: number | undefined;

  set value(value: number) {
    const isFirst = this.#value === undefined;
    this.#value = value;
    if (!isFirst) {
      this.dispatchEvent(new CustomEvent('changed'));
    }
  }
}

customElements.define('my-element', MyElement);
