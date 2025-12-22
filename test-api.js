// Test API integration
const axios = require('axios');

const testLogin = async () => {
  try {
    console.log('Testing login...');
    
    const response = await axios.post('http://localhost:5000/api/admin-users/login', {
      email: 'mt@gmail.com',
      password: '122344'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Login successful:', response.data);
    
    // Test authenticated request
    const token = response.data.token;
    const profileResponse = await axios.get('http://localhost:5000/api/admin-users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Authenticated request successful:', profileResponse.data);
    
  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
};

testLogin();