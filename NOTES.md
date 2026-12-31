# js-mastery — Notes

Detailed concepts, mental models, patterns, and Q&A. Appended after each completed topic.

---

## Section 1 — Foundations

---

### Variables & Scoping

#### Concept

Three keywords, three different scoping and hoisting behaviours:

| | Scope | Hoisted? | Initialised at hoist? | Re-declare? | Reassign? |
|---|---|---|---|---|---|
| `var` | function | yes | yes → `undefined` | yes | yes |
| `let` | block | yes | no → TDZ | no | yes |
| `const` | block | yes | no → TDZ | no | no |

**Hoisting** — JS scans a scope before executing it and registers all declarations upfront. `var` is registered AND initialised to `undefined`. `let`/`const` are registered but not initialised — the gap between registration and initialisation is the **Temporal Dead Zone (TDZ)**.

**Why TDZ?** To prevent a silent bug. Without it, accessing a `let` before its declaration would silently walk up the scope chain and find something unexpected. TDZ makes it a loud `ReferenceError`.

**Scope types:**
- **Global** — declared outside any block or function, accessible everywhere
- **Function** — `var` inside a function, accessible anywhere in that function
- **Block** — `let`/`const` inside `{}`, only accessible within that block

#### Gotchas

**TDZ + shadowing trap (common interview question):**
```js
var x = 'global'
function outer() {
    console.log(x)  // undefined — NOT 'global'
    var x = 'outer'
}
outer()
```
`var x = 'outer'` is hoisted inside `outer()`, shadowing the global `x`. At the time of `console.log`, it exists in scope but isn't assigned yet → `undefined`. If it were `let`, it'd be a `ReferenceError` (TDZ, not `undefined`).

**SyntaxErrors are parse-time — `try/catch` won't help:**
- `let a = 1; let a = 2` → `SyntaxError` at parse time
- `const x` (no initializer) → `SyntaxError` at parse time
- Neither can be caught at runtime with `try/catch`

**`var` re-declaration is silent:**
```js
var a = 1
var a = 2  // no error — a is now 2
```

#### Q&A

**Why does `var` inside an `if` block leak out but `let` doesn't?**
`var` is function-scoped — the `if` block's `{}` is not a new scope for `var`. `let`/`const` are block-scoped — any `{}` creates a new scope.

**What's the difference between `ReferenceError: cannot access 'x' before initialization` and `ReferenceError: x is not defined`?**
First = TDZ — the variable exists in this scope but hasn't been initialized yet. Second = the variable doesn't exist in this scope at all. Same error type, completely different cause.

**If `let`/`const` are also hoisted, what's the practical difference from `var`?**
Hoisting just means the engine knows about the variable before running code. The difference is what state it's in: `var` is immediately usable (as `undefined`), `let`/`const` are in TDZ and inaccessible until the declaration line.

#### In your words
`var`, `let`, and `const` differ in scope and what happens before their declaration. `var` is function-scoped and initialises to `undefined` when hoisted, so reading it before assignment gives you `undefined` silently — a bug with no error. `let` and `const` are block-scoped and sit in a Temporal Dead Zone until their declaration line, so accessing them early throws a `ReferenceError` — JavaScript's way of surfacing the problem instead of silently continuing.

---

### Data Types

#### Concept

JS has 8 data types. 7 primitives, 1 reference type.

**Primitives** — stored by value, copied independently:
`string`, `number`, `bigint`, `boolean`, `null`, `undefined`, `symbol`

**Reference type** — stored by reference (arrays, functions, dates are all objects):
`object`

Copying a primitive creates an independent value. Copying an object copies the reference — both variables point to the same thing in memory. Mutating one mutates the other.

Shallow copy via spread or `Object.assign` fixes top-level properties but nested objects are still shared.

#### typeof table

| Value | `typeof` |
|-------|----------|
| `'hello'` | `'string'` |
| `42` | `'number'` |
| `true` | `'boolean'` |
| `undefined` | `'undefined'` |
| `null` | `'object'` ← bug |
| `{}` or `[]` | `'object'` |
| `function(){}` | `'function'` ← special case |
| `Symbol()` | `'symbol'` |
| `42n` | `'bigint'` |

`typeof` is unreliable for `null` (returns `'object'`) and can't distinguish arrays from plain objects (both `'object'`).

#### Reliable type checking

```js
value === null                                      // only way to check null
value instanceof Array                             // distinguish array from object
Object.prototype.toString.call(value).slice(8,-1)  // 'Null', 'Array', 'String', etc.
```

`Object.prototype.toString.call()` works because it uses the engine's internal type tag, bypassing any overridden `toString` methods. `null.toString()` would throw — `.call(null)` doesn't.

#### Type coercion

**Implicit** — JS converts automatically. **Explicit** — you do it manually (`Number()`, `String()`, `Boolean()`).

`+` rules — if either operand is a string, the other is coerced to string (concatenation). Every other arithmetic operator coerces to number.

```js
2 + 3 + '4'   // '54' — left to right: 5 then '54'
'4' + 2 + 3   // '423' — left to right: '42' then '423'
3 - '2'       // 1 — string coerced to number
+'5'          // 5 — unary + coerces to number
```

**Falsy values:** `0`, `''`, `null`, `undefined`, `NaN`, `false` — everything else is truthy including `'0'`, `[]`, `{}`.

**`==` coercion order:**
1. boolean operand → convert to number first
2. string vs number → convert string to number
3. `null` only `==` `undefined` — does not follow the number conversion path

**`Number()` gotchas:**
```js
Number('')         // 0
Number('abc')      // NaN — failed conversion
Number(null)       // 0   — null is intentionally empty
Number(undefined)  // NaN — undefined is unknown, no numeric equivalent
```

#### Q&A

**Why does `null == false` return `false` if null is falsy?**
`==` doesn't convert both sides to boolean. It converts booleans to numbers first. `null` doesn't follow that path — `null` only loosely equals `undefined`. Falsy is a boolean concept; `==` has its own coercion rules.

**Why does `typeof function(){}` return `'function'` and not `'object'`?**
Functions are objects, but the spec gives them a special `typeof` result as a convenience. Useful in practice but technically inconsistent.

**`Number(null)` → 0 but `Number(undefined)` → NaN — why?**
`null` is deliberate emptiness → numeric equivalent is `0`. `undefined` is "unknown/never set" → no sensible numeric value → `NaN`.

#### In your words
JavaScript has seven primitives — stored and copied by value — and one reference type, objects, where variables hold a reference to the same thing in memory, so mutations through one variable affect all others pointing to it. `typeof` is unreliable for `null` (returns `'object'`, a spec bug that can't be fixed) and can't distinguish arrays from plain objects — `Object.prototype.toString.call()` is the reliable alternative. Type coercion adds another trap: `==` applies its own conversion rules independent of truthiness, which is why `null == undefined` is `true` but `null == false` is `false`.

---

### Operators

#### Logical operators

`||`, `&&`, `??` don't return `true`/`false` — they return one of their operands.

| Operator | Returns |
|----------|---------|
| `\|\|` | first truthy value, or last value if all falsy |
| `&&` | first falsy value, or last value if all truthy |
| `??` | right side only if left is `null` or `undefined` |

**`||` vs `??` for default values:**
Use `??` when `0` or `''` are valid values — `||` treats them as empty and replaces them. `??` only triggers for `null`/`undefined`.

```js
const age = 0
age || 18    // 18 — wrong, 0 is valid
age ?? 18    // 0  — correct
```

#### Logical assignment

```js
x ||= y   // assign if x is falsy
x &&= y   // assign only if x is truthy
x ??= y   // assign only if x is null/undefined
```

Real use: `&&=` to only update a value if it already exists. `??=` to set a default without overwriting falsy-but-valid values.

#### Optional chaining

```js
obj?.prop        // property access
obj?.['key']     // computed property access
obj?.method?.()  // method call
```

Returns `undefined` instead of throwing `TypeError` when any part of the chain is `null`/`undefined`. Short-circuits — once `undefined` is hit, the rest of the chain is not evaluated.

#### Misc operators

- **ternary** — `condition ? a : b` — inline if/else
- **`delete`** — removes a property from an object, returns `true`
- **`in`** — checks if property exists on object OR its prototype chain
- **`void`** — evaluates expression, always returns `undefined`
- **comma** — evaluates left to right, returns last value. In `for` loop update slot: `i++, j--` runs both side effects. Init slot comma (`let i = 0, j = 10`) is declaration syntax, not the comma operator.

#### Q&A

**Why does `'toString' in obj` return true for a plain object?**
`in` checks the full prototype chain, not just own properties. `toString` lives on `Object.prototype` which every plain object inherits from.

**What's the difference between the comma in `let i=0, j=10` and `i++, j--`?**
`let i=0, j=10` is variable declaration syntax — comma separates declarators. `i++, j--` is the comma operator — evaluates both expressions, returns last value. The for loop discards the return value and only uses the side effects.

**When does `?.` short-circuit?**
As soon as any part of the chain is `null` or `undefined`, the rest of the expression is not evaluated — it immediately returns `undefined`.

#### In your words
JavaScript's logical operators return operands, not booleans — `||` returns the first truthy value, `&&` the first falsy, and `??` the right side only when the left is `null` or `undefined`. The practical difference between `||` and `??` is that `||` replaces valid falsy values like `0` and `''`, while `??` treats them as intentional — which matters for defaults. Optional chaining with `?.` short-circuits the entire expression to `undefined` the moment it hits `null` or `undefined`, preventing the `TypeError` you'd get from accessing a property on nothing.

---

### Functions

#### Three ways to define a function

| | Hoisting | `this` |
|---|---|---|
| Declaration | Fully hoisted (name + body) | Own `this`, determined at call time |
| Expression (`const f = function(){}`) | Variable hoisted (TDZ if `let`/`const`, `undefined` if `var`), body is not | Own `this`, determined at call time |
| Arrow (`const f = () => {}`) | Variable hoisted (TDZ if `let`/`const`), body is not | No own `this` — inherits from lexical scope |

**Hoisting gotcha:** `var` expression hoists to `undefined` → calling it throws `TypeError: f is not a function`. `let`/`const` expression is in TDZ → calling it throws `ReferenceError`.

#### Default parameters

Only triggered by `undefined` — not by any other falsy value:
```js
function greet(name = 'Stranger') { return `Hello ${name}` }
greet('')        // 'Hello '        — '' is not undefined
greet(null)      // 'Hello null'    — null is not undefined
greet(undefined) // 'Hello Stranger' — triggers default
greet()          // 'Hello Stranger' — no arg = undefined
```

#### Rest parameters vs `arguments` object

```js
// rest — real array, works in arrow functions too
function sum(...nums) { return nums.reduce((a, b) => a + b, 0) }

// arguments — array-like object, regular functions only
function old() { console.log(arguments) }  // Arguments { '0': ..., '1': ... }
```

Arrow functions have no own `arguments` — they inherit it from the nearest enclosing regular function's scope. In Node.js CJS files, the top-level scope IS a function (the module wrapper), so `arguments` resolves to Node's internal module args (`exports`, `require`, `module`, etc.) — not a ReferenceError.

```js
function outer(a, b) {
  const arrow = () => console.log(arguments)  // logs outer's args, not arrow's
  const withRest = (...args) => console.log(args) // logs arrow's actual args
  arrow(99, 100)    // [Arguments] { '0': 1, '1': 2 } — outer's
  withRest(99, 100) // [99, 100] — rest captures arrow's own call args
}
outer(1, 2)
```

#### Q&A

**Why does `greet(null)` not use the default value?**
Default parameters only activate for `undefined`. `null` is a deliberate value meaning "no value" — JS respects that choice and passes `null` through.

**Why can't you use `arguments` in arrow functions?**
Arrow functions have no own execution context — no own `this`, no own `arguments`. They borrow from the enclosing scope. Use rest params (`...args`) instead — they always capture the arrow's own call arguments.

#### IIFE

An Immediately Invoked Function Expression — defined and called in one shot. The outer `()` turns it into an expression (not a declaration), the trailing `()` calls it.

```js
const config = (function() {
  const secret = 'hidden'  // not accessible outside
  const version = '1.0'
  return { theme: 'dark', version }  // only this is exposed
})()

console.log(config.theme) // 'dark'
console.log(secret)       // ReferenceError
```

**Why use IIFE over a named function?**
A named function also contains its variables — but the function name itself leaks into the outer scope. IIFE leaves nothing behind: no name, no reference, can't be accidentally called again. Self-documenting intent: "runs once, right now."

Historical use: libraries wrapped entire codebases in IIFEs to contain internals and expose only one value (`jQuery`, `Lodash`, etc.). Today ES modules handle this naturally.

**ASI trap:** a line ending without a semicolon followed by `(` — JS reads the `(` as a function call on the previous line's result. Always put a semicolon before an IIFE (or after the preceding statement) to avoid this.

#### Why arrow functions can't be constructors

`new Fn()` does four things:
1. Creates a new empty object `{}`
2. Links its `[[Prototype]]` to `Fn.prototype`
3. Calls `Fn` with `this = new object`
4. Returns the object

Arrow functions fail at steps 2 and 3:
- No `prototype` property → prototype chain link can't be established
- No own `this` → properties have nowhere to be written

**Interview answer:** Arrow functions have no own `this` and no `prototype` property. `new` requires both — it sets `this` to the new object so the constructor can write properties onto it, and uses `Fn.prototype` to establish the prototype chain. Without either, `new` throws `TypeError: X is not a constructor`.

#### Q&A

**Why does `greet(null)` not use the default value?**
Default parameters only activate for `undefined`. `null` is a deliberate value meaning "no value" — JS respects that choice and passes `null` through.

**Why can't you use `arguments` in arrow functions?**
Arrow functions have no own execution context — no own `this`, no own `arguments`. They borrow from the enclosing scope. Use rest params (`...args`) instead — they always capture the arrow's own call arguments.

**Arrow function at top level of a Node.js CJS file — why does `arguments` not throw?**
Node.js wraps every CJS file in a module wrapper function. The arrow function's lexical scope IS that wrapper, which has its own `arguments` (`exports`, `require`, `module`, `__filename`, `__dirname`). So `arguments` resolves to the module wrapper's args, not a ReferenceError.

#### In your words
Functions in JavaScript are first-class values — they can be passed, returned, and stored like any other data, which is what makes callbacks and higher-order functions possible. How you declare a function affects when it's available: declarations are fully hoisted so you can call them anywhere in the file, while expressions only exist after their assignment is reached. Arrow functions trade flexibility for predictability — no own `this`, no `arguments`, can't be used as constructors — making them the right default for callbacks but the wrong choice anywhere you need dynamic context.

---

### Strings

#### Key rule — strings are immutable

Every method returns a new string. The original is never modified.

#### Search methods

| Method | Returns | Notes |
|--------|---------|-------|
| `indexOf(str)` | index or `-1` | first occurrence |
| `lastIndexOf(str)` | index or `-1` | last occurrence |
| `includes(str)` | boolean | case-sensitive |
| `startsWith(str)` | boolean | |
| `endsWith(str)` | boolean | |

**`indexOf` gotcha:** `-1` is truthy. `if (str.indexOf('x'))` is true even when `'x'` is not found. Always use `!== -1` or `includes()`.

#### Extraction

**`slice(start, end)`** — supports negative indices. Returns `''` if `start > end`.

**`substring(start, end)`** — no negative indices (treated as 0). Swaps args if `start > end`.

Prefer `slice` — more predictable.

```js
'abcdefgh'.slice(2, 5)      // 'cde'
'abcdefgh'.slice(-3)        // 'fgh'
'abcdefgh'.substring(-3)    // 'abcdefgh' — negative → 0
'abcdefgh'.substring(5, 2)  // 'cde'      — args swapped
'abcdefgh'.slice(5, 2)      // ''         — no swap, empty
```

#### Transformation

```js
'hello'.toUpperCase()       // 'HELLO'
'  hello  '.trim()          // 'hello'
'  hello  '.trimStart()     // 'hello  '
'  hello  '.trimEnd()       // '  hello'
'5'.padStart(3, '0')        // '005' — total length 3
'42'.padStart(3, '0')       // '042'
'999'.padStart(3, '0')      // '999' — already at length
'ab'.repeat(3)              // 'ababab'
```

#### split / replace / replaceAll

```js
'a,b,c'.split(',')           // ['a', 'b', 'c']
'abc'.split('')              // ['a', 'b', 'c']
'abc'.split()                // ['abc']
'aabbcc'.replace('b', 'X')   // 'aaXbcc'  — first only
'aabbcc'.replace(/b/g, 'X')  // 'aaXXcc'
'aabbcc'.replaceAll('b', 'X') // 'aaXXcc'
```

#### at(), template literals, matchAll()

```js
'hello'.at(-1)    // 'o'
'hello'[-1]       // undefined — bracket notation doesn't support negatives

`Hello ${name}`   // interpolation, any expression in ${}
// multiline: backtick strings preserve line breaks

// matchAll — full match objects with index and capture groups
const matches = [...str.matchAll(/pattern/g)]
matches[0][0]     // matched string
matches[0].index  // position in original

// positional capture groups
const m = [...'cat bat'.matchAll(/([a-z])(at)/g)]
m[0][1]  // 'c' — first group
m[0][2]  // 'at' — second group

// named capture groups — (?<name>...)
const d = [...'2024-01-15'.matchAll(/(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/g)]
d[0].groups.year   // '2024'
d[0].groups.month  // '01'
// groups has null prototype — intentional, avoids conflicts with built-in names
```

#### Q&A

**Why does `if (str.indexOf('x'))` fail when `'x'` isn't in the string?**
`indexOf` returns `-1` when not found. `-1` is truthy. The if-block runs. Use `str.indexOf('x') !== -1` or `str.includes('x')`.

**`match(/g)` vs `matchAll()`?**
`match` with `/g` returns matched strings only — no index, no groups. `matchAll` returns full match objects with index and capture groups. Use `matchAll` when position or groups matter.

**Why prefer `slice` over `substring`?**
`substring` silently treats negatives as 0 and swaps args when `start > end`. `slice` is explicit and predictable.

#### In your words
Strings in JavaScript are immutable — every method returns a new value without touching the original. The key practical distinction is between `slice` and `substring`: `slice` supports negative indices and returns an empty string when start exceeds end, while `substring` treats negatives as zero and silently swaps the arguments, which makes its behaviour surprising. `indexOf` returns `-1` on failure, which is truthy — `if (str.indexOf(x))` is a common bug because it passes even when nothing was found.

---

### Arrays

#### Mutating vs non-mutating

**Mutating:** `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`, `copyWithin`

**Non-mutating:** `map`, `filter`, `reduce`, `find`, `findIndex`, `some`, `every`, `flat`, `flatMap`, `forEach`

Gotcha: `sort` and `reverse` both mutate AND return the array.

#### Key methods

```js
// mutation
arr.push(v)             // add end, return new length
arr.pop()               // remove end, return item
arr.unshift(v)          // add start, return new length
arr.shift()             // remove start, return item
arr.splice(i, n, ...v)  // remove n from i, insert v, return removed

// sort gotcha
[10,9,2].sort()                // [10,2,9] — lexicographic
[10,9,2].sort((a,b) => a-b)   // [2,9,10] — numeric

// iteration
arr.forEach(cb)   // undefined — side effects only
arr.map(cb)       // new array, same length
arr.filter(cb)    // new array, elements where cb is truthy
arr.reduce((acc, curr) => ..., init)  // single value

// search
arr.find(cb)         // first element or undefined
arr.findIndex(cb)    // first index or -1
arr.findLast(cb)     // last element or undefined
arr.includes(val)    // boolean (strict equality)
arr.indexOf(val)     // index or -1 (fails for objects — use find)

// test
arr.some(cb)   // true if any pass | [].some(cb) → false
arr.every(cb)  // true if all pass | [].every(cb) → true (vacuous)

// flat
arr.flat(depth)       // default depth 1
arr.flatMap(cb)       // map then flat(1)

// creation
Array.from(iterable, mapFn?)  // from any iterable
Array.of(3)                   // [3] (not 3 empty slots like new Array(3))
Array.isArray(val)            // only reliable array check

// access
arr.at(-1)        // last element
arr.entries()     // [index, value] pairs
arr.keys()        // indices
arr.values()      // values
```

#### Destructuring / spread / rest

```js
const [a, b = 2] = [1]      // defaults for missing
const [h, ...t] = [1,2,3]   // rest: h=1, t=[2,3]
const [x, , z] = [1,2,3]    // skip: x=1, z=3
let [p, q] = [1,2]; [p,q] = [q,p]  // swap — ASI trap, need ; before [
const merged = [...a, ...b]  // spread merge
```

#### In your words
JavaScript arrays split into two camps: mutating methods like `sort`, `reverse`, and `splice` that change the array in place, and non-mutating ones like `map`, `filter`, and `reduce` that return new arrays — knowing which is which prevents accidental mutations. The most common gotcha is `sort` without a comparator: it converts elements to strings and sorts lexicographically, so `[10, 9, 2].sort()` gives `[10, 2, 9]`. For search, `includes` uses strict equality, so it won't match objects by value — use `find` with a predicate instead.

---

### Objects (in progress)

#### Object literals

```js
const name = 'Pratik'
const obj = { name }                   // shorthand — same as { name: name }
const obj2 = { [key]: 'value' }        // computed key from variable
const obj3 = { [`prefix_${key}`]: 1 }  // computed key with expression
```

#### Dot vs bracket notation

```js
obj.name     // static key — known at write time
obj['name']  // bracket — same result
obj[key]     // bracket — uses variable's value as key
obj.key      // wrong — looks for literal property 'key', not variable value
```

Must use bracket: dynamic keys, keys stored in variables, numeric keys, keys with special characters.

#### Object.keys / values / entries / fromEntries

```js
Object.keys(obj)    // array of own enumerable keys
Object.values(obj)  // array of own enumerable values
Object.entries(obj) // array of [key, value] pairs

Object.fromEntries(pairs)  // reverse — [key, value] pairs → object
```

**Transform pattern** — common interview pattern:
```js
const doubled = Object.fromEntries(
  Object.entries({ a: 1, b: 2 }).map(([k, v]) => [k, v * 2])
)  // { a: 2, b: 4 }
```

#### Object.assign / spread / freeze / seal

```js
// Object.assign — copies into target, mutates target
const merged = Object.assign({}, obj1, obj2)  // {} prevents mutating obj1

// spread merge — same result, cleaner
const merged2 = { ...obj1, ...obj2 }

// freeze — no add, delete, or modify
Object.freeze(obj)
obj.x = 1       // silently fails
delete obj.x    // silently fails

// seal — no add or delete, modify ok
Object.seal(obj)
obj.x = 1       // succeeds
delete obj.x    // silently fails
```

#### Property descriptors

```js
Object.defineProperty(obj, 'key', {
  value: 42,
  writable: false,      // cannot reassign
  enumerable: false,    // hidden from keys/entries/spread/console.log
  configurable: false,  // cannot delete or reconfigure
})

obj.key = 99          // silently fails
delete obj.key        // silently fails
obj.key               // 42 — still accessible directly
Object.keys(obj)      // key not listed
```

`defineProperty` = surgical per-property control.
`freeze` = all flags false on every property.
`seal` = configurable false on every property, writable unchanged.

#### Getters and setters

```js
const obj = {
  _x: 0,
  _y: 0,
  set coords(value) {
    [this._x, this._y] = value.split(',').map(Number)
  },
  get coords() { return `${this._x}, ${this._y}` },
}

obj.coords = '3,4'   // triggers setter
obj.coords           // triggers getter — '3, 4'
```

- `get` — called like a property read (no `()`)
- `set` — triggered by assignment
- `_prefix` — convention for internal properties, not enforced by language
- Use `Object.defineProperty` to add getters/setters to existing objects too

#### Object.create(null) / hasOwn / delete

```js
// Object.create(null) — no prototype chain
const dict = Object.create(null)
dict.key = 'value'
dict.toString   // undefined — no prototype, no inherited methods
// dict.hasOwnProperty('key')  // TypeError — doesn't exist on null-prototype

// Object.hasOwn — works on all objects including null-prototype
Object.hasOwn(obj, 'key')   // true/false
// vs obj.hasOwnProperty('key') — fails on null-prototype, can be overridden

// delete
delete obj.key   // true  — deleted
delete obj.x     // true  — key didn't exist, no error (not false!)
// delete non-configurable → false (use defineProperty configurable: false to test)
```

**`delete` gotcha:** returns `true` for non-existent keys. `true` means "deletion didn't fail", not "a property was removed".

#### In your words
Objects in JavaScript are collections of key-value pairs where properties can be precisely controlled with descriptors — writable, enumerable, and configurable — which is how `Object.freeze` and `Object.seal` work under the hood. The important distinction between own and inherited properties shows up in loops and checks: `for...in` and the `in` operator walk the prototype chain, while `Object.keys` and `Object.hasOwn` are limited to own properties. Getters and setters let you intercept property access and assignment, which is the foundation of reactivity systems like Vue 2's data model.

---

### Object Polyfills

#### deepClone

```js
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj  // null + primitives
  if (Array.isArray(obj)) return obj.map(item => deepClone(item))  // arrays
  const result = {}
  Object.entries(obj).forEach(([k, v]) => result[k] = deepClone(v))
  return result
}
```

Limitations: does not handle `Date`, `RegExp`, `Map`, `Set`, or circular references. For those, use `structuredClone()`.

#### deepEqual

```js
function deepEqual(x, y) {
  if (typeof x !== typeof y) return false
  if (x === null || y === null) return x === y  // null before object branch
  if (Array.isArray(x) || Array.isArray(y)) {
    if (!Array.isArray(x) || !Array.isArray(y)) return false
    if (x.length !== y.length) return false
    for (let i = 0; i < x.length; i++)
      if (!deepEqual(x[i], y[i])) return false
    return true
  }
  if (typeof x === 'object') {
    if (Object.keys(x).length !== Object.keys(y).length) return false
    for (const key of Object.keys(x))
      if (!deepEqual(x[key], y[key])) return false
    return true
  }
  return x === y
}
```

#### flattenObject

```js
function flattenObject(value, prefix) {
  const result = {}
  if (typeof value !== 'object' || value === null) return value  // null + primitives
  Object.keys(value).forEach(key => {
    const fullKey = prefix ? `${prefix}.${key}` : key
    const res = flattenObject(value[key], fullKey)
    if (typeof res === 'object' && res !== null)
      Object.assign(result, res)   // object — merge (not nest)
    else
      result[fullKey] = res        // primitive/null — write directly
  })
  return result
}
```

**Key insight:** when recursive call returns an object, use `Object.assign` to merge its keys into the current result. Never assign the sub-object as a value — that nests instead of flattening.

**null guard:** `res !== null` prevents `Object.assign(result, null)` which would throw. `null` is handled like a primitive.

---

### Control Flow

#### for vs for...of vs for...in

| | Iterates | Use for |
|---|---|---|
| `for` | index (manual) | arrays when index needed |
| `for...of` | values | arrays, strings, Maps, Sets, any iterable |
| `for...in` | own + inherited enumerable keys | plain objects only |

**`for...in` on arrays — never do this:**
- Keys are **strings** (`'0'`, `'1'`), not numbers
- Inherited enumerable properties on `Array.prototype` show up too

**`for...of` on plain objects — throws:**
- Plain objects have no iterator — `TypeError: obj is not iterable`
- Use `Object.values(obj)` with `for...of` to iterate values

#### while vs do...while

```js
while (condition) { ... }   // checks before — may never run
do { ... } while (condition) // checks after — always runs at least once
```

#### switch — fall-through

Without `break`, execution continues into the next case after a match:

```js
switch (2) {
  case 2: console.log('two')    // matches
  case 3: console.log('three')  // also runs — no break
  default: console.log('other') // also runs
}
// two, three, other
```

Always use `break` (or `return` inside a function) unless fall-through is intentional.

#### Labelled break

`break` and `continue` target the innermost loop by default. Labels let you exit an outer loop:

```js
outerLoop: for (let i = 0; i < 3; i++) {
  for (let j = 0; j < 3; j++) {
    if (found) break outerLoop  // exits both loops
  }
}
```

**Use case:** searching a 2D structure — once you find the value, stop all iteration.

#### Q&A

**Why is `for...in` dangerous on arrays?**
Two reasons: keys are strings (`'0'`), not numbers — `key === 0` is `false`. And inherited enumerable properties on `Array.prototype` appear as keys too. Use `for...of` or a regular `for` loop on arrays.

**What's the difference between `for...of` on an object vs `for...in`?**
`for...of` on a plain object throws — objects are not iterable. `for...in` works on objects — it gives enumerable keys. Use `for (const val of Object.values(obj))` to iterate values.

#### In your words
The three loop forms serve different purposes: `for` when you need an index, `for...of` for values from any iterable, and `for...in` for object keys — but never on arrays because it iterates string keys and can pick up inherited enumerable properties. `switch` falls through by default, so a missing `break` silently executes all subsequent cases — always explicit unless fall-through is intentional. Short-circuit evaluation with `&&` and `||` doubles as lightweight control flow — `condition && doSomething()` only calls the right side if the left is truthy, cleaner than a one-line `if`.

---

### Error Handling

#### try/catch/finally execution order

1. `try` runs first
2. If `try` throws → `catch` runs → `finally` runs
3. If `try` succeeds → `catch` is skipped → `finally` runs
4. `finally` runs even if `catch` rethrows
5. `return` inside `finally` overrides any return from `try` or `catch` — never do this

#### Built-in error types

| Error | When thrown |
|-------|------------|
| `TypeError` | wrong type — calling non-function, accessing property on `null` |
| `ReferenceError` | undeclared variable, TDZ violation |
| `RangeError` | value out of valid range — `new Array(-1)`, infinite recursion |
| `SyntaxError` | invalid syntax — parse time, cannot be caught |
| `URIError` | malformed URI in `decodeURI()` |

#### Custom errors

```js
class ValidationError extends Error {
  constructor(field, message) {
    super(message)               // Error constructor — sets message + stack trace
    this.name = 'ValidationError'  // override default 'Error' name
    this.field = field
  }
}

err instanceof ValidationError  // true
err instanceof Error            // true — prototype chain
```

`super(message)` required — sets up `this`, message, and stack trace. Without it, `this` doesn't exist.

#### Rethrowing

```js
catch (err) {
  if (err instanceof ValidationError) handleIt(err)  // known — handle
  else throw err                                      // unknown — bubble up
}
```

#### Q&A

**Why does `return` in `finally` override catch's return?**
`finally` always runs last. If it has a `return`, that return value wins — it hijacks whatever try/catch returned. Use `finally` for cleanup only.

**Why `super(message)` not `this.message = message`?**
`super()` must run before `this` exists. The parent `Error` constructor sets up the full error object — message, stack trace, prototype chain. Setting `this.message` manually after `super()` works too but `super(message)` is the convention.

#### In your words
`try/catch/finally` has one rule that trips people up: `finally` always runs, and if it contains a `return`, that return hijacks whatever `try` or `catch` returned — so use `finally` for cleanup only, never for returning values. The built-in error types give semantic meaning: `SyntaxError` is thrown at parse time and can't be caught, while the others are runtime errors that can be. Creating custom errors by extending `Error` is the right pattern — it preserves the stack trace, works with `instanceof`, and lets callers distinguish your domain errors from unexpected failures.

---

## Section 2 — Core Concepts

## Closures

### Concept

When a function is defined inside another function, it retains access to the outer function's variables even after the outer function has finished executing. The inner function "closes over" the outer scope — that's a closure.

**Backpack mental model:** when an inner function is created, it packs up all variables visible in its outer scope. The outer function can finish and disappear — the inner function's backpack stays with it.

**Key properties:**
- Each call to the outer function creates a new, independent closure — separate backpacks, separate state
- The closed-over variable is the actual variable, not a copy — mutations persist across calls
- Closures enable private state without global variables

### Patterns

```js
// Factory — captures config, returns a function that uses it
function makeAdder(base) {
    return function (num) { return base + num }
}
const add5 = makeAdder(5)
add5(3)  // 8

// Stateful counter — closed-over variable mutates across calls
function makeCounter(start = 0) {
    return function () { return start += 1 }
}
const counter = makeCounter()
counter()  // 1, 2, 3... each call mutates the same `start`

// once — executes fn only on first call, caches result
function once(fn) {
    let called = false
    let result
    return function () {
        if (!called) {
            result = fn()
            called = true
        }
        return result
    }
}

// memoize — caches results by argument
function memoize(fn) {
    const cache = {}
    return function (arg) {
        if (arg in cache) return cache[arg]
        const result = fn(arg)
        cache[arg] = result
        return result
    }
}
```

### Gotchas

**Falsy cache values in memoize:** `if (cache[key])` re-executes `fn` when the cached result is `0`, `false`, `null`, or `""`. Always check key existence with `key in cache`, not value truthiness.

**`once` flag vs result as guard:** using `if (!result)` as the re-execution check breaks when `fn` returns a falsy value. A separate boolean flag (`called`) is always reliable regardless of return value.

**`var` in loops (classic closure gotcha):**
```js
for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 0)  // logs 3, 3, 3
}
// var is function-scoped — all callbacks close over the same `i`
// Fix: use let (block-scoped — each iteration gets its own `i`)
for (let i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 0)  // logs 0, 1, 2
}
```

### Q&A

**Why are two counters independent?**
Each `makeCounter()` call creates a new execution context with its own `start` variable. The returned functions close over *different* `start` variables — they don't share state.

**Why use `num in cache` over `cache[num] !== undefined`?**
`cache[num] !== undefined` still re-executes `fn` if it returns `undefined`. `num in cache` checks key existence regardless of stored value — correct for all return types.

**Why does `once` need a separate `called` flag?**
If you used the result as the guard (`if (!result)`), any falsy return value (`0`, `false`, `null`, `undefined`) would cause `fn` to re-execute. The boolean flag is independent of the return value.

#### In your words
A closure is what you get when an inner function retains access to its outer function's variables even after that outer function has finished executing. Each call to the outer function creates a fresh, independent closure — separate state, not shared — because each call gets its own execution context. This enables private state: by returning an inner function without exposing the outer variable, you get a value that persists across calls but can't be read or modified from outside.

## `this` keyword

### Concept

`this` is not set when a function is *defined* — it's set when a function is *called*. Ask: **who is calling this function?**

JS determines `this` using four rules, applied in priority order:

| Rule | How it looks | `this` is |
|------|-------------|-----------|
| `new` | `new Fn()` | the newly created object |
| Explicit | `fn.call(obj)` / `fn.apply(obj)` / `fn.bind(obj)` | `obj` |
| Implicit | `obj.fn()` | `obj` — the thing before the dot |
| Default | `fn()` | `undefined` (strict) / `global` (non-strict) |

Arrow functions are the exception — they have no own `this`. They inherit `this` from their **lexical scope** (where they were defined).

### The Lost `this` Problem

Detaching a method from its object loses implicit binding:

```js
const counter = { count: 1, increment: function () { console.log(this.count) } }

counter.increment()              // 1 — implicit binding
const fn = counter.increment
fn()                             // undefined — default binding
```

Same function, different `this` — because the **call site** changed, not the function.

### Arrow Function Fix — Nested Functions Only

Arrow functions fix `this` inside nested functions (they inherit from the enclosing method), but **not** the detached method problem:

```js
const counter = {
    count: 1,
    increment: function () {
        const inner = () => console.log(this.count)  // inherits this from increment
        inner()
    }
}
counter.increment()              // 1 ✓
const fn = counter.increment
fn()                             // undefined — increment itself still loses this
```

### Arrow Functions as Object Methods — Gotcha

Never use arrow functions as object methods when you need `this` to refer to the object:

```js
const counter = {
    count: 1,
    increment: () => console.log(this.count)  // lexical scope = global/module, not the object
}
counter.increment()   // undefined
```

Object literals don't create a scope. The arrow function's lexical scope is wherever the object literal was written — typically the module/global scope.

### Fix Summary

| Problem | Fix |
|---------|-----|
| Nested function loses `this` | Arrow function |
| Detached method loses `this` | `bind` |
| Call method with different `this` | `call` / `apply` |

### Q&A

**Why does `const fn = obj.method` lose `this`?**
Assigning the method to a variable just copies the function reference. The association with `obj` is gone. When called as `fn()`, there's no object before the dot — default binding applies.

**Why can't arrow functions fix the detached method problem?**
Arrow functions inherit `this` from their lexical scope — where they're *defined*. For a method on an object literal, the lexical scope is the module/global scope, not the object. So the arrow function inherits `this = global`, not `this = obj`.

#### In your words
`this` is determined by the call site — how a function is invoked — not where it's defined. The four rules in priority order are `new` binding, explicit binding via `call`/`apply`/`bind`, implicit binding from the object before the dot, and default binding which falls back to `undefined` in strict mode. Arrow functions break this model entirely — they have no own `this` and inherit from their lexical scope, making them the right choice for nested callbacks but wrong for object methods.

## call and apply

### Concept

Both invoke a function immediately with an explicit `this` context. The only difference is how arguments are passed:

```js
fn.call(thisArg, arg1, arg2)      // args passed individually
fn.apply(thisArg, [arg1, arg2])   // args passed as an array
```

**Memory trick:** `apply` → **a**rray.

### When to use which

- **`call`** — when you know the args upfront and pass them individually
- **`apply`** — when args are already in an array (dynamic arg lists, forwarding args)

### Method borrowing

Use a method from one object on another without copying it:

```js
const user = { name: 'Joe', role: 'user', describe() { console.log(`${this.name} - ${this.role}`) } }
const admin = { name: 'Admin', role: 'admin' }

user.describe.call(admin)   // Admin - admin
user.describe.apply(admin)  // Admin - admin
```

### Patterns

```js
// Borrow Array.prototype.slice on array-like objects
function toArray(arrayLike) {
    return Array.prototype.slice.call(arrayLike)
}
toArray({ 0: 1, 1: 2, length: 2 })  // [1, 2]

// Run a function across multiple contexts
function runForAll(fn, contexts) {
    for (const ctx of contexts) fn.call(ctx)
}

// Call a function with args from arrays
function applyAll(fn, argArrays) {
    return argArrays.map(args => fn.apply(null, args))
}
applyAll(Math.max, [[1,2,3], [4,5,6]])  // [3, 6]

// Reliable type checking — bypasses overridden toString
function getType(value) {
    return Object.prototype.toString.call(value).slice(8, -1)
}
getType(null)     // 'Null'
getType([])       // 'Array'
getType(42)       // 'Number'
```

### Gotchas

**Why `Object.prototype.toString.call(value)` and not `value.toString()`?**
- `null.toString()` throws TypeError
- Primitives and built-ins override `toString` — `(42).toString()` returns `"42"`, not `"[object Number]"`
- `Object.prototype.toString` is the original, unoverridden version — `call` lets you invoke it safely against any value including `null` and `undefined`

**`apply` with `Math.max`:**
```js
Math.max.apply(null, [5, 2, 8])  // 8
// null because Math.max doesn't use `this`
// modern equivalent: Math.max(...[5, 2, 8])
```

#### In your words
`call`, `apply`, and `bind` are three ways to explicitly set `this` on a function. `call` invokes immediately with individual arguments, `apply` invokes immediately with an array — useful when args are already collected — and `bind` returns a new function with `this` permanently locked without invoking it. The key use case for `bind` is callbacks: passing `obj.method` as a callback detaches it from its object, losing `this` — `bind` locks the context so the method works correctly regardless of how or where it's called later.

## bind

### Concept

`bind` returns a **new function** with `this` permanently locked. Unlike `call`/`apply`, it does not invoke immediately.

```js
fn.call(ctx, arg)    // invokes now
fn.apply(ctx, [arg]) // invokes now
fn.bind(ctx, arg)    // returns new function — invokes later
```

Think of `bind` as: *"give me a version of this function that always uses this `this`."*

### The callback problem

When a method is passed as a callback, it detaches from its object and loses `this`:

```js
setTimeout(obj.greet, 100)              // this = global — broken
setTimeout(obj.greet.bind(obj), 100)    // this = obj — fixed permanently
```

### Partial application

`bind` can pre-fill arguments in addition to `this`. Pass `null` as context when `this` isn't needed:

```js
function multiply(a, b) { return a * b }

const double = multiply.bind(null, 2)   // a = 2, permanently
double(5)  // 10
double(8)  // 16
```

### Patterns

```js
// Fix detached method — this permanently locked
const incr = counter.increment.bind(counter)
incr()  // this = counter, always

// Partial application
const double = multiply.bind(null, 2)

// bindAll — bind multiple methods at once
function bindAll(obj, methods) {
    for (const method of methods) {
        obj[method] = obj[method].bind(obj)
    }
}
bindAll(timer, ['increment', 'decrement', 'value'])
const { increment } = timer  // still works — this is locked
```

### call vs apply vs bind

| | Invokes | Args |
|---|---------|------|
| `call` | Immediately | Individually |
| `apply` | Immediately | As array |
| `bind` | Later (returns fn) | Pre-filled or at call time |

### Q&A

**Why `null` as context in `multiply.bind(null, 2)`?**
`multiply` doesn't use `this` — we only want partial application. `null` signals "no specific `this` needed."

**Does `bind` create a new function every time?**
Yes — each `bind` call returns a new function object. Be aware of this in performance-sensitive code (e.g., inside render loops in React).

**Can you bind an already-bound function?**
Yes, but the first `bind` wins. A bound function's `this` cannot be overridden by a second `bind`, `call`, or `apply`.

#### In your words
`bind` returns a new function with `this` permanently locked — unlike `call` and `apply` which invoke immediately, `bind` lets you create a fixed version to use later. The classic use is callbacks: when you pass `obj.method` as a callback, the object association is lost and `this` becomes `undefined` or global — `bind` prevents that by locking the context permanently. As a bonus, `bind` also supports partial application: pass `null` as the context and pre-fill arguments to create specialised functions from general ones.

## Currying & Partial Application

### Concept

Currying transforms a function so that when called with **fewer arguments than expected**, it **returns a new function with those arguments pre-filled**. This repeats until all arguments are collected, at which point the **original function executes**.

```js
curriedJoin(1, 2, 3)  // all args at once — executes
curriedJoin(1)(2, 3)  // partial → partial → executes
curriedJoin(1, 2)(3)  // partial → executes
curriedJoin(1)(2)(3)  // partial → partial → executes
```

**Partial application** is the practical benefit — pre-fill some arguments to create specialised, reusable functions:

```js
const add10 = curry((a, b, c) => a + b + c)(10)
add10(5, 3)  // 18
add10(1, 2)  // 13
```

### Implementation

```js
function curry(fn) {
  return function check(...args) {
    if (args.length >= fn.length) return fn(...args)
    else return check.bind(null, ...args)
  }
}
```

**Why named inner function (`check`)?**
The inner function must reference itself to keep the "enough args?" check alive on every call. Anonymous functions can't self-reference. `fn.bind` was the wrong approach — it binds the original function, losing the check entirely.

**Why `>=` not `===`?**
If someone passes more args than expected, `===` would fail and return another function instead of executing. `>=` handles both exact and excess args correctly.

**`fn.length`** — number of declared parameters. Used to know how many args the original function expects.

### pipe

`pipe` chains functions left to right — output of each becomes input of the next:

```js
function pipe(...funcs) {
  return function execute(val) {
    for (const func of funcs)
      val = func(val)
    return val
  }
}

pipe(x => x * 2, x => x + 1, x => x * x)(3)  // 3→6→7→49
```

Idiomatic version uses `reduce` (covered later):
```js
const pipe = (...fns) => val => fns.reduce((acc, fn) => fn(acc), val)
```

### Q&A

**Why `check.bind` and not `fn.bind`?**
`fn.bind(null, ...args)` returns a partially-applied version of `fn` — no check logic. `check.bind(null, ...args)` returns a partially-applied version of the curried wrapper — check logic survives every subsequent call.

**What's the difference between currying and partial application?**
Currying is the transformation (one arg at a time, strictly). Partial application is pre-filling *some* args (not necessarily one at a time). `curry()` enables both — you can call with any number of args at each step.

#### In your words
Currying transforms a function so that calling it with fewer arguments than it expects returns a new function that remembers those arguments and waits for the rest. The implementation relies on `fn.length` to know how many arguments are needed, and uses a named inner function so it can reference itself recursively — which is why pre-filling args via `check.bind` works but `fn.bind` doesn't, since `fn.bind` bypasses the check entirely. The practical value is partial application: pre-filling some arguments to create specialised, reusable functions from a general one.

## Scope & Lexical Environment

### Concept

Scope is the set of rules that determines where a variable is accessible. JS has three kinds:

- **Global scope** — visible everywhere
- **Function scope** — only inside the function it's declared in
- **Block scope** — only inside the block `{}` it's declared in (`let`/`const`)

**Lexical scope** — a function's scope is determined by **where it is written**, not where it is called. The scope chain only goes outward — inner functions see outer variables, never the reverse.

**Scope chain** — when a variable is referenced, JS looks in the current scope first, then the outer scope, then the outer-outer scope, up to global. Stops at the first match. If not found anywhere: `ReferenceError`.

**Execution context** — created every time a function is called. Holds local variables and a link to the outer scope. Normally destroyed when the function returns — kept alive by closures when an inner function holds a reference to it.

### var vs let/const scoping

`var` is **function-scoped** — leaks out of blocks (`if`, `for`, etc.) into the enclosing function.
`let`/`const` are **block-scoped** — contained within the `{}` they're declared in.

```js
function fn() {
    if (true) {
        var x = 1   // function-scoped — accessible anywhere in fn()
        let y = 2   // block-scoped — only inside this if block
    }
    console.log(x)  // 1 ✓
    console.log(y)  // ReferenceError ✗
}
```

### Hoisting

`var` declarations are moved to the top of their function scope before execution. The declaration hoists, not the value:

```js
console.log(a)  // undefined — declared but not yet assigned
var a = 5
console.log(a)  // 5
```

`let`/`const` are also hoisted but **not initialised** — accessing them before the declaration line throws a `ReferenceError`. This period is the **Temporal Dead Zone (TDZ)**.

Why hoist `let`/`const` at all? So JS can detect the variable belongs to the current block and reject lookups before initialization — instead of silently walking up the scope chain and returning the wrong value.

### var in loops — classic gotcha

```js
for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 0)  // 3, 3, 3
}
```

`var` is function-scoped — there's **one shared `i`**. All callbacks close over the same variable. By the time they run, `i` is already `3`.

Fix with `let` — block-scoped, each iteration gets its own `i`:
```js
for (let i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 0)  // 0, 1, 2
}
```

### IIFE fix (pre-let solution)

Before `let` existed, an IIFE inside the loop created a new scope per iteration, capturing the current value:

```js
for (var i = 0; i < 3; i++) {
    (function(j) {
        setTimeout(() => console.log(j), 0)  // 0, 1, 2
    })(i)
}
```

`i` is passed as `j` — `j` is a new variable local to each IIFE call. Each callback closes over its own `j`, not the shared `i`.

### IIFE — Module Pattern (historical)

Before ES modules, IIFE was used to create private scope and avoid global variable collisions across script files:

```js
var MyModule = (function () {
    var private = 'hidden'
    return { greet: function () { console.log(private) } }
})()
```

Replaced by ES modules (`import`/`export`) in modern JS. Still seen in legacy codebases and jQuery-era code.

### Q&A

**Why does `second()` called from inside `first()` not see `first()`'s variables?**
Lexical scope — `second` is defined at global level. Its scope is determined by where it's written, not where it's called from. Calling it from `first()` doesn't give it access to `first()`'s variables.

**Why does `makeCounter` remember state across calls?**
Each call creates a new execution context. The returned function keeps a reference to it, preventing it from being destroyed. This is the mechanism behind closures — a function keeping its outer execution context alive.

#### In your words
Scope is the set of rules determining where a variable is accessible. JavaScript uses lexical scope — a function's scope is determined by where it's written, not where it's called — so the engine walks outward through the scope chain at the point of definition. The classic `var` in a loop gotcha comes from this: `var` is function-scoped, so all loop iterations share one variable and every callback closes over the final value, while `let` creates a new binding per iteration, giving each callback its own independent copy.

## Prototypes & Prototype Chain

### Concept

Every object in JS has an internal `[[Prototype]]` link pointing to another object. When you look up a property and it's not found on the object itself, JS follows the chain — up through `[[Prototype]]` after `[[Prototype]]` — until found or the chain ends at `null`.

```
instance
  └── [[Prototype]] → Constructor.prototype
                         └── [[Prototype]] → Object.prototype
                                               └── [[Prototype]] → null
```

This is how method sharing works — methods live on `Constructor.prototype`, shared by all instances. No copying.

### `new` keyword — what it does

1. Creates a new empty object `{}`
2. Links its `[[Prototype]]` to `Constructor.prototype`
3. Calls `Constructor` with `this = new object`
4. Returns the new object

```js
function Person(name) { this.name = name }
const p = new Person('Joe')
// p.__proto__ === Person.prototype — true
```

### `prototype` vs `[[Prototype]]`

- `Constructor.prototype` — the object that instances get linked to (a regular property on the function)
- `[[Prototype]]` — the internal link on an instance (accessed via `Object.getPrototypeOf(obj)` or `obj.__proto__`)

They're different things with similar names.

### `hasOwnProperty`

```js
p1.hasOwnProperty('name')   // true  — name is on p1 directly
p1.hasOwnProperty('greet')  // false — greet is on Person.prototype, not p1
```

### Walking the chain

```js
let proto = Object.getPrototypeOf(p1)
while (proto !== null) {
    console.log(proto)
    proto = Object.getPrototypeOf(proto)
}
// Person.prototype → Object.prototype → (stops)
```

### Prototypal inheritance

Link `Dog.prototype` to `Animal.prototype` using `Object.create` — not a copy, a live link:

```js
function Animal(name) { this.name = name }
Animal.prototype.speak = function () { console.log(`${this.name} makes a sound.`) }

function Dog(name) {
    Animal.call(this, name)  // borrow constructor
}
Dog.prototype = Object.create(Animal.prototype)  // link prototype chain
Dog.prototype.bark = function () { console.log(`${this.name} barks.`) }

const d = new Dog('Rex')
d.speak()  // inherited from Animal.prototype
d.bark()   // Dog's own method
```

`Animal.call(this, name)` — runs Animal's constructor with `this = new Dog instance`. Sets `name` without a second property assignment.

`Object.create(Animal.prototype)` — creates new object whose `[[Prototype]]` is `Animal.prototype`. Link, not copy.

### Q&A

**What's the difference between `Object.create(Animal.prototype)` and copying Animal's methods?**
`Object.create` creates a link — changes to `Animal.prototype` after the fact still affect `Dog`. A copy would be a snapshot — disconnected.

**Why use `Animal.call(this, name)` instead of `this.name = name` directly in Dog?**
If `Animal` does more than set `name` (validation, other properties), you'd have to duplicate that logic in `Dog`. Borrowing the constructor means `Dog` always stays in sync with `Animal`'s initialization logic.

**Why does `hasOwnProperty('greet')` return false?**
`greet` lives on `Person.prototype`, not on the instance. `hasOwnProperty` only checks own properties — not anything in the prototype chain.

#### In your words
Every object in JavaScript has an internal `[[Prototype]]` link pointing to another object, forming a chain. When you access a property that doesn't exist on the object itself, the engine follows that link outward until it finds it or reaches `null`. This is how method sharing works — methods live on `Constructor.prototype` once and are shared across all instances without copying — and understanding it is what makes `instanceof`, `hasOwnProperty`, and `Object.create` make sense rather than feeling like magic.

## Classes & Inheritance

### Concept

`class` is syntactic sugar over the prototype system. Under the hood it creates the same constructor functions and prototype links — just with cleaner syntax.

```js
// These are equivalent:

// Prototype way
function Animal(name) { this.name = name }
Animal.prototype.speak = function() { console.log(this.name) }

// Class way
class Animal {
    constructor(name) { this.name = name }
    speak() { console.log(this.name) }
}
```

### extends and super

`extends` sets up the prototype chain between classes — equivalent to `Dog.prototype = Object.create(Animal.prototype)`.

`super` has two distinct uses:
- In `constructor` — `super(name)` calls the parent constructor (equivalent to `Animal.call(this, name)`)
- In any other method — `super.speak()` calls the parent's version of that method

```js
class Dog extends Animal {
    constructor(name) {
        super(name)       // must be called before accessing this
    }

    speak() {
        super.speak()     // calls Animal's speak with this = Dog instance
    }
}
```

### Static methods

`static` methods belong to the class itself, not instances. Called on the class, not on objects:

```js
class Animal {
    static create(name) {
        return new Animal(name)  // factory — creates instance without caller using new
    }
}

Animal.create('Tom')  // ✓
a1.create('Tom')      // ✗ — not on instances
```

### Private fields

Declared with `#` — inaccessible outside the class, enforced at the language level:

```js
class Animal {
    #sound                          // declaration required at class top level

    constructor(name, sound) {
        this.name = name
        this.#sound = sound         // private — only accessible inside class
    }

    speak() {
        console.log(`${this.#sound}`)  // ✓ inside class
    }
}

a.#sound  // SyntaxError — not accessible outside
a.sound   // undefined — no public property exists
```

### Q&A

**Why must `super()` be called before `this` in a subclass constructor?**
Until `super()` runs, `this` doesn't exist in the subclass — the parent constructor is responsible for creating the object. Accessing `this` before `super()` throws a ReferenceError.

**What's the difference between static methods and prototype methods?**
Prototype methods (`speak()`) are available on instances. Static methods (`Animal.create()`) are only available on the class itself — they're utility functions that relate to the class but don't need an instance.

**Why use private fields over a naming convention like `_sound`?**
`_sound` is just a convention — anyone can still access `obj._sound`. `#sound` is enforced by the language itself — accessing it outside the class throws a SyntaxError at parse time.

#### In your words
`class` syntax is syntactic sugar over JavaScript's prototype system — the same chain exists under the hood, with `extends` equivalent to `Object.create(Parent.prototype)` and `super()` equivalent to calling the parent constructor with the child's `this`. `static` methods belong to the class itself, not instances — useful for factory methods and utilities that don't need an object to operate on. Private fields with `#` are enforced at the language level: accessing them outside the class is a `SyntaxError` at parse time, not just a convention violation.

## Higher-Order Functions

### Concept

A higher-order function is a function that **takes a function as an argument**, **returns a function**, or both.

This treats functions as data — you can pass them around, store them, and compose them like any other value. The callback is the variable part; the looping or sequencing logic is fixed.

**Two forms:**
- **Accepts a function:** `map`, `filter`, `reduce`, `groupBy` — the caller decides what to do with each element
- **Returns a function:** `compose`, `pipe`, `memoize`, `once` — the caller gets a new specialised function

HOCs in React are HOFs — they accept a component (a function), and return a new enhanced component (a function).

### Patterns

```js
// transform (map) — apply fn to every element
function transformMap(arr, fn) {
    const result = []
    for (let item of arr) result.push(fn(item))
    return result
}

// transformFilter — keep elements where predicate returns true
function transformFilter(arr, fn) {
    const result = []
    for (let item of arr) if (fn(item)) result.push(item)  // push item, not fn(item)
    return result
}

// transformReduce — collapse to single value
// accumulator-first convention: fn(acc, currentItem)
function transformReduce(arr, fn, acc) {
    let result = acc
    for (let item of arr) result = fn(result, item)
    return result
}

// compose — chain functions right to left
// toReversed() creates a copy — avoids mutating funcs across calls
function compose(...funcs) {
    return function(val) {
        for (let func of funcs.toReversed()) val = func(val)
        return val
    }
}

// groupBy — group elements by the value fn returns for each item
function groupBy(arr, fn) {
    const result = {}
    for (let item of arr) {
        const key = fn(item)
        if (Object.hasOwn(result, key)) result[key].push(item)
        else result[key] = [item]
    }
    return result
}
```

### Gotchas

**`transformFilter` pushes `item`, not `fn(item)`:** the predicate tests the element, it doesn't transform it. Pushing `fn(item)` would push `true`/`false` instead of the actual element.

**`transformReduce` accumulator order:** convention is `fn(accumulator, currentItem)` — accumulator first. Reversing it (`fn(item, acc)`) works for commutative operations (addition) but silently breaks for non-commutative ones (subtraction, string concat).

**`compose` with `.reverse()` mutation:** `.reverse()` mutates the array in place. Calling the composed function a second time would re-reverse the already-reversed array, running functions in the wrong order. Use `.toReversed()` (ES2023, returns a copy) or `[...funcs].reverse()`.

**`groupBy` elements are shared references:** `groupBy` creates a new object with new arrays, but the elements inside are the same references as in the original array. Mutating an element's property through the result mutates the original too.

**`compose` vs `pipe`:**
- `pipe(f, g, h)(x)` → `f` runs first: `h(g(f(x)))`... wait no: `f(x)` → `g(result)` → `h(result)` — left to right
- `compose(f, g, h)(x)` → `h` runs first: `f(g(h(x)))` — right to left
- `compose` matches mathematical notation: `f ∘ g ∘ h` means apply `h` first

### Q&A

**What makes `map`, `filter`, `reduce` higher-order functions if they don't return a function?**
HOF means takes OR returns a function — not both required. `map`/`filter`/`reduce` accept a callback, which is a function. That alone qualifies them.

**Why does mutating `result[25]` in a `groupBy` result not affect the original array?**
`result[25]` is a new array — pushing to it doesn't add to the original. But the objects inside are shared by reference. Mutating a property on `result[25][0]` WOULD affect the original because both point to the same object in memory.

**When would you use `compose` over `pipe`?**
Personal preference mostly. `pipe` reads left-to-right like a sentence — easier to reason about for most people. `compose` matches mathematical convention. In practice, `pipe` is more common in JS codebases.

#### In your words
A higher-order function either takes a function as an argument or returns one — the core idea is separating the fixed logic from the variable part, which the caller supplies as a callback. `map`, `filter`, and `reduce` are the canonical examples: they handle the looping while the callback handles the transformation. The critical implementation detail for `compose` is to copy the array before reversing — `.reverse()` mutates in place, so without a copy, the second call runs functions in the opposite order.

## Iterators & the Iteration Protocol

### Concept

`for...of` doesn't loop directly — it calls `[Symbol.iterator]()` on the target to get an **iterator**, then repeatedly calls `.next()` on it until `done: true`.

**Two distinct things:**
- **Iterable** — any object with a `[Symbol.iterator]()` method. Arrays, strings, Maps, Sets are built-in iterables. Plain objects are not.
- **Iterator** — the object returned by `[Symbol.iterator]()`. Must have a `.next()` method that returns `{ value, done }`.

The same protocol powers `for...of`, destructuring, spread (`[...iter]`), and `Array.from` — they all call `[Symbol.iterator]()` and consume `.next()`.

### Patterns

```js
// manual protocol — what for...of does under the hood
const arr = ['a', 'b', 'c']
const iter = arr[Symbol.iterator]()
iter.next()  // { value: 'a', done: false }
iter.next()  // { value: 'b', done: false }
iter.next()  // { value: 'c', done: false }
iter.next()  // { value: undefined, done: true }

// factory pattern — [Symbol.iterator]() returns a new iterator each call
// current lives in closure — independent per call, reusable
const range = {
  start: 1,
  end: 3,
  [Symbol.iterator]() {
    let current = this.start
    const end = this.end
    return {
      next() {
        const done = current > end
        const result = { value: done ? undefined : current, done }
        current++
        return result
      }
    }
  }
}
for (const n of range) console.log(n)  // 1, 2, 3 — reusable, each for...of gets fresh state
[...range]   // [1, 2, 3]
[...range]   // [1, 2, 3] — same result, fresh iterator each time

// self-referential pattern — object is its own iterator
// current lives on the object — shared state, one-shot
const countdown = {
  current: 3,
  [Symbol.iterator]() { return this },
  next() {
    const done = this.current < 0
    const result = { value: done ? undefined : this.current, done }
    this.current--
    return result
  }
}
for (const n of countdown) console.log(n)  // 3, 2, 1, 0
for (const n of countdown) console.log(n)  // prints nothing — state exhausted

// class-based infinite iterator
class InfiniteCounter {
  constructor(start = 1, step = 1) {
    this.current = start
    this.step = step
  }
  [Symbol.iterator]() { return this }
  next() {
    const result = { value: this.current, done: false }
    this.current += this.step
    return result
  }
}
const [a, b, c] = new InfiniteCounter(0, 2)  // 0, 2, 4
```

### Gotchas

**Plain objects are not iterable:** `for...of {}` throws `TypeError: obj is not iterable` — no `[Symbol.iterator]` method.

**`this` inside the iterator's `next()`:** if the iterator is a separate object (factory pattern) and `next` uses `this`, the call site matters. `for...of` calls `next()` as a plain function — default binding applies. Use an arrow function to inherit `this` from the enclosing `[Symbol.iterator]()` call, where `this` is the original object.

**Factory vs self-referential:**
| | Factory | Self-referential |
|---|---|---|
| `current` lives | in closure | on object |
| Reusable? | ✅ fresh state each `for...of` | ❌ one-shot |
| Use case | most iterables | stream-like, consumed once |

**Infinite iterators:** never return `done: true`. Never use `for...of` directly on them — destructuring or `Array.from({ length: n }, ...)` to consume safely.

### Q&A

**Why do two `[...range]` calls produce the same result?**
Each spread calls `range[Symbol.iterator]()` fresh — a new closure, a new `current` starting from `this.start`. State is not shared between calls.

**Why doesn't `for...of` work on plain objects?**
Plain objects have no `[Symbol.iterator]` method. The protocol requires it. Use `Object.values(obj)` or `Object.entries(obj)` with `for...of` instead.

**What's the difference between an iterable and an iterator?**
An iterable has `[Symbol.iterator]()` — it produces iterators. An iterator has `.next()` — it does the actual work. An object can be both (self-referential pattern: `[Symbol.iterator]() { return this }`).

#### In your words
An iterable is any object with a `[Symbol.iterator]()` method that returns an iterator — an object with `.next()` that returns `{ value, done }`. `for...of`, destructuring, and spread all work by calling `[Symbol.iterator]()` and repeatedly calling `.next()` under the hood, which is why they work on arrays, strings, Maps, and Sets but throw on plain objects — plain objects have no `[Symbol.iterator]`. The two patterns are factory, where each `for...of` call gets a fresh iterator with its own closure state, and self-referential, where the object is its own iterator using `return this`, which is one-shot but simpler.

---

## Section 2 — Core Concepts (continued)

---

### Generators

#### Concept

A generator function (`function*`) does not execute when called. It returns a **generator object** — a controller that implements both the iterator and iterable protocols. Execution only starts when you call `.next()` on it.

Each `.next()` call runs the function body until it hits a `yield`, pauses there, and returns `{ value: <yielded value>, done: false }`. Local state (variables) is frozen between calls — the execution context stays alive. When the function body ends (or hits `return`), the next `.next()` returns `{ value: undefined, done: true }`.

**Mental model:** a generator is a pauseable function. `yield` is a checkpoint — pause here, hand this value out, wait for the next `.next()` before continuing.

**Two-way communication:** `.next(value)` can pass a value back *into* the generator. That value becomes the result of the `yield` expression the generator is currently paused at. The first `.next()` call's argument is always ignored — there's no yield waiting to receive it yet.

```js
function* gen() {
  const x = yield 1   // x gets whatever next .next(value) sends in
  const y = yield 2
}
const g = gen()
g.next()      // runs to yield 1, returns { value: 1, done: false }
g.next(10)    // resumes, x = 10, runs to yield 2, returns { value: 2, done: false }
g.next(20)    // resumes, y = 20, function ends, returns { value: undefined, done: true }
```

**Infinite generators:** use `while (true)` with `yield` inside — never set `done: true`. Consume with `take()`, destructuring, or `Array.from({ length: n })`.

#### Patterns

**Finite sequence:**
```js
function* range(start, end) {
  let current = start
  while (current <= end) {
    yield current
    current++
  }
}
```

**Infinite sequence with simultaneous destructuring update:**
```js
function* fibonacci() {
  let [prev, curr] = [0, 1]
  while (true) {
    yield prev;
    [prev, curr] = [curr, curr + prev]  // leading ; guards against ASI treating [ as property access
  }
}
```

**Consuming n values from a generator:**
```js
function take(gen, count) {
  return Array.from({ length: count }, () => gen.next().value)
}
```

**zip — works with any iterable via iterator protocol:**
```js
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
```

#### Gotchas

**ASI trap with destructuring after yield:**
```js
yield prev
[prev, curr] = [curr, prev + curr]  // ❌ JS reads: yield prev[prev, curr] = ...
```
Fix: add `;` at the end of `yield prev` or as a leading `;` on the `[` line.

**`.next(value)` on the first call is always ignored** — the generator hasn't started yet, there's no `yield` expression waiting to receive it.

**Generators are one-shot by default** — once exhausted, all further `.next()` calls return `{ value: undefined, done: true }`. Create a new generator object to restart.

**`for...of` on infinite generators will hang** — always consume with a limit (`take`, destructuring with fixed length, `break` inside the loop).

#### Q&A

**Why does calling a generator function not run it?**
Calling `gen()` only allocates the generator object and sets up the execution context. Nothing in the function body runs until the first `.next()`. This is what enables lazy evaluation — you create the sequence without paying any computation cost upfront.

**What's the difference between `yield value` and `return value` in a generator?**
`yield` pauses with `done: false` and can be resumed. `return` ends the generator with `done: true`. After `return`, the generator is exhausted.

**Why does the first `.next()` ignore its argument?**
The argument to `.next(value)` fills the result of the `yield` expression the generator is paused at. On the first call, the generator hasn't started — there's no `yield` expression waiting. The value has nowhere to go.

#### In your words
A generator function uses `function*` and returns a generator object when called — the body doesn't run until you call `.next()`. Each `.next()` runs the body until the next `yield`, pauses with local state frozen, and returns `{ value, done: false }` — `yield` is the checkpoint. The first `.next()` argument is always ignored since there's no `yield` expression waiting to receive it yet, and generators are one-shot: once exhausted, all further `.next()` calls return `{ value: undefined, done: true }`.

---

## Section 3 — Async JavaScript

### Callbacks

#### Concept

JS is single-threaded — only one thing executes at a time. When you need work that takes time (network request, file read, timer), you can't block the thread and wait — everything else would freeze.

The solution: hand JS a function and say "when you're done, call this." That's a callback.

JS doesn't do the async work itself. The **runtime environment** does — the browser has Web APIs (timers, fetch, DOM events), Node.js has libuv (file I/O, network). JS registers the work and passes the callback. The environment does the actual operation. When complete, the callback is queued for JS to execute.

**JS never truly runs in the background** — it's always single-threaded. It delegates the waiting to the environment.

#### Error-first convention

Node.js standardised: callback always receives `(err, result)` as first two arguments.

```js
fetchUser(1, (err, user) => {
  if (err) { console.log(err.message); return }  // check err first, early return
  console.log(user)
})
```

Rule: always check `err` first. If truthy, something went wrong — don't use result.

#### Callback hell

Dependent async operations require nesting — each step inside the previous callback:

```js
fetchUser(1, (err, user) => {
  if (err) { ... return }
  fetchUserPosts(user.id, (err, posts) => {  // user accessible via closure
    if (err) { ... return }
    console.log(user, posts)
  })
})
```

Problems: each level adds an indent, error handling is repeated at every level, deeply nested code is hard to read and maintain.

#### Escape pattern — named functions

Break each step into a named function. Flat structure, but breaks the closure chain — the inner named function has no access to outer variables:

```js
function onUser(err, user) {
  if (err) { ... return }
  fetchUserPosts(user.id, onPost)  // pass onPost directly — no wrapper needed
}

function onPost(err, posts) {
  if (err) { ... return }
  console.log(posts)  // can't access user — defined outside onUser's scope
}

fetchUser(1, onUser)
```

#### Escape pattern — named function + closure wrapper

Define the inner named function inside the outer one. It closes over the outer's variables:

```js
function onUser(err, user) {
  if (err) { ... return }

  function onPost(err, posts) {    // defined inside onUser — closes over user
    if (err) { ... return }
    console.log(user, posts)       // user accessible via closure
  }

  fetchUserPosts(user.id, onPost)
}

fetchUser(1, onUser)
```

#### Gotchas

**Callbacks can be called multiple times** — nothing in the pattern prevents a function from calling your callback 0, 1, or many times. The interview question showed this directly:

```js
function getData(cb) {
  cb(null, 'first')
  cb(null, 'second')   // nothing stops this — both run
}
```

Promises solve this — a Promise can only settle once.

**Zalgo — sync vs async inconsistency:** a callback-based function that calls the callback synchronously in some code paths and asynchronously in others causes unpredictable execution order. Always be consistently one or the other. The fix: always use `setTimeout` (even with delay 0) on the sync path to defer it.

```js
// WRONG — Zalgo
function maybeAsync(val, cb) {
  if (cache[val]) cb(null, cache[val])  // sync
  else fetchFromDB(val, cb)             // async
}

// RIGHT — always async
function maybeAsync(val, cb) {
  if (cache[val]) setTimeout(() => cb(null, cache[val]), 0)  // deferred
  else fetchFromDB(val, cb)
}
```

#### Q&A

**Who actually does the async work if JS is single-threaded?**
The runtime environment — browser Web APIs or Node.js libuv. JS registers the callback and moves on. The environment performs the operation (timer, I/O, network). When done, the callback is placed in the task queue for JS to pick up.

**Why do all section labels print before any results when running the file?**
All `console.log('label -----')` lines are synchronous — they run immediately. All `setTimeout` callbacks are async — they run after the synchronous code finishes, once their timers fire. This is the event loop in action (covered in its own topic).

**What's the difference between callbacks and Promises for the "called multiple times" problem?**
Callbacks have no enforcement mechanism — whoever calls your callback controls how many times it runs. Promises have it built in — calling `resolve` or `reject` after the first time is silently ignored. The language enforces single settlement.

#### In your words
A callback is a function you pass to another function to be called when async work completes. JavaScript itself is single-threaded — the runtime environment handles the actual waiting and places the callback in the task queue when done. The error-first convention puts the error as the first argument so you always check for failure before using the result. The main limitations are that dependent operations require nesting, and there's no enforcement preventing a callback from being called multiple times — both problems that Promises were designed to solve.

### Promises

#### Concept

A Promise is a placeholder for a value that isn't available yet — it represents the eventual result of an async operation. Once created, it's in one of three states:

- **Pending** — work in progress, no value yet
- **Fulfilled** — completed successfully, has a value
- **Rejected** — failed, has an error

Once a Promise settles (fulfills or rejects), it stays that way. Any further `resolve`/`reject` calls are silently ignored — this is what solves the "called multiple times" problem that callbacks had.

**Primary problem solved:** callback hell — deeply nested async chains with repeated error handling at every level. Promises replace that with flat `.then` chaining and a single `.catch` that covers errors from any step.

#### Creation

```js
const p = new Promise((resolve, reject) => {
  // executor runs synchronously
  setTimeout(() => resolve('done'), 300)   // fulfil with value
  // reject(new Error('failed'))           // reject with Error
})

Promise.resolve(42)              // already fulfilled
Promise.reject(new Error('x'))   // already rejected
```

#### Consumption

```js
p
  .then(value => { ... })    // runs on fulfil — receives resolved value
  .catch(err => { ... })     // runs on reject — receives Error
  .finally(() => { ... })    // always runs — no arguments, cleanup only
```

#### Chaining

`.then` returns a new Promise. What the next `.then` receives depends on what you return:

```js
Promise.resolve(1)
  .then(val => val + 1)              // plain value → wrapped in resolved Promise, next receives 2
  .then(val => fetchMore(val))       // return a Promise → chain waits for it to settle
  .then(val => console.log(val))     // receives fetchMore's resolved value
```

**Missing `return` is the most common bug:**
```js
.then(user => {
  fetchUserPosts(user.id)   // ← no return — next .then receives undefined silently
})
```

#### Error propagation

If any step throws or rejects, all subsequent `.then` are skipped until the nearest `.catch`:

```js
Promise.resolve(1)
  .then(v => { throw new Error('oops') })   // throws
  .then(v => console.log('skipped'))         // never runs
  .catch(err => console.log(err.message))    // 'oops'
  .then(val => console.log(val))             // runs — .catch returned undefined, chain recovered
```

`.catch` returning a value settles the chain back to fulfilled — subsequent `.then` run normally.

#### Combinators

| Combinator | Resolves when | Rejects when |
|---|---|---|
| `Promise.all` | ALL resolve → array of values | ANY rejects → first error |
| `Promise.allSettled` | ALL settle (never rejects) → array of `{ status, value/reason }` | — |
| `Promise.race` | FIRST settles (resolve or reject) → its value/error | FIRST settles with rejection |
| `Promise.any` | FIRST resolves → its value | ALL reject → `AggregateError` |

```js
// all — fails fast
Promise.all([fetchUser(1), fetchUser(2)])
  .then(users => console.log(users))    // [user1, user2]
  .catch(err => console.log(err.message))

// allSettled — wait for all, inspect each
Promise.allSettled([fetchUser(0), fetchUser(1)]).then(results => {
  results.forEach(r => {
    if (r.status === 'fulfilled') console.log(r.value)
    else console.log(r.reason.message)
  })
})

// race — first to settle wins
Promise.race([
  fetchUser(1),
  new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 100))
]).catch(err => console.log(err.message))  // 'Timeout' — 100ms beats 300ms

// any — first to resolve wins, AggregateError if all reject
Promise.any([fetchUser(0), fetchUser(1)])
  .then(user => console.log(user))  // first resolved user

Promise.any([rejectAll...])
  .catch(err => err.errors.forEach(e => console.log(e.message)))  // all errors
```

#### Q&A

**Why does `.catch` after a `.then` that throws still let the chain continue?**
`.catch` itself returns a Promise. If `.catch` doesn't throw or return a rejected Promise, it resolves — subsequent `.then` receive its return value (or `undefined` if nothing returned).

**What's the difference between `.then(onFulfil, onReject)` and `.then(onFulfil).catch(onReject)`?**
`.then(onFulfil, onReject)` — `onReject` does NOT catch errors thrown inside `onFulfil`. `.catch` does. Always use the separate `.catch` pattern.

**`Promise.race` vs `Promise.any`?**
`race` — first to settle, resolve OR reject. `any` — first to resolve only. Use `any` when you want the fastest success and don't care about individual failures. Use `race` for timeout patterns.

**Why is the missing `return` in `.then` such a common bug?**
No runtime error — the chain continues with `undefined`. Nothing tells you data was lost. Always check: does every `.then` that starts an async operation have an explicit `return`?

#### In your words
A Promise is a placeholder for a value that isn't available yet — once it settles it stays that way, which solves the "called multiple times" problem that callbacks had. `.then` returns a new Promise, and what the next `.then` receives depends on what you return: a plain value is wrapped and passed forward, returning a Promise causes the chain to wait for it, and returning nothing silently passes `undefined` — the most common bug. The four combinators handle different scenarios: `all` for requiring every result, `allSettled` for inspecting all without failing fast, `race` for the first to settle, and `any` for the first to succeed.

---

### async/await

#### Concept

`async/await` is syntactic sugar over Promises. It lets you write async code that reads synchronously — no `.then` chains, no nesting.

**`async` function:**
- Always returns a Promise, no matter what you return inside
- Return a plain value → resolves with that value
- Return a Promise → **adoption** — the async function's Promise mirrors the returned Promise's state (no double-wrapping)
- Throw → rejects with the thrown error

**`await`:**
- Pauses the **async function's** execution until the Promise settles — the thread keeps running
- Can only be used inside `async` functions or at the top level of ES modules
- On rejection: surfaces the error as a throw inside the async function

**Sequential vs parallel:**
```
Sequential — step 2 depends on step 1's result:
  const user = await fetchUser(id)
  const posts = await fetchUserPosts(user.id)   // needs user.id

Parallel — independent operations, no dependency:
  const [a, b] = await Promise.all([fetchA(), fetchB()])  // fire simultaneously
```

Sequential when independence exists wastes time proportional to the number of operations.

**`return` vs `return await` inside try/catch — the critical gotcha:**
```js
// return — adoption, rejection bypasses catch
async function unsafe() {
  try {
    return fetchData()       // Promise escapes try block before rejecting
  } catch (err) { ... }     // never fires
}

// return await — await throws inside try, catch fires
async function safe() {
  try {
    return await fetchData() // rejection surfaces here, catch owns it
  } catch (err) { ... }     // fires ✓
}
```

Without a try/catch, both are equivalent — the rejection propagates to the caller either way. The difference only matters **inside a try/catch**.

#### Patterns

```js
// sequential fetch with error handling
async function getUserWithPosts(id) {
  try {
    const user = await fetchUser(id)
    const posts = await fetchUserPosts(user.id)
    return { user, posts }
  } catch (err) {
    console.log(err.message)
  }
}

// parallel fetch
async function getUsersBatch(ids) {
  try {
    return await Promise.all(ids.map(id => fetchUser(id)))
  } catch (err) {
    console.log(err.message)
  }
}

// retry with exhaustion — real-world utility pattern
async function retryAsync(fn, retries) {
  while (retries) {
    try {
      return await fn()
    } catch (err) {
      retries--
      if (!retries) throw err
    }
  }
}
```

#### Gotchas

**Missing `await` at call site:**
```js
console.log(getUserData())   // Promise { <pending> } — no error, just wrong
```
No warning. Silently logs a pending Promise instead of the resolved value.

**`return` without `await` inside try/catch:**
The rejection escapes the catch block via adoption. Add `await` to keep the rejection local.

**Sequential when parallel is possible:**
```js
const a = await fetchA()   // 300ms
const b = await fetchB()   // 300ms after A finishes — 600ms total
// vs
const [a, b] = await Promise.all([fetchA(), fetchB()])  // 300ms total
```

**`await` inside `.forEach`:**
```js
ids.forEach(async id => await fetchUser(id))  // doesn't wait — forEach ignores returned Promises
// fix: for...of or Promise.all
```

#### Q&A

**Why does `await` not block the thread?**
`await` only suspends the async function — it hands control back to the event loop. Other code, other callbacks, other Promises keep running. The function resumes when the awaited Promise settles.

**When is `return` vs `return await` identical?**
When there's no try/catch wrapping the return. Without a catch, both let the rejection propagate to the caller. The difference is only observable inside a try/catch.

**Why can't you use `await` inside `.forEach`?**
`.forEach` doesn't await the returned Promises from the async callbacks. It fires all callbacks and moves on. Use `for...of` to await sequentially, or `Promise.all` to await in parallel.

#### In your words
async/await is syntactic sugar over Promises that lets async code read like synchronous code. An async function always returns a Promise — returning a plain value resolves it, throwing rejects it, and returning a Promise causes adoption where the outer Promise mirrors the returned Promise's state. The critical gotcha is `return` versus `return await` inside a try/catch: without `await`, the rejection escapes via adoption before the catch block can see it, so the catch is useless — adding `await` surfaces the rejection as a throw inside the try, where the catch can handle it.

---

### Event Loop

#### Concept

JS is single-threaded — one call stack, one thing running at a time. The event loop is the coordinator that decides what runs next once the call stack is empty.

**Four components:**

| Component | What it is |
|-----------|-----------|
| Call stack | Where code actually executes. LIFO. Only one thing runs at a time. |
| Web APIs / Node internals | Handles async waiting — timers, network, I/O. Not part of JS. Callbacks queued here when work completes. |
| Microtask queue | Promise callbacks (`.then`, `.catch`, `await` resumptions), `queueMicrotask`. High priority. |
| Macrotask queue | `setTimeout`, `setInterval`, I/O callbacks. One per event loop turn. |

**Event loop's actual job:** when the call stack is empty, check the queues and move the next item onto the stack. That's it.

**Priority order — always:**
```
sync code (call stack)
  → drain ALL microtasks
    → run ONE macrotask
      → drain ALL microtasks
        → run ONE macrotask
          → ...
```

Microtasks queued inside a microtask still drain before the next macrotask — the queue keeps draining until it's empty.

**`await` and the event loop:**
Each `await` splits the async function in two. The code after the `await` is queued as a microtask — it goes to the back of the microtask queue. Whatever is already in the queue runs first.

```js
async function run() {
  console.log('1')   // sync — runs immediately when run() is called
  await null
  console.log('2')   // queued as microtask after sync phase
}

console.log('4')
run()                // runs synchronously up to first await → logs '1'
console.log('5')
Promise.resolve().then(() => console.log('6'))
setTimeout(() => console.log('7'), 0)

// Output: 4 1 5 2 6 3... wait — no 3 here, that's a different example
// Key: run() logs '1' synchronously, not after '5'
```

**`queueMicrotask`:**
Direct microtask scheduling without a Promise. Equivalent position in the queue to `Promise.resolve().then(cb)` — whichever is registered first runs first. No allocation overhead, intent is explicit.

#### Gotchas

**`setTimeout(fn, 0)` is not immediate:** the 0ms just means "fire the callback as soon as possible" — but that still means after the call stack empties and all microtasks drain.

**async functions run synchronously to the first `await`:** `run()` doesn't yield until it hits `await`. Everything before the first `await` is synchronous.

**New microtasks go to the back of the queue:** a `.then` queued inside a `.then` runs after already-queued microtasks, but still before any macrotask.

#### Q&A

**Why does `Promise.resolve().then()` beat `setTimeout(fn, 0)` even if the timeout fires "immediately"?**
The timeout callback lands in the macrotask queue. Microtasks always drain completely before the event loop picks up the next macrotask. The queue position, not the timing, decides the order.

**What's the difference between `queueMicrotask` and `Promise.resolve().then()`?**
Functionally identical position in the queue. `queueMicrotask` is more direct — no Promise object created, no return value. Use it when you want to defer work to the microtask queue without the overhead of a Promise.

#### In your words
JavaScript is single-threaded — one call stack, one thing at a time. The event loop's job is to move callbacks from queues onto the call stack once it's empty. There are two queues with different priorities: the microtask queue — where Promise callbacks and `await` resumptions land — drains completely between each macrotask, which holds `setTimeout` and I/O callbacks. This means `Promise.resolve().then(fn)` always runs before `setTimeout(fn, 0)` even with a zero delay, and async functions run synchronously up to their first `await` — they don't get deferred to the microtask queue until they yield.
