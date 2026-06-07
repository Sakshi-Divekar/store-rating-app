const router = require('express').Router();
const { pool } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');

// All routes: JWT + admin only
router.use(authenticate, authorize('admin'));

// ─── GET /api/users ────────────────────────────────────────────────────────
// Query params: name, email, address, role, sortBy, sortOrder
router.get('/', async (req, res) => {
  const { name, email, address, role, sortBy, sortOrder } = req.query;

  const ALLOWED_SORT = ['name', 'email', 'address', 'role', 'created_at'];
  const col   = ALLOWED_SORT.includes(sortBy) ? sortBy : 'name';
  const order = sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  const conditions = [];
  const values     = [];

  if (name)    { values.push(`%${name}%`);    conditions.push(`name    ILIKE $${values.length}`); }
  if (email)   { values.push(`%${email}%`);   conditions.push(`email   ILIKE $${values.length}`); }
  if (address) { values.push(`%${address}%`); conditions.push(`address ILIKE $${values.length}`); }
  if (role)    { values.push(role);            conditions.push(`role = $${values.length}`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, address, role, created_at
         FROM users ${where}
        ORDER BY ${col} ${order}`,
      values
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── GET /api/users/:id ────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, address, role, created_at FROM users WHERE id = $1`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'User not found' });

    const user = rows[0];

    // If store owner, fetch their average store rating
    if (user.role === 'store_owner') {
      const ratingRes = await pool.query(
        `SELECT ROUND(AVG(r.value)::numeric, 2) AS avg_rating, COUNT(r.id) AS total_ratings
           FROM stores s
           LEFT JOIN ratings r ON r.store_id = s.id
          WHERE s.owner_id = $1`,
        [user.id]
      );
      user.store_rating = ratingRes.rows[0];
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
