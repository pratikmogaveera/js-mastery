// ─────────────────────────────────────────────
// L1 — range(start, end)
// ─────────────────────────────────────────────

function* range(start, end) {
  let current = start
  while (current <= end) {
    yield current
    current++
  }
}

console.log('range — manual .next() -----')
const gen = range(1, 4)
console.log(gen.next())  // { value: 1, done: false }
console.log(gen.next())  // { value: 2, done: false }
console.log(gen.next())  // { value: 3, done: false }
console.log(gen.next())  // { value: 4, done: false }
console.log(gen.next())  // { value: undefined, done: true }
console.log(gen.next())  // { value: undefined, done: true }

console.log('range — for...of -----')
for (let item of range(1, 4))
  console.log(item) // 1, 2, 3, 4


// ─────────────────────────────────────────────
// L2 — fibonacci() + take(gen, n)
// ─────────────────────────────────────────────

function* fibonacci() {
  let [prev, curr] = [0, 1]
  while (true) {
    yield prev;
    [prev, curr] = [curr, curr + prev]
  }
}

function take(gen, count) {
  const arr = Array.from({ length: count }, () => gen.next().value)
  return arr
}

console.log('fibonacci — manual .next() -----')
const fib = fibonacci()
console.log(fib.next()) // { value: 0, done: false }
console.log(fib.next()) // { value: 1, done: false }
console.log(fib.next()) // { value: 1, done: false }
console.log(fib.next()) // { value: 2, done: false }
console.log(fib.next()) // { value: 3, done: false }
console.log(fib.next()) // { value: 5, done: false }

console.log('take(fibonacci(), 10) -----')
console.log(take(fibonacci(), 10)) // [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]


// ─────────────────────────────────────────────
// L3 — zip(...iterables)
// ─────────────────────────────────────────────

function* zip(...args) {
  const iterators = args.map(arr => arr[Symbol.iterator]())
  while (true) {
    const result = []
    iterators.forEach(iter => {
      const response = iter.next()
      if (!response.done) result.push(response.value)
    })
    if (result.length !== args.length) break
    yield result
  }
}

console.log('zip — manual .next() -----')
const result = zip([1, 2, 3], ['a', 'b', 'c'], [true, false, true, true])
console.log(result.next())  // { value: [1, 'a', true], done: false }
console.log(result.next())  // { value: [2, 'b', false], done: false }
console.log(result.next())  // { value: [3, 'c', true], done: false }
console.log(result.next())  // { value: undefined, done: true }

console.log('zip — for...of -----')
for (let item of zip([1, 2, 3], ['a', 'b', 'c'], [true, false, true, true]))
  console.log(item)
