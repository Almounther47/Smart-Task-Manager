const express = require('express');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/analytics', async (req, res) => {
  const [{ data: tasks, error: tasksError }, { data: sessions, error: sessionsError }] =
    await Promise.all([
      req.supabase
        .from('tasks')
        .select('id, status, category, due_date, completed_at, deleted_at')
        .eq('user_id', req.user.id)
        .is('deleted_at', null),
      req.supabase
        .from('focus_sessions')
        .select('xp_earned, completed_at, duration_minutes')
        .eq('user_id', req.user.id),
    ]);

  if (tasksError) return res.status(400).json({ error: tasksError.message });
  if (sessionsError) return res.status(400).json({ error: sessionsError.message });

  const xpByDay = {};
  for (const t of tasks || []) {
    if (t.status === 'done' && t.completed_at) {
      const day = t.completed_at.slice(0, 10);
      const isOnTime = !t.due_date || day <= t.due_date;
      xpByDay[day] = (xpByDay[day] || 0) + (isOnTime ? 30 : 10);
    }
  }
  for (const s of sessions || []) {
    if (s.completed_at) {
      const day = s.completed_at.slice(0, 10);
      xpByDay[day] = (xpByDay[day] || 0) + (s.xp_earned || 15);
    }
  }

  const xpOverTime = Object.keys(xpByDay)
    .sort()
    .slice(-14)
    .map((date) => ({ date, xp: xpByDay[date] }));

  const categoryCounts = {};
  for (const t of tasks || []) {
    const cat = t.category || 'General';
    if (!categoryCounts[cat]) {
      categoryCounts[cat] = { category: cat, total: 0, completed: 0 };
    }
    categoryCounts[cat].total += 1;
    if (t.status === 'done') categoryCounts[cat].completed += 1;
  }

  const totalFocusMinutes = (sessions || []).reduce(
    (sum, s) => sum + (s.duration_minutes || 0),
    0,
  );

  return res.json({
    xpOverTime,
    categoryBreakdown: Object.values(categoryCounts),
    totalFocusMinutes,
    totalCompleted: (tasks || []).filter((t) => t.status === 'done').length,
    totalTasks: (tasks || []).length,
  });
});

module.exports = router;
