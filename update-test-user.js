const bcrypt = require('bcryptjs');
const { pool } = require('./src/config/database');

async function updateTestUserPassword() {
  try {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const result = await pool.query(
      'UPDATE admin_users SET password = \$1 WHERE email = \$2 RETURNING id, email',
      [hashedPassword, 'test@example.com']
    );
    console.log('Password updated for user:', result.rows[0]);
  } catch (error) {
    console.error('Error updating password:', error);
  } finally {
    await pool.end();
  }
}

updateTestUserPassword();