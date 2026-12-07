// ─────────────────────────────────────────────
// transformMap — apply fn to every element (like map)
// ─────────────────────────────────────────────
function transformMap(arr, fn) {
  if (!Array.isArray(arr)) throw new TypeError('Expected an Array')
  const result = []

  for (let item of arr)
    result.push(fn(item))

  return result
}

// ─────────────────────────────────────────────
// transformFilter — keep elements where predicate returns true (like filter)
// ─────────────────────────────────────────────
function transformFilter(arr, fn) {
  if (!Array.isArray(arr)) throw new TypeError('Expected an Array')
  const result = []
  for (let item of arr) {
    if (fn(item)) result.push(item)
  }

  return result
}

// ─────────────────────────────────────────────
// transformReduce — collapse array to single value (like reduce)
// accumulator-first convention: fn(acc, currentItem)
// ─────────────────────────────────────────────
function transformReduce(arr, fn, acc) {
  if (!Array.isArray(arr)) throw new TypeError('Expected an Array')
  let result = acc
  for (let item of arr)
    result = fn(result, item)

  return result
}

const array = [1, 2, 3, 4, 5]

console.log('transformMap -----')
console.log(transformMap(array, (x) => x * 2))   // [2, 4, 6, 8, 10]

console.log('transformFilter -----')
console.log(transformFilter(array, (x) => x % 2 === 0))  // [2, 4]

console.log('transformReduce -----')
console.log(transformReduce(array, (acc, curr) => acc + curr, 0))  // 15
console.log(transformReduce(array, (acc, curr) => acc - curr, 0))  // -15


// ─────────────────────────────────────────────
// compose — chain functions right to left (reverse of pipe)
// toReversed() returns a copy — avoids mutating funcs across calls
// ─────────────────────────────────────────────
function compose(...funcs) {
  return function (val) {
    for (let func of funcs.toReversed())
      val = func(val)

    return val
  }
}

console.log('compose -----')
console.log(
  compose(
    x => x * x, // square
    x => x * 2, // double
    x => x + 1) // increment
    (3)
) // 64 — increment(3)=4 → double(4)=8 → square(8)=64


// ─────────────────────────────────────────────
// groupBy — group array elements by the value fn returns for each item
// ─────────────────────────────────────────────
function groupBy(arr, fn) {
  const result = {}
  for (let item of arr) {
    const key = fn(item)
    if (Object.hasOwn(result, key)) result[key].push(item)
    else result[key] = [item]
  }

  return result
}

console.log('groupBy -----')
console.log(groupBy([1, 2, 3, 4, 5], x => x % 2 === 0 ? 'even' : 'odd'))
// { odd: [1, 3, 5], even: [2, 4] }

console.log(groupBy(['one', 'two', 'three'], x => x.length))
// { '3': ['one', 'two'], '5': ['three'] }


// ─────────────────────────────────────────────
// groupBy — shared reference gotcha
// result arrays are new, but elements inside are the same object references
// ─────────────────────────────────────────────
const people = [
  { name: 'Alice', age: 25 },
  { name: 'Bob', age: 25 },
  { name: 'Charlie', age: 30 }
]

const grouped = groupBy(people, p => p.age)
grouped[25].push({ name: 'Dave', age: 25 })  // push to new array — does NOT affect people

console.log('groupBy shared refs -----')
console.log(grouped[25].length)  // 3 — Dave added to result array
console.log(people.length)       // 3 — original unaffected

grouped[25][0].name = 'Mutated'  // mutate the object itself — DOES affect people

console.log(grouped[25][0].name) // 'Mutated' — changed in result
console.log(people[0].name)      // 'Mutated' — same reference, changed in original too
