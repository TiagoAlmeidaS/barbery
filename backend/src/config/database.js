const { Sequelize } = require('sequelize');
require('dotenv').config();

const env = process.env.NODE_ENV || 'development';

const config = {
  development: {
    dialect: process.env.DB_DIALECT || 'sqlite',
    storage: process.env.DB_STORAGE || './data/barbery.sqlite',
    logging: false,
  },
  test: {
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
  },
  production: {
    dialect: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME || 'barbery',
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    logging: false,
    dialectOptions: {
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    },
  },
};

const currentConfig = config[env];

let sequelize;
if (currentConfig.dialect === 'sqlite') {
  const fs = require('fs');
  const dir = require('path').dirname(currentConfig.storage);
  if (currentConfig.storage !== ':memory:' && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  sequelize = new Sequelize({ dialect: 'sqlite', storage: currentConfig.storage, logging: currentConfig.logging });
} else {
  sequelize = new Sequelize(
    currentConfig.database,
    currentConfig.username,
    currentConfig.password,
    { host: currentConfig.host, port: currentConfig.port, dialect: 'postgres', logging: currentConfig.logging, dialectOptions: currentConfig.dialectOptions }
  );
}

module.exports = sequelize;
