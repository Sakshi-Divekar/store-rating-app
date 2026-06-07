const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { pool } = require('../db');
const { authenticate } = require('../middleware/auth');
const {
  validate, nameRule, emailRule, addressRule, passwordRule, newPasswordRule
} = require('../middleware/validate');

const JWT_SECRET = process.env.JWT_SECRET || 'store-rating-secret-key';

// ─── POST /api/auth/register ───────────────────────────────────────────────
router.post('/register',
  [nameRule, emailRule, addressRule, passwordRule, validate],
  async (req, res) => {
    const { name, email, address, password } = req.body;
    try {
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length) {
        return res.status(409).json({ message: 'Email already in use' });
      }
      const hashed = await bcrypt.hash(password, 10);
      await pool.query(
        'INSERT INTO users (name, email, password, address, role) VALUES ($1,$2,$3,$4,$5)',
        [name, email, hashed, address, 'user']
      );
      res.status(201).json({ message: 'Registration successful' });
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  }
);

// ─── POST /api/auth/login ──────────────────────────────────────────────────
router.post('/login',
  [emailRule, validate],
  async (req, res) => {
    const { email, password } = req.body;
    try {
      const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });

      const user = rows[0];
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

      const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role, address: user.address },
      });
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  }
);

// ─── PUT /api/auth/password ────────────────────────────────────────────────
router.put('/password',
  authenticate,
  [newPasswordRule, validate],
  async (req, res) => {
    const { newPassword } = req.body;
    try {
      const hashed = await bcrypt.hash(newPassword, 10);
      await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, req.user.id]);
      res.json({ message: 'Password updated successfully' });
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  }
);

module.exports = router;
