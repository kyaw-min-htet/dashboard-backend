require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://maungthant:@localhost:5432/crm',
  ssl: false
});

const initDatabase = async () => {
  try {
    // Test connection and wait for database to be ready
    await pool.query('SELECT NOW()');
    console.log('Database connection established');
    
    // Check if tables exist (they should be created by init scripts)
    const result = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('organizations', 'admin_users', 'contacts')
    `);
    
    if (result.rows.length === 3) {
      console.log('All database tables exist and are ready');
    } else {
      console.log('Waiting for database initialization...');
      // Wait a bit for init scripts to complete
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

module.exports = { pool, initDatabase };