const express = require('express');
const router = express.Router();

/**
 * @openapi
 * /api/services:
 *   get:
 *     tags: [Services]
 *     summary: List all services
 *     responses:
 *       200:
 *         description: A list of services
 *   post:
 *     tags: [Services]
 *     summary: Create a new service
 *     responses:
 *       201:
 *         description: Service created
 * /api/services/{id}:
 *   get:
 *     tags: [Services]
 *     summary: Get service by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Service details
 *   put:
 *     tags: [Services]
 *     summary: Update service by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Service updated
 *   delete:
 *     tags: [Services]
 *     summary: Delete service by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Service deleted
 */
router.get('/', (req, res) => {
  res.json({ data: [] });
});

router.post('/', (req, res) => {
  res.status(201).json({ data: req.body });
});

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
