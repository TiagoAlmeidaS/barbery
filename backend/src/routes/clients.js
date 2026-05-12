const { Router } = require('express');
const { Client } = require('../models');

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const clients = await Client.findAll();
    res.json(clients);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json(client);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const client = await Client.create(req.body);
    res.status(201).json(client);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const [updated] = await Client.update(req.body, { where: { id: req.params.id }, returning: true });
    if (!updated) return res.status(404).json({ error: 'Client not found' });
    const client = await Client.findByPk(req.params.id);
    res.json(client);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Client.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ error: 'Client not found' });
    res.status(204).end();
  } catch (err) { next(err); }
});

module.exports = router;
