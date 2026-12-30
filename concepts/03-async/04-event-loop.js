// ─────────────────────────────────────────────
// L1 — event loop order
// rule 1: sync runs before all async
// rule 2: microtasks (Promise.then) run before macrotasks (setTimeout)
// rule 3: microtasks queued inside a microtask still drain before the next macrotask
// ─────────────────────────────────────────────

console.log('event loop order -----')
setTimeout(() => console.log('D'), 0)
Promise.resolve('B').then(val => {
  console.log(val)                                     // B — microtask
  Promise.resolve('C').then(val => console.log(val))  // C — queued inside microtask, still before D
})
console.log('A')                                       // A — sync, runs first
// D — macrotask, runs last even though queued before the Promise

// ─────────────────────────────────────────────
// queueMicrotask — direct microtask scheduling, no Promise wrapper
// equivalent position to Promise.resolve().then() in the microtask queue
// FIFO — both queue microtasks, whichever is registered first runs first
// ─────────────────────────────────────────────

console.log('queueMicrotask -----')
setTimeout(() => console.log('D'), 0)
console.log('A')                                       // A — sync
queueMicrotask(() => console.log('B'))                 // B — microtask via queueMicrotask
Promise.resolve().then(() => console.log('C'))         // C — microtask via Promise.then
                                                       // D — macrotask, after both microtasks
