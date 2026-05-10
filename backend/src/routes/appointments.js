const express = require('express');
const router = express.Router();

/**
 * @openapi
 * /api/appointments:
 *   get:
 *     tags: [Appointments]
 *     summary: List all appointments
 *     responses:
 *       200:
 *         description: A list of appointments
 *   post:
 *     tags: [Appointments]
 *     summary: Create a new appointment
 *     responses:
 *       201:
 *         description: Appointment created
 * /api/appointments/{id}:
 *   get:
 *     tags: [Appointments]
 *     summary: Get appointment by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Appointment details
 *   put:
 *     tags: [Appointments]
 *     summary: Update appointment by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Appointment updated
 *   delete:
 *     tags: [Appointments]
 *     summary: Delete appointment by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Appointment deleted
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
