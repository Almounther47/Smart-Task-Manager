const express = require('express');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.post('/focus-session', async (req, res) => {
  const durationMinutes = Number(req.body.duration_minutes) || 25;
  const xpEarned = 15;

  const { data: session, error: insertError } = await req.supabase
    .from('focus_sessions')
    .insert({
      user_id: req.user.id,
      duration_minutes: durationMinutes,
      xp_earned: xpEarned,
    })
    .select()
    .single();

  if (insertError) {
    return res.status(400).json({ error: insertError.message });
  }

  const { data: profile, error: profileError } = await req.supabase
    .from('profiles')
    .select('xp_points')
    .eq('id', req.user.id)
    .single();

  if (profileError) {
    return res.status(400).json({ error: profileError.message });
  }

  const newXp = (profile.xp_points || 0) + xpEarned;
  const newLeague = newXp >= 500 ? 'gold' : newXp >= 200 ? 'silver' : 'bronze';

  const { error: updateError } = await req.supabase
    .from('profiles')
    .update({ xp_points: newXp, league: newLeague })
    .eq('id', req.user.id);

  if (updateError) {
    return res.status(400).json({ error: updateError.message });
  }

  return res.json({ session, xp_points: newXp, league: newLeague });
});

module.exports = router;
