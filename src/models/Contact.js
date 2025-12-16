const { pool } = require('../config/database');
const Organization = require('./Organization');

const Contact = {
    findAll: async (populateOrg = false) => {
        const result = await pool.query('SELECT * FROM contacts ORDER BY id');
        let contacts = result.rows;
        
        if (populateOrg) {
            contacts = await Promise.all(contacts.map(async (contact) => {
                if (contact.organization_id) {
                    contact.organization = await Organization.findById(contact.organization_id);
                }
                return contact;
            }));
        }
        
        return contacts;
    },

    findById: async (id, populateOrg = false) => {
        const result = await pool.query('SELECT * FROM contacts WHERE id = $1', [id]);
        let contact = result.rows[0] || null;
        
        if (populateOrg && contact && contact.organization_id) {
            contact.organization = await Organization.findById(contact.organization_id);
        }
        
        return contact;
    },

    create: async (data) => {
        const { firstName, lastName, organizationId, email, phone, address, city, state, country, postalCode } = data;
        const result = await pool.query(
            `INSERT INTO contacts (first_name, last_name, organization_id, email, phone, address, city, state, country, postal_code) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
            [firstName, lastName, organizationId, email, phone, address, city, state, country, postalCode]
        );
        return result.rows[0];
    },

    update: async (id, data) => {
        const { firstName, lastName, organizationId, email, phone, address, city, state, country, postalCode } = data;
        const result = await pool.query(
            `UPDATE contacts 
             SET first_name = $1, last_name = $2, organization_id = $3, email = $4, phone = $5, address = $6, city = $7, state = $8, country = $9, postal_code = $10, updated_at = CURRENT_TIMESTAMP
             WHERE id = $11 RETURNING *`,
            [firstName, lastName, organizationId, email, phone, address, city, state, country, postalCode, id]
        );
        return result.rows[0] || null;
    },

    delete: async (id) => {
        const result = await pool.query('DELETE FROM contacts WHERE id = $1', [id]);
        return result.rowCount > 0;
    }
};

module.exports = Contact;