const express = require('express');
const router = express.Router();

/**
 * @openapi
 * /api/clients:
 *   get:
 *     tags: [Clients]
 *     summary: List all clients
 *     responses:
 *       200:
 *         description: A list of clients
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *   post:
 *     tags: [Clients]
 *     summary: Create a new client
 *     responses:
 *       201:
 *         description: Client created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 */
router.get('/', (req, res) => {
  res.json({ data: [] });
});

router.post('/', (req, res) => {
  res.status(201).json({ data: req.body });
});

/**
 * @openapi
 * /api/clients/{id}:
 *   get:
 *     tags: [Clients]
 *     summary: Get client by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Client details
 *   put:
 *     tags: [Clients]
 *     summary: Update client by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Client updated
 *   delete:
 *     tags: [Clients]
 *     summary: Delete client by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Client deleted
 */
router.get('/:id', (req, res) => {
  res.json({ data: { id: req.params.id } });
});

router.put('/:id', (req, res) => {
  res.json({ data: { id: req.params.id, ...req.body } });
});

router.delete('/:id', (req, res) => {
  res.json({ data: { id: req.params.id } });
});

module.exports = router;
