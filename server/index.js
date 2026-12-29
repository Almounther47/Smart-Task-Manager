const express = require('express');
const cors = require('cors');
const tasksRoutes = require('./routes/tasks');
const analyticsRoutes = require('./routes/analytics');
const focusRoutes = require('./routes/focus');
const leaderboardRoutes = require('./routes/leaderboard');

const app = express();
const PORT = 3001;

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
  }),
);
app.use(express.json());

app.use('/api', tasksRoutes);
app.use('/api', analyticsRoutes);
app.use('/api', focusRoutes);
app.use('/api', leaderboardRoutes);

app.listen(PORT, () => {
  console.log(`StudyQuest Express API listening on http://localhost:${PORT}`);
});
