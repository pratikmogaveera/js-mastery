// ─────────────────────────────────────────────
// Async simulation helpers
// ─────────────────────────────────────────────

function fetchUser(id, delay = 300) {
  return new Promise((resolve, reject) =>
    setTimeout(() =>
      id > 0
        ? resolve({ id, name: `User_${id}` })
        : reject(new Error('Invalid Id'))
      , delay)
  )
}

function fetchUserPosts(userId, delay = 300) {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      userId % 2 === 0
        ? resolve(['post1', 'post2'])
        : reject(new Error('No posts found'))
    }, delay)
  )
}

// ─────────────────────────────────────────────
// L1 — basic Promise chain
// fetchUser → fetchUserPosts → log both
// error propagates to single .catch at the end
// ─────────────────────────────────────────────

console.log('basic chain -----')
fetchUser(1).then(user => console.log(user)).catch(err => console.log(err.message))  // { id: 1, name: 'User_1' }
fetchUser(0).then(user => console.log(user)).catch(err => console.log(err.message))  // Invalid Id

fetchUser(2)
  .then(user => {
    console.log(user)                      // { id: 2, name: 'User_2' }
    return fetchUserPosts(user.id)         // return Promise — chain waits
  })
  .then(posts => console.log(posts))       // [ 'post1', 'post2' ]
  .catch(err => console.log(err.message))

fetchUser(3)
  .then(user => {
    console.log(user)                      // { id: 3, name: 'User_3' }
    return fetchUserPosts(user.id)
  })
  .then(posts => console.log(posts))
  .catch(err => console.log(err.message))  // No posts found — odd id rejects

// ─────────────────────────────────────────────
// L2 — Promise.all
// all must resolve — first rejection short-circuits
// ─────────────────────────────────────────────

console.log('Promise.all -----')
Promise.all([
  fetchUser(0),  // rejects — short-circuits the whole Promise.all
  fetchUser(1),
  fetchUser(2),
])
  .then(users => console.log(users))
  .catch(err => console.log(err.message))  // Invalid Id — first rejection wins

// ─────────────────────────────────────────────
// L2 — Promise.allSettled
// waits for all — fulfilled and rejected alike
// result: { status: 'fulfilled', value } or { status: 'rejected', reason }
// ─────────────────────────────────────────────

console.log('Promise.allSettled -----')
Promise.allSettled([
  fetchUser(0),  // rejects
  fetchUser(1),  // resolves
  fetchUser(2),  // resolves
]).then(results => {
  results.forEach(result => {
    if (result.status === 'fulfilled')
      console.log(`fulfilled - ${JSON.stringify(result.value)}`)
    else
      console.log(`rejected - ${result.reason.message}`)
  })
})

// ─────────────────────────────────────────────
// L3 — Promise.race and Promise.any
// ─────────────────────────────────────────────

console.log('Promise.race / Promise.any -----')
Promise.race([
  fetchUser(1, 300),
  fetchUser(1, 1000),
])
  .then(res => console.log(res))
  .catch(err => console.log(err.message))

Promise.race([
  fetchUser(1, 300),
  new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 100)),  // rejects at 100ms — wins the race
  fetchUser(1, 1000),
])
  .then(res => console.log(res))
  .catch(err => console.log(err.message))  // Timeout — 100ms rejection beats 300ms fetchUser


Promise.any([
  fetchUser(1, 300),                                                                            // resolves at 300ms — wins
  new Promise((_, reject) => setTimeout(() => reject(new Error('Reject v1')), 100)),
  new Promise((_, reject) => setTimeout(() => reject(new Error('Reject v2')), 200)),
])
  .then(res => console.log(res))   // { id: 1, name: 'User_1' } — first resolve wins, rejects ignored

Promise.any([
  new Promise((_, reject) => setTimeout(() => reject(new Error('Reject v1')), 100)),
  new Promise((_, reject) => setTimeout(() => reject(new Error('Reject v2')), 200)),
  new Promise((_, reject) => setTimeout(() => reject(new Error('Reject v3')), 300)),
])
  .then(res => console.log(res))
  .catch(err => err.errors.forEach(er => console.log(er.message)))  // all 3 messages — AggregateError