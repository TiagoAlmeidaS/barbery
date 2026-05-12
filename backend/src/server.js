require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api', routes);
app.use(errorHandler);

async function start() {
  try {
    await sequelize.sync();
    console.log('Database synced successfully');
  } catch (err) {
    console.error('Database sync failed:', err.message);
  }
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

if (process.env.NODE_ENV !== 'test') {
  start();
}

module.exports = app;
