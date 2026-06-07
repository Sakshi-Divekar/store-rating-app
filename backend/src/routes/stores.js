const router = require('express').Router();
const { pool } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const { validate, nameRule, emailRule, addressRule } = require('../middleware/validate');
const { body } = require('express-validator');

// All routes need JWT
router.use(authenticate);

// ─── GET /api/stores ───────────────────────────────────────────────────────
// Query params: name, address, email, sortBy, sortOrder
router.get('/', async (req, res) => {
  const { name, address, email, sortBy, sortOrder } = req.query;

  const ALLOWED_SORT = ['name', 'email', 'address', 'created_at', 'avg_rating'];
  const col   = ALLOWED_SORT.includes(sortBy) ? sortBy : 'name';
  const order = sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  const conditions = [];
  const values = [];

  if (name)    { values.push(`%${name}%`);    conditions.push(`s.name    ILIKE $${values.length}`); }
  if (address) { values.push(`%${address}%`); conditions.push(`s.address ILIKE $${values.length}`); }
  if (email)   { values.push(`%${email}%`);   conditions.push(`s.email   ILIKE $${values.length}`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  // Sort on aggregated avg_rating needs special handling
  const orderClause = col === 'avg_rating'
    ? `avg_rating ${order} NULLS LAST`
    : `s.${col} ${order}`;

  try {
    const { rows: stores } = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.owner_id, s.created_at,
              ROUND(AVG(r.value)::numeric, 2) AS avg_rating,
              COUNT(r.id)::int                AS rating_count
         FROM stores s
         LEFT JOIN ratings r ON r.store_id = s.id
        ${where}
        GROUP BY s.id
        ORDER BY ${orderClause}`,
      values
    );

    // For normal users: also attach their own rating per store
    if (req.user.role === 'user') {
      const { rows: myRatings } = await pool.query(
        'SELECT store_id, id, value FROM ratings WHERE user_id = $1',
        [req.user.id]
      );
      const ratingMap = {};
      myRatings.forEach(r => { ratingMap[r.store_id] = r; });
      stores.forEach(s => { s.user_rating = ratingMap[s.id] || null; });
    }

    res.json(stores);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── GET /api/stores/my-store ──────────────────────────────────────────────
router.get('/my-store', authorize('store_owner'), async (req, res) => {
  try {
    const { rows: storeRows } = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              ROUND(AVG(r.value)::numeric, 2) AS avg_rating,
              COUNT(r.id)::int                AS rating_count
         FROM stores s
         LEFT JOIN ratings r ON r.store_id = s.id
        WHERE s.owner_id = $1
        GROUP BY s.id`,
      [req.user.id]
    );

    if (!storeRows.length) {
      return res.status(404).json({ message: 'No store assigned to your account' });
    }

    const store = storeRows[0];

    // Get list of users who rated this store
    const { rows: raters } = await pool.query(
      `SELECT r.id, r.value, r.updated_at,
              u.id AS user_id, u.name AS user_name, u.email AS user_email
         FROM ratings r
         JOIN users u ON u.id = r.user_id
        WHERE r.store_id = $1
        ORDER BY r.updated_at DESC`,
      [store.id]
    );

    store.ratings = raters;
    res.json(store);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── GET /api/stores/:id ───────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              ROUND(AVG(r.value)::numeric, 2) AS avg_rating,
              COUNT(r.id)::int                AS rating_count
         FROM stores s
         LEFT JOIN ratings r ON r.store_id = s.id
        WHERE s.id = $1
        GROUP BY s.id`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Store not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── POST /api/stores ──────────────────────────────────────────────────────
router.post('/',
  authorize('admin'),
  [
    nameRule,
    emailRule,
    addressRule,
    body('owner_id').optional().isInt().withMessage('owner_id must be an integer'),
    validate,
  ],
  async (req, res) => {
    const { name, email, address, owner_id } = req.body;
    try {
      const existing = await pool.query('SELECT id FROM stores WHERE email = $1', [email]);
      if (existing.rows.length) {
        return res.status(409).json({ message: 'Store email already in use' });
      }
      const { rows } = await pool.query(
        'INSERT INTO stores (name, email, address, owner_id) VALUES ($1,$2,$3,$4) RETURNING *',
        [name, email, address, owner_id || null]
      );
      res.status(201).json(rows[0]);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  }
);

module.exports = router;
