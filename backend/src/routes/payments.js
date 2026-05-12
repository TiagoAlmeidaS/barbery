const { Router } = require('express');
const { Payment } = require('../models');

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const payments = await Payment.findAll();
    res.json(payments);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json(payment);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const payment = await Payment.create(req.body);
    res.status(201).json(payment);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const [updated] = await Payment.update(req.body, { where: { id: req.params.id }, returning: true });
    if (!updated) return res.status(404).json({ error: 'Payment not found' });
    const payment = await Payment.findByPk(req.params.id);
    res.json(payment);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Payment.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ error: 'Payment not found' });
    res.status(204).end();
  } catch (err) { next(err); }
});

module.exports = router;
