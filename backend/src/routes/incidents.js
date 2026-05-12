import { Router } from 'express';
import { query } from '../db.js';
import { validateRequestBody } from '../middleware.js';

const router = Router();

const validSeverities = ['low', 'medium', 'high', 'critical'];
const validStatuses = ['open', 'investigating', 'contained', 'resolved'];

router.get('/', async (req, res) => {
  try {
    const result = await query(req.app.get('dbPool'),
      'SELECT * FROM incidents ORDER BY created_at DESC',
      []
    );
    res.json({ incidents: result.rows });
  } catch (err) {
    console.error('[Incidents] Get incidents error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.post('/', validateRequestBody(['title', 'severity']), async (req, res) => {
  const { title, description, severity, status, assigned_to } = req.body;

  if (!validSeverities.includes(severity)) {
    return res.status(400).json({ error: 'Invalid severity. Must be: low, medium, high, critical.' });
  }

  const incidentStatus = status || 'open';
  if (!validStatuses.includes(incidentStatus)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  try {
    const result = await query(req.app.get('dbPool'),
      `INSERT INTO incidents (title, description, severity, status, assigned_to)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, description || null, severity, incidentStatus, assigned_to || null]
    );

    const io = req.app.get('io');
    if (io) {
      io.emit('incident', result.rows[0]);
    }

    res.status(201).json({ incident: result.rows[0] });
  } catch (err) {
    console.error('[Incidents] Create incident error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { status, assigned_to } = req.body;

  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  try {
    let result;
    if (status && !assigned_to) {
      result = await query(req.app.get('dbPool'),
        'UPDATE incidents SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [status, id]
      );
    } else if (!status && assigned_to) {
      result = await query(req.app.get('dbPool'),
        'UPDATE incidents SET assigned_to = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [assigned_to, id]
      );
    } else {
      result = await query(req.app.get('dbPool'),
        'UPDATE incidents SET status = $1, assigned_to = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
        [status, assigned_to, id]
      );
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Incident not found.' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('incident_updated', result.rows[0]);
    }

    res.json({ incident: result.rows[0] });
  } catch (err) {
    console.error('[Incidents] Update incident error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
