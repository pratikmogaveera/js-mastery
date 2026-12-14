// ─────────────────────────────────────────────
// Async simulation helpers
// ─────────────────────────────────────────────

function fetchUser(id, callback) {
  setTimeout(() =>
    id > 0
      ? callback(null, { id, name: `User_${id}` })
      : callback(new Error('Invalid Id'))
    , 300)
}

function fetchUserPosts(userId, callback) {
  setTimeout(() => {
    userId > 0
      ? callback(null, ['post1', 'post2'])
      : callback(new Error('No posts found'))
  }, 300)
}

// ─────────────────────────────────────────────
// L1 — error-first callback pattern
// ─────────────────────────────────────────────

function handleCallback(err, result) {
  if (err)
    console.log(err.message)
  else
    console.log(result)
}

console.log('error-first callbacks -----')
fetchUser(1, (err, user) => handleCallback(err, user))  // { id: 1, name: 'User_1' }
fetchUser(0, (err, user) => handleCallback(err, user))  // Invalid Id

// ─────────────────────────────────────────────
// L2 — callback hell (nested pyramid)
// ─────────────────────────────────────────────

console.log('callback hell -----')
fetchUser(1, (err, user) => {
  if (err) {
    console.log(err.message)
    return
  }
  fetchUserPosts(user.id, (err, posts) => {  // renamed result → posts for clarity
    if (err) {
      console.log(err.message)
      return
    }
    console.log(posts)  // [ 'post1', 'post2' ]
    console.log(user)   // { id: 1, name: 'User_1' } — accessible via closure
  })
})

fetchUser(0, (err, user) => {
  if (err) {
    console.log(err.message)  // Invalid Id
    return
  }
  fetchUserPosts(user.id, (err, posts) => {
    if (err) {
      console.log(err.message)
      return
    }
    console.log(posts)
    console.log(user)
  })
})

// ─────────────────────────────────────────────
// L3 — named function escape pattern (flat)
// Each step is a named function — no inline nesting, flat structure.
// Tradeoff: named functions break the closure chain — onPost has no access to user.
// ─────────────────────────────────────────────

console.log('named functions -----')

function onUser(err, user) {
  if (err) {
    console.log(err.message)
    return
  }
  fetchUserPosts(user.id, onPost)  // pass onPost directly — no wrapper needed
}

function onPost(err, posts) {
  if (err) {
    console.log(err.message)
    return
  }
  console.log(posts)  // can't log user here — onPost has no access to it
}

fetchUser(1, onUser)  // [ 'post1', 'post2' ] — user not accessible in onPost

// ─────────────────────────────────────────────
// L3 — named function + closure wrapper
// Define onPost inside onUser so it closes over user — both can be logged together.
// ─────────────────────────────────────────────

console.log('named functions + closure -----')

function onUserClosure(err, user) {
  if (err) {
    console.log(err.message)
    return
  }

  function onPostClosure(err, posts) {
    if (err) {
      console.log(err.message)
      return
    }
    console.log(posts)  // [ 'post1', 'post2' ]
    console.log(user)   // { id: 1, name: 'User_1' } — user accessible via closure
  }
  fetchUserPosts(user.id, onPostClosure)
}

fetchUser(1, onUserClosure)  // [ 'post1', 'post2' ] + { id: 1, name: 'User_1' }