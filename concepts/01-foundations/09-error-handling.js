// ─────────────────────────────────────────────
// try/catch/finally — execution order
// finally ALWAYS runs — after success, after catch, even after rethrow
// never put return inside finally — it overrides try/catch returns
// ─────────────────────────────────────────────

console.log('try/catch/finally -----')

// path 1 — try succeeds, catch skipped, finally runs
try {
  console.log('Try Executed')
} catch (error) {
  console.log('Catch Executed')   // skipped
} finally {
  console.log('Finally Executed') // always runs
}

// path 2 — try throws, catch runs, finally runs
try {
  console.log('Try Executed')
  throw new Error('Error Thrown')
} catch (error) {
  console.log('Catch Executed')
} finally {
  console.log('Finally Executed')
}

// path 3 — catch rethrows, finally still runs, outer catch picks it up
try {
  try {
    console.log('Try Executed')
    throw new Error('Error Thrown')
  } catch (error) {
    console.log('Catch Executed')
    throw new Error('Error Re-Thrown')  // rethrow
  } finally {
    console.log('Finally Executed')     // runs before rethrow propagates
  }
} catch (error) {
  console.log('Outer Catch Executed')
}


// ─────────────────────────────────────────────
// built-in error types — name + message
// ─────────────────────────────────────────────

console.log('built-in error types -----')

// TypeError — wrong type or operation on wrong type
try {
  const result = {}
  result.nonExistingFunction()
} catch (error) {
  console.log(`${error.name}: ${error.message}`) // TypeError: result.nonExistingFunction is not a function
}

// ReferenceError — accessing variable in TDZ (declared but not initialized)
try {
  const sum = a + b  // a is let — in TDZ at this point
  let a = 5
  let b = 10
} catch (error) {
  console.log(`${error.name}: ${error.message}`) // ReferenceError: Cannot access 'a' before initialization
}

// RangeError — value outside valid range
try {
  const arr = new Array(-1)
} catch (error) {
  console.log(`${error.name}: ${error.message}`) // RangeError: Invalid array length
}


// ─────────────────────────────────────────────
// custom errors — extend Error for domain-specific error types
// ─────────────────────────────────────────────

console.log('custom errors -----')
class ValidationError extends Error {
  constructor(field, message) {
    super(message)               // calls Error constructor — sets message + stack trace
    this.name = 'ValidationError'  // override — Error sets name to 'Error' by default
    this.field = field           // custom property
  }
}

try {
  const input = 'xyz'
  if (input.length < 5)
    throw new ValidationError('input', 'failed to match the min-length validation of length 5')
} catch (error) {
  console.log(error.name)                        // 'ValidationError'
  console.log(error.field, error.message)        // 'input' 'failed to match...'
  console.log(error instanceof ValidationError)  // true
  console.log(error instanceof Error)            // true — prototype chain
}

// ─────────────────────────────────────────────
// rethrowing — handle known errors, rethrow unknown ones
// ─────────────────────────────────────────────

console.log('rethrowing -----')
function validateInput(input) {
  if (typeof input !== 'string')
    throw new TypeError('input must be a string')
  if (input.length < 5)
    throw new ValidationError('input', 'too short')
}

function process(input) {
  try {
    try {
      validateInput(input)
    } catch (err) {
      if (err instanceof ValidationError) {
        console.log('Handled:', err.field, err.message)  // known — handle it
      } else {
        throw err  // unknown — rethrow, let caller deal with it
      }
    }
  } catch (err) {
    console.log('Unhandled:', err.name, err.message)  // TypeError lands here
  }
}

process('xyz')  // ValidationError — handled
process(123)    // TypeError — rethrown, caught by outer