-- Run this AFTER the backend has started (it auto-creates tables on first boot)
-- Password is: Admin@123

INSERT INTO users (name, email, password, address, role)
VALUES (
  'System Administrator Account',
  'admin@ratestore.com',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lihO',
  '123 Admin Street, System City',
  'admin'
)
ON CONFLICT (email) DO NOTHING;
