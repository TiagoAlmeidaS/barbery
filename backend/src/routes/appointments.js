const { Router } = require('express');
const { Appointment } = require('../models');

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const appointments = await Appointment.findAll();
    res.json(appointments);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    res.json(appointment);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const appointment = await Appointment.create(req.body);
    res.status(201).json(appointment);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const [updated] = await Appointment.update(req.body, { where: { id: req.params.id }, returning: true });
    if (!updated) return res.status(404).json({ error: 'Appointment not found' });
    const appointment = await Appointment.findByPk(req.params.id);
    res.json(appointment);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Appointment.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ error: 'Appointment not found' });
    res.status(204).end();
  } catch (err) { next(err); }
});

module.exports = router;
