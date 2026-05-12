const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Client extends Model {}

Client.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  phone: { type: DataTypes.STRING, allowNull: false },
}, { sequelize, modelName: 'Client', tableName: 'clients', timestamps: true });

Client.associate = (models) => {
  Client.hasMany(models.Appointment, { foreignKey: 'clientId', as: 'appointments' });
  Client.hasMany(models.Payment, { foreignKey: 'clientId', as: 'payments' });
};

module.exports = Client;
