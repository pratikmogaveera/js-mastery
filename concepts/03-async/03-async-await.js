// ─────────────────────────────────────────────
// Async simulation helpers
// ─────────────────────────────────────────────

function fetchUser(id) {
  return new Promise((resolve, reject) =>
    setTimeout(() =>
      id > 0
        ? resolve({ id, name: `User_${id}` })
        : reject(new Error('Invalid id')),
      300)
  )
}

function fetchUserPosts(userId) {
  return new Promise((resolve, reject) =>
    setTimeout(() =>
      userId % 2 === 0
        ? resolve(['post1', 'post2'])
        : reject(new Error('No posts found')),
      300)
  )
}

// ─────────────────────────────────────────────
// L1 — getUserWithPosts
// sequential fetch: user first, then posts via user.id
// single try/catch covers both async steps
// ─────────────────────────────────────────────

async function getUserWithPosts(id) {
  try {
    const user = await fetchUser(id)
    const posts = await fetchUserPosts(user.id)
    return { user, posts }
  } catch (error) {
    console.log(error.message)
  }
}

console.log('getUserWithPosts -----')
await getUserWithPosts(0)                        // Invalid id
console.log(await getUserWithPosts(2))           // { user: { id: 2, name: 'User_2' }, posts: [ 'post1', 'post2' ] }


// ─────────────────────────────────────────────
// L2 — getUsersBatch
// parallel fetch: all ids fire simultaneously via Promise.all
// use when operations are independent — no step depends on another's result
// ─────────────────────────────────────────────

async function getUsersBatch(ids) {
  try {
    const result = await Promise.all(ids.map(id => fetchUser(id)))
    return result
  } catch (error) {
    console.log(error.message)
  }
}

console.log('getUsersBatch -----')
console.log(await getUsersBatch([1, 2, 3]))      // [ { id: 1, name: 'User_1' }, { id: 2, name: 'User_2' }, { id: 3, name: 'User_3' } ]

// ─────────────────────────────────────────────
// L3 — retryAsync
// retries fn up to `retries` times before throwing the last error
// return await (not return) — keeps rejection inside try/catch
// ─────────────────────────────────────────────

async function retryAsync(fn, retries) {
  while (retries) {
    try {
      return await fn()
    } catch (error) {
      retries -= 1
      if (!retries) throw error
    }
  }
}

// mockFailure — returns a fn that fails `fails` times then succeeds
function mockFailure() {
  const fails = 2
  let tries = 1
  return function () {
    if (tries > fails)
      return true
    else {
      console.log(`Failure: ${tries++}`)  // Failure: 1, Failure: 2
      throw new Error('Mock failure occured')
    }
  }
}

console.log('retryAsync -----')
const mf1 = mockFailure()
console.log(await retryAsync(mf1, 3))    // Failure: 1 → Failure: 2 → true

const mf2 = mockFailure()
try {
  await retryAsync(mf2, 2)
} catch (error) {
  console.log(error.message)             // Failure: 1 → Failure: 2 → Mock failure occured
}