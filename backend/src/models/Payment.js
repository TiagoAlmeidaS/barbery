const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Payment extends Model {}

Payment.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  method: { type: DataTypes.ENUM('cash', 'credit_card', 'debit_card', 'pix'), allowNull: false },
  status: { type: DataTypes.ENUM('pending', 'paid', 'refunded'), defaultValue: 'pending' },
  appointmentId: { type: DataTypes.INTEGER, allowNull: false },
  clientId: { type: DataTypes.INTEGER, allowNull: false },
}, { sequelize, modelName: 'Payment', tableName: 'payments', timestamps: true });

Payment.associate = (models) => {
  Payment.belongsTo(models.Appointment, { foreignKey: 'appointmentId', as: 'appointment' });
  Payment.belongsTo(models.Client, { foreignKey: 'clientId', as: 'client' });
};

module.exports = Payment;
