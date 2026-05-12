import { Router } from 'express';
import { query, query as dbQuery } from '../db.js';
import { validateRequestBody } from '../middleware.js';

const router = Router();

const validSeverities = ['low', 'medium', 'high', 'critical'];
const validStatuses = ['new', 'acknowledged', 'resolved', 'false_positive'];

router.get('/', async (req, res) => {
  try {
    const result = await query(req.app.get('dbPool'),
      'SELECT * FROM alerts ORDER BY created_at DESC',
      []
    );
    res.json({ alerts: result.rows });
  } catch (err) {
    console.error('[Alerts] Get alerts error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.post('/', validateRequestBody(['title', 'severity']), async (req, res) => {
  const { title, description, severity, category, source_ip, destination_ip, status } = req.body;

  if (!validSeverities.includes(severity)) {
    return res.status(400).json({ error: 'Invalid severity. Must be: low, medium, high, critical.' });
  }

  const alertStatus = status || 'new';
  if (!validStatuses.includes(alertStatus)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  try {
    const result = await query(req.app.get('dbPool'),
      `INSERT INTO alerts (title, description, severity, category, source_ip, destination_ip, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, description || null, severity, category || null, source_ip || null, destination_ip || null, alertStatus]
    );

    const io = req.app.get('io');
    if (io) {
      io.emit('alert', result.rows[0]);
    }

    res.status(201).json({ alert: result.rows[0] });
  } catch (err) {
    console.error('[Alerts] Create alert error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  try {
    const result = await query(req.app.get('dbPool'),
      'UPDATE alerts SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Alert not found.' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('alert_updated', result.rows[0]);
    }

    res.json({ alert: result.rows[0] });
  } catch (err) {
    console.error('[Alerts] Update alert error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
