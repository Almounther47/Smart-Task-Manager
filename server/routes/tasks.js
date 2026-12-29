const express = require('express');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/tasks', async (req, res) => {
  const { includeDeleted, workspaceId, dueDate, includeSubtasks, parentTaskId } = req.query;

  let query = req.supabase.from('tasks').select('*');
  if (workspaceId) {
    query = query.eq('workspace_id', workspaceId);
  } else {
    query = query.eq('user_id', req.user.id);
  }

  if (parentTaskId) {
    query = query.eq('parent_task_id', parentTaskId);
  }

  if (includeDeleted === 'true') {
    query = query.not('deleted_at', 'is', null);
  } else if (includeDeleted === 'false') {
    query = query.is('deleted_at', null);
    if (includeSubtasks !== 'true' && !parentTaskId) {
      query = query.is('parent_task_id', null);
    }
  } else {
    query = query.is('deleted_at', null).is('parent_task_id', null);
  }

  if (dueDate) {
    query = query.eq('due_date', dueDate);
  }

  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) {
    return res.status(400).json({ error: error.message });
  }
  return res.json(data || []);
});

router.post('/tasks/complete', async (req, res) => {
  const { taskId } = req.body;
  if (!taskId) {
    return res.status(400).json({ error: 'taskId is required' });
  }

  const { error: rpcError } = await req.supabase.rpc('complete_task', { task_id: taskId });
  if (rpcError) {
    return res.status(400).json({ error: rpcError.message });
  }

  const { data: task, error: fetchError } = await req.supabase
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .single();

  if (fetchError) {
    return res.status(400).json({ error: fetchError.message });
  }

  await req.supabase.from('activity_logs').insert({
    task_id: taskId,
    user_id: req.user.id,
    action: 'Completed task',
  });

  return res.json(task);
});

router.post('/tasks/update', async (req, res) => {
  const { taskId, updates } = req.body;
  if (!taskId || !updates) {
    return res.status(400).json({ error: 'taskId and updates are required' });
  }

  const { data: task, error } = await req.supabase
    .from('tasks')
    .update(updates)
    .eq('id', taskId)
    .select()
    .single();

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  const changedFields = Object.keys(updates).join(', ');
  await req.supabase.from('activity_logs').insert({
    task_id: taskId,
    user_id: req.user.id,
    action: `Updated ${changedFields}`,
  });

  return res.json(task);
});

module.exports = router;
