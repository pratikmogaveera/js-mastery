// ─────────────────────────────────────────────
// iteration protocol — manually calling what for...of does under the hood
// ─────────────────────────────────────────────
const arr = ['a', 'b', 'c']
const iterator = arr[Symbol.iterator]()

console.log('raw protocol -----')
console.log(iterator)         // Object [Array Iterator] {}
console.log(iterator.next())  // { value: 'a', done: false }
console.log(iterator.next())  // { value: 'b', done: false }
console.log(iterator.next())  // { value: 'c', done: false }
console.log(iterator.next())  // { value: undefined, done: true }


// ─────────────────────────────────────────────
// range — custom iterable object
// [Symbol.iterator]() returns a fresh iterator each call
// current is in the closure — independent per iterator, not shared on range
// ─────────────────────────────────────────────
const range = {
  start: 1,
  end: 3,
  [Symbol.iterator]() {
    let current = this.start
    const end = this.end

    function next() {
      const done = current > end
      const result = {
        value: done ? undefined : current,
        done
      }
      current += 1
      return result
    }

    return { next }
  }
}

console.log('range iterator — manual -----')
const rangeIterator = range[Symbol.iterator]()
console.log(rangeIterator)        // { next: [Function: next] }
console.log(rangeIterator.next()) // { value: 1, done: false }
console.log(rangeIterator.next()) // { value: 2, done: false }
console.log(rangeIterator.next()) // { value: 3, done: false }
console.log(rangeIterator.next()) // { value: undefined, done: true }

console.log('range — for...of -----')
for (const num of range) console.log(num) // 1, 2, 3


// ─────────────────────────────────────────────
// countdown — self-referential iterable/iterator
// [Symbol.iterator] returns this — object is its own iterator
// tradeoff: current lives on the object, so state is shared — second loop sees exhausted state
// ─────────────────────────────────────────────
const countdown = {
  current: 3,
  [Symbol.iterator]() { return this },
  next() {
    const done = this.current < 0
    const result = { value: done ? undefined : this.current, done }
    this.current -= 1
    return result
  }
}

const countdownIterator = countdown[Symbol.iterator]()
console.log(countdownIterator)
console.log(countdownIterator.next()) // { value: 3, done: false }
console.log(countdownIterator.next()) // { value: 2, done: false }
console.log(countdownIterator.next()) // { value: 1, done: false }
console.log(countdownIterator.next()) // { value: 0, done: false }
console.log(countdownIterator.next()) // { value: undefined, done: true }

console.log('countdown — for...of -----')
for (const num of countdown) console.log(num) // prints nothing because the above console logs have alrady itterated to the end


// ─────────────────────────────────────────────
// InfiniteCounter — class-based infinite iterator
// methods on prototype (class syntax), state on instance (constructor)
// done: false forever — consume safely via destructuring or Array.from
// ─────────────────────────────────────────────
class InfiniteCounter {
  constructor(start = 1, step = 1) {
    this.current = start
    this.step = step
  }

  [Symbol.iterator]() {
    return this
  }

  next() {
    const result = { value: this.current, done: false }
    this.current += this.step

    return result
  }
}

const counter = new InfiniteCounter(0, 2)
const [a, b, c, d] = counter
console.log(a, b, c, d) // 0 2 4 6

const counter2 = new InfiniteCounter(0, 3)
console.log(Array.from({ length: 4 }, () => counter2.next().value)) // [ 0, 3, 6, 9 ]