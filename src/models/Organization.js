const { pool } = require('../config/database');

const Organization = {
    findAll: async () => {
        const result = await pool.query('SELECT * FROM organizations ORDER BY id');
        return result.rows;
    },

    findById: async (id) => {
        const result = await pool.query('SELECT * FROM organizations WHERE id = $1', [id]);
        return result.rows[0] || null;
    },

    create: async (data) => {
        const { name, email, phone, address, city, state, country, postalCode } = data;
        const result = await pool.query(
            `INSERT INTO organizations (name, email, phone, address, city, state, country, postal_code) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [name, email, phone, address, city, state, country, postalCode]
        );
        return result.rows[0];
    },

    update: async (id, data) => {
        const { name, email, phone, address, city, state, country, postalCode } = data;
        const result = await pool.query(
            `UPDATE organizations 
             SET name = $1, email = $2, phone = $3, address = $4, city = $5, state = $6, country = $7, postal_code = $8, updated_at = CURRENT_TIMESTAMP
             WHERE id = $9 RETURNING *`,
            [name, email, phone, address, city, state, country, postalCode, id]
        );
        return result.rows[0] || null;
    },

    delete: async (id) => {
        const result = await pool.query('DELETE FROM organizations WHERE id = $1', [id]);
        return result.rowCount > 0;
    }
};

module.exports = Organization;