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