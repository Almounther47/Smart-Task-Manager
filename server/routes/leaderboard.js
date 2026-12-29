const express = require('express');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/leaderboard', async (req, res) => {
  const { data, error } = await req.supabase
    .from('profiles')
    .select('*')
    .order('xp_points', { ascending: false })
    .limit(10);

  if (error) {
    return res.status(400).json({ error: error.message });
  }
  return res.json(data || []);
});

module.exports = router;
