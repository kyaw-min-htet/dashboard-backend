const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || '3y{ccPfh163K%d9khdeaMuQ&_@T^=DfhMq@cfxtu+Y^wLL1.W3';

const removePassword = (user) => {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
};

const AdminUser = {
    hashPassword: async (password) => {
        const saltRounds = 10;
        return await bcrypt.hash(password, saltRounds);
    },

    comparePassword: async (password, hashedPassword) => {
        return await bcrypt.compare(password, hashedPassword);
    },

    generateToken: (user) => {
        return jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                owner: user.owner 
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
    },

    verifyToken: (token) => {
        try {
            return jwt.verify(token, JWT_SECRET);
        } catch (error) {
            return null;
        }
    },

    findAll: async () => {
        const result = await pool.query('SELECT id, first_name, last_name, email, owner, created_at, updated_at FROM admin_users ORDER BY id');
        return result.rows;
    },

    findById: async (id) => {
        const result = await pool.query(
            'SELECT id, first_name, last_name, email, owner, created_at, updated_at FROM admin_users WHERE id = $1', 
            [id]
        );
        return result.rows[0] || null;
    },

    findByEmail: async (email) => {
        const result = await pool.query('SELECT * FROM admin_users WHERE email = $1', [email]);
        return result.rows[0] || null;
    },

    create: async (data) => {
        const existingUser = await AdminUser.findByEmail(data.email);
        if (existingUser) {
            throw new Error('Email already exists');
        }

        const hashedPassword = await AdminUser.hashPassword(data.password);
        const { firstName, lastName, email, owner } = data;
        
        const result = await pool.query(
            `INSERT INTO admin_users (first_name, last_name, email, password, owner) 
             VALUES ($1, $2, $3, $4, $5) RETURNING id, first_name, last_name, email, owner, created_at, updated_at`,
            [firstName, lastName, email, hashedPassword, owner || false]
        );
        
        return result.rows[0];
    },

    update: async (id, data) => {
        const { firstName, lastName, email, owner } = data;
        let updateQuery, updateValues;
        
        if (data.password) {
            const hashedPassword = await AdminUser.hashPassword(data.password);
            updateQuery = `UPDATE admin_users 
                          SET first_name = $1, last_name = $2, email = $3, password = $4, owner = $5, updated_at = CURRENT_TIMESTAMP
                          WHERE id = $6 RETURNING id, first_name, last_name, email, owner, created_at, updated_at`;
            updateValues = [firstName, lastName, email, hashedPassword, owner, id];
        } else {
            updateQuery = `UPDATE admin_users 
                          SET first_name = $1, last_name = $2, email = $3, owner = $4, updated_at = CURRENT_TIMESTAMP
                          WHERE id = $5 RETURNING id, first_name, last_name, email, owner, created_at, updated_at`;
            updateValues = [firstName, lastName, email, owner, id];
        }
        
        const result = await pool.query(updateQuery, updateValues);
        return result.rows[0] || null;
    },

    changePassword: async (id, currentPassword, newPassword) => {
        const userResult = await pool.query('SELECT * FROM admin_users WHERE id = $1', [id]);
        const user = userResult.rows[0];
        
        if (!user) {
            throw new Error('User not found');
        }

        const isCurrentPasswordValid = await AdminUser.comparePassword(currentPassword, user.password);
        if (!isCurrentPasswordValid) {
            throw new Error('Current password is incorrect');
        }

        const hashedNewPassword = await AdminUser.hashPassword(newPassword);
        const result = await pool.query(
            'UPDATE admin_users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, first_name, last_name, email, owner, created_at, updated_at',
            [hashedNewPassword, id]
        );
        
        return result.rows[0];
    },

    delete: async (id) => {
        const result = await pool.query('DELETE FROM admin_users WHERE id = $1', [id]);
        return result.rowCount > 0;
    }
};

module.exports = AdminUser;