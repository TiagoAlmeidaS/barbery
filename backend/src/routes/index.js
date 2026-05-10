const express = require('express');
const router = express.Router();

const healthRoutes = require('./health');
const clientsRoutes = require('./clients');
const appointmentsRoutes = require('./appointments');
const servicesRoutes = require('./services');
const paymentsRoutes = require('./payments');

router.use('/health', healthRoutes);
router.use('/clients', clientsRoutes);
router.use('/appointments', appointmentsRoutes);
router.use('/services', servicesRoutes);
router.use('/payments', paymentsRoutes);

module.exports = router;
