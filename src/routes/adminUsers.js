const express = require('express');
const router = express.Router();
const AdminUser = require('../models/AdminUser');
const { authenticateToken, requireOwner } = require('../middleware/auth');

router.post('/register', async (req, res) => {
    try {
        const { firstName, lastName, email, password, owner } = req.body;
        
        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (typeof firstName !== 'string' || firstName.trim() === '') {
            return res.status(400).json({ error: 'First name must be a non-empty string' });
        }
        
        if (typeof lastName !== 'string' || lastName.trim() === '') {
            return res.status(400).json({ error: 'Last name must be a non-empty string' });
        }
        
        if (typeof email !== 'string' || email.trim() === '') {
            return res.status(400).json({ error: 'Email must be a non-empty string' });
        }
        
        if (typeof password !== 'string' || password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        const user = await AdminUser.create({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            password,
            owner: owner || false
        });
        
        res.status(201).json({
            message: 'User registered successfully',
            user
        });
    } catch (error) {
        if (error.message === 'Email already exists') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to create user' });
    }
});

router.post('/login', async (req, res) => {
    console.log("hiiii")
    try {
        console.log(req.body);
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        if (typeof email !== 'string' || email.trim() === '') {
            return res.status(400).json({ error: 'Email must be a non-empty string' });
        }
        
        if (typeof password !== 'string') {
            return res.status(400).json({ error: 'Password is required' });
        }

        const user = await AdminUser.findByEmail(email.trim());
        console.log('Found user:', user ? 'YES' : 'NO');
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isValidPassword = await AdminUser.comparePassword(password, user.password);
        console.log('Password valid:', isValidPassword ? 'YES' : 'NO');
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const { password: _, ...userWithoutPassword } = user;
        const token = AdminUser.generateToken(userWithoutPassword);
        
        res.json({
            user: userWithoutPassword,
            token
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Login failed' });
    }
});

router.post('/change-password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current password and new password are required' });
        }

        if (typeof currentPassword !== 'string') {
            return res.status(400).json({ error: 'Current password is required' });
        }
        
        if (typeof newPassword !== 'string' || newPassword.length < 6) {
            return res.status(400).json({ error: 'New password must be at least 6 characters' });
        }

        const user = await AdminUser.changePassword(req.user.id, currentPassword, newPassword);
        
        res.json({ message: 'Password changed successfully', user });
    } catch (error) {
        if (error.message === 'User not found' || error.message === 'Current password is incorrect') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to change password' });
    }
});

router.get('/', authenticateToken, async (req, res) => {
    try {
        const users = await AdminUser.findAll();
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

router.get('/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.id !== req.params.id && !req.user.owner) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const user = await AdminUser.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

router.put('/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.id !== req.params.id && !req.user.owner) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const { firstName, lastName, email, owner } = req.body;
        
        const updateData = {};
        if (firstName !== undefined) {
            if (typeof firstName !== 'string' || firstName.trim() === '') {
                return res.status(400).json({ error: 'First name must be a non-empty string' });
            }
            updateData.firstName = firstName.trim();
        }
        if (lastName !== undefined) {
            if (typeof lastName !== 'string' || lastName.trim() === '') {
                return res.status(400).json({ error: 'Last name must be a non-empty string' });
            }
            updateData.lastName = lastName.trim();
        }
        if (email !== undefined) {
            if (typeof email !== 'string' || email.trim() === '') {
                return res.status(400).json({ error: 'Email must be a non-empty string' });
            }
            updateData.email = email.trim();
        }
        if (owner !== undefined) updateData.owner = Boolean(owner);
        
        const user = await AdminUser.update(req.params.id, updateData);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update user' });
    }
});

router.delete('/:id', authenticateToken, requireOwner, async (req, res) => {
    try {
        const deleted = await AdminUser.delete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

module.exports = router;