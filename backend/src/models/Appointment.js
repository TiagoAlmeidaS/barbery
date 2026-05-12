const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Appointment extends Model {}

Appointment.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  dateTime: { type: DataTypes.DATE, allowNull: false },
  status: { type: DataTypes.ENUM('scheduled', 'confirmed', 'completed', 'cancelled'), defaultValue: 'scheduled' },
  clientId: { type: DataTypes.INTEGER, allowNull: false },
  serviceId: { type: DataTypes.INTEGER, allowNull: false },
}, { sequelize, modelName: 'Appointment', tableName: 'appointments', timestamps: true });

Appointment.associate = (models) => {
  Appointment.belongsTo(models.Client, { foreignKey: 'clientId', as: 'client' });
  Appointment.belongsTo(models.Service, { foreignKey: 'serviceId', as: 'service' });
  Appointment.hasOne(models.Payment, { foreignKey: 'appointmentId', as: 'payment' });
};

module.exports = Appointment;
