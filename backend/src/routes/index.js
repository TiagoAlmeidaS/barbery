const { Router } = require('express');
const clientsRouter = require('./clients');
const appointmentsRouter = require('./appointments');
const servicesRouter = require('./services');
const paymentsRouter = require('./payments');

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
router.use('/clients', clientsRouter);
router.use('/appointments', appointmentsRouter);
router.use('/services', servicesRouter);
router.use('/payments', paymentsRouter);

module.exports = router;
