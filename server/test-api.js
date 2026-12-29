const BASE = 'http://localhost:3001/api';

async function check(name, path, options, expectedStatus) {
  try {
    const res = await fetch(`${BASE}${path}`, options);
    const ok = res.status === expectedStatus;
    console.log(`${ok ? 'SUCCESS' : 'FAILED'}: ${name} (got ${res.status}, expected ${expectedStatus})`);
    return ok;
  } catch (err) {
    console.log(`FAILED: ${name} (${err.message})`);
    return false;
  }
}

async function run() {
  const results = await Promise.all([
    check('GET /api/tasks rejects missing token', '/tasks', {}, 401),
    check('POST /api/tasks/complete rejects missing token', '/tasks/complete', { method: 'POST' }, 401),
    check('POST /api/tasks/update rejects missing token', '/tasks/update', { method: 'POST' }, 401),
    check('GET /api/analytics rejects invalid token', '/analytics', {
      headers: { Authorization: 'Bearer invalid-token' },
    }, 401),
    check('POST /api/focus-session rejects missing token', '/focus-session', { method: 'POST' }, 401),
    check('GET /api/leaderboard rejects missing token', '/leaderboard', {}, 401),
  ]);

  const allPassed = results.every(Boolean);
  console.log(allPassed ? '\nALL API CHECKS: SUCCESS' : '\nSOME API CHECKS: FAILED');
  process.exit(allPassed ? 0 : 1);
}

run();
