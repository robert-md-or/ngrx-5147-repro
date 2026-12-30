# Reproduction for ngrx/platform#5147

`NG0600` when an action is dispatched from an event that a web component fires
synchronously while Angular sets its property.

1. Run `npm install` and `npm start`.
2. Click **Change value**.
3. `store.select()` is updated, but `store.selectSignal()` keeps the old value
   and `NG0600` is reported.

Add `?devtools` to the URL to enable the store devtools. The result is the same.

A plain Angular signal written from the same kind of listener fails too.
