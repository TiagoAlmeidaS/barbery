const { Router } = require('express');
const { Service } = require('../models');

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const services = await Service.findAll();
    res.json(services);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json(service);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json(service);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const [updated] = await Service.update(req.body, { where: { id: req.params.id }, returning: true });
    if (!updated) return res.status(404).json({ error: 'Service not found' });
    const service = await Service.findByPk(req.params.id);
    res.json(service);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Service.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ error: 'Service not found' });
    res.status(204).end();
  } catch (err) { next(err); }
});

module.exports = router;
