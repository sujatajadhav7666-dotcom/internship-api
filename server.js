import express from 'express';
import { getDb } from './db.js';

const app = express();
const PORT = 3000;

app.use(express.json());

function validateInternship(body) {
  const errors = [];
  const validStatuses = ['open', 'closed', 'applied'];

  if (!body.company || typeof body.company !== 'string' || !body.company.trim()) {
    errors.push('company is required and must be a non-empty string');
  }
  if (!body.role || typeof body.role !== 'string' || !body.role.trim()) {
    errors.push('role is required and must be a non-empty string');
  }
  if (!body.location || typeof body.location !== 'string' || !body.location.trim()) {
    errors.push('location is required and must be a non-empty string');
  }
  if (body.stipend !== undefined && (typeof body.stipend !== 'number' || body.stipend < 0)) {
    errors.push('stipend must be a non-negative number');
  }
  if (body.status !== undefined && !validStatuses.includes(body.status)) {
    errors.push(`status must be one of: ${validStatuses.join(', ')}`);
  }

  return errors;
}

// 1. LIST with Pagination: GET /api/internships?page=1&limit=5
app.get('/api/internships', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 5));
    const offset = (page - 1) * limit;

    const db = await getDb();
    const [{ total }] = await db.all('SELECT COUNT(*) as total FROM internships');
    const items = await db.all('SELECT * FROM internships ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);

    res.status(200).json({
      success: true,
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
});

// 2. DETAIL: GET /api/internships/:id
app.get('/api/internships/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    const item = await db.get('SELECT * FROM internships WHERE id = ?', [req.params.id]);

    if (!item) {
      return res.status(404).json({ success: false, error: 'Internship not found' });
    }

    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
});

// 3. CREATE: POST /api/internships
app.post('/api/internships', async (req, res, next) => {
  try {
    const errors = validateInternship(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, error: 'Validation failed', details: errors });
    }

    const { company, role, location, stipend = 0, status = 'open' } = req.body;
    const db = await getDb();

    const result = await db.run(
      'INSERT INTO internships (company, role, location, stipend, status) VALUES (?, ?, ?, ?, ?)',
      [company.trim(), role.trim(), location.trim(), stipend, status]
    );

    const created = await db.get('SELECT * FROM internships WHERE id = ?', [result.lastID]);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

// 4. UPDATE: PUT /api/internships/:id
app.put('/api/internships/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT * FROM internships WHERE id = ?', [req.params.id]);

    if (!existing) {
      return res.status(404).json({ success: false, error: 'Internship not found' });
    }

    const errors = validateInternship(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, error: 'Validation failed', details: errors });
    }

    const { company, role, location, stipend = 0, status = 'open' } = req.body;
    await db.run(
      'UPDATE internships SET company = ?, role = ?, location = ?, stipend = ?, status = ? WHERE id = ?',
      [company.trim(), role.trim(), location.trim(), stipend, status, req.params.id]
    );

    const updated = await db.get('SELECT * FROM internships WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// 5. DELETE: DELETE /api/internships/:id
app.delete('/api/internships/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    const result = await db.run('DELETE FROM internships WHERE id = ?', [req.params.id]);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Internship not found' });
    }

    res.status(200).json({ success: true, data: { deletedId: Number(req.params.id) } });
  } catch (err) {
    next(err);
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
