const router = require('express').Router();
const { pool } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

router.use(authenticate);

// ─── POST /api/ratings ─────────────────────────────────────────────────────
// Normal users only — submit or update their rating for a store
router.post('/',
  authorize('user'),
  [
    body('store_id').isInt().withMessage('store_id must be an integer'),
    body('value').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { store_id, value } = req.body;
    const user_id = req.user.id;

    try {
      // Check store exists
      const storeCheck = await pool.query('SELECT id FROM stores WHERE id = $1', [store_id]);
      if (!storeCheck.rows.length) {
        return res.status(404).json({ message: 'Store not found' });
      }

      // Upsert: insert or update if already rated
      const { rows } = await pool.query(
        `INSERT INTO ratings (user_id, store_id, value)
              VALUES ($1, $2, $3)
         ON CONFLICT (user_id, store_id)
         DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
           RETURNING *`,
        [user_id, store_id, value]
      );

      res.status(200).json(rows[0]);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  }
);

module.exports = router;
