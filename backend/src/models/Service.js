const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Service extends Model {}

Service.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  durationMinutes: { type: DataTypes.INTEGER, allowNull: false },
}, { sequelize, modelName: 'Service', tableName: 'services', timestamps: true });

Service.associate = (models) => {
  Service.hasMany(models.Appointment, { foreignKey: 'serviceId', as: 'appointments' });
};

module.exports = Service;
