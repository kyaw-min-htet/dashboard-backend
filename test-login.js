const AdminUser = require('./src/models/AdminUser');
const { pool } = require('./src/config/database');

async function testLogin() {
  try {
    console.log('Testing login...');
    
    const user = await AdminUser.findByEmail('test@example.com');
    console.log('User found:', user ? 'YES' : 'NO');
    
    if (user) {
      console.log('User data:', { id: user.id, email: user.email });
      console.log('Password hash starts with:', user.password.substring(0, 10));
      
      const isValid = await AdminUser.comparePassword('password123', user.password);
      console.log('Password validation:', isValid ? 'SUCCESS' : 'FAILED');
    }
    
    await pool.end();
  } catch (error) {
    console.error('Test error:', error);
  }
}

testLogin();