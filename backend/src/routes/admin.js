const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const { validate, nameRule, emailRule, addressRule, passwordRule } = require('../middleware/validate');
const { body } = require('express-validator');

// All admin routes: JWT + admin role
router.use(authenticate, authorize('admin'));

// ─── GET /api/admin/dashboard ──────────────────────────────────────────────
router.get('/dashboard', async (req, res) => {
  try {
    const [users, stores, ratings] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS count FROM users'),
      pool.query('SELECT COUNT(*)::int AS count FROM stores'),
      pool.query('SELECT COUNT(*)::int AS count FROM ratings'),
    ]);
    res.json({
      total_users:   users.rows[0].count,
      total_stores:  stores.rows[0].count,
      total_ratings: ratings.rows[0].count,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── POST /api/admin/users ─────────────────────────────────────────────────
// Admin can create user / admin / store_owner accounts
router.post('/users',
  [
    nameRule,
    emailRule,
    addressRule,
    passwordRule,
    body('role')
      .optional()
      .isIn(['admin', 'user', 'store_owner'])
      .withMessage('Role must be admin, user, or store_owner'),
    validate,
  ],
  async (req, res) => {
    const { name, email, address, password, role = 'user' } = req.body;
    try {
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length) {
        return res.status(409).json({ message: 'Email already in use' });
      }
      const hashed = await bcrypt.hash(password, 10);
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, password, address, role)
              VALUES ($1, $2, $3, $4, $5)
           RETURNING id, name, email, address, role, created_at`,
        [name, email, hashed, address, role]
      );
      res.status(201).json(rows[0]);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  }
);

// ─── POST /api/admin/stores ────────────────────────────────────────────────
router.post('/stores',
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
        `INSERT INTO stores (name, email, address, owner_id)
              VALUES ($1, $2, $3, $4)
           RETURNING *`,
        [name, email, address, owner_id || null]
      );
      res.status(201).json(rows[0]);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  }
);

module.exports = router;
