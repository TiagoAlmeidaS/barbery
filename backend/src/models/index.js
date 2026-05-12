const sequelize = require('../config/database');
const Client = require('./Client');
const Appointment = require('./Appointment');
const Service = require('./Service');
const Payment = require('./Payment');

Client.associate({ Appointment, Payment });
Appointment.associate({ Client, Service, Payment });
Service.associate({ Appointment });
Payment.associate({ Appointment, Client });

module.exports = {
  sequelize,
  Client,
  Appointment,
  Service,
  Payment,
};
