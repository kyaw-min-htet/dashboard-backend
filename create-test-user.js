const AdminUser = require('./src/models/AdminUser');
const { pool } = require('./src/config/database');

async function createTestUser() {
  try {
    console.log('Creating test user...');
    
    const userData = {
      firstName: 'Test',
      lastName: 'User',
      email: 'mt@gmail.com',
      password: '122344',
      owner: true
    };
    
    try {
      const user = await AdminUser.create(userData);
      console.log('Test user created successfully:', user);
    } catch (error) {
      if (error.message === 'Email already exists') {
        console.log('Test user already exists');
      } else {
        console.error('Error creating user:', error);
      }
    }
    
    await pool.end();
  } catch (error) {
    console.error('Setup error:', error);
  }
}

createTestUser();