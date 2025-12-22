const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const Organization = require('../models/Organization');

router.get('/', async (req, res) => {
    try {
        const populate = req.query.populate === 'true';
        const contacts = await Contact.findAll(populate);
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch contacts' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const populate = req.query.populate === 'true';
        const contact = await Contact.findById(req.params.id, populate);
        if (!contact) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        res.json(contact);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch contact' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { firstName, lastName, organizationId, email, phone, address, city, state, country, postalCode } = req.body;
        
        if (!firstName || !lastName || !email) {
            return res.status(400).json({ error: 'First name, last name, and email are required' });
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
        
        if (organizationId && !await Organization.findById(organizationId)) {
            return res.status(400).json({ error: 'Invalid organization ID' });
        }
        
        const contact = await Contact.create({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            organizationId,
            email: email.trim(),
            phone: phone ? phone.trim() : undefined,
            address: address ? address.trim() : undefined,
            city: city ? city.trim() : undefined,
            state: state ? state.trim() : undefined,
            country: country ? country.trim() : undefined,
            postalCode: postalCode ? postalCode.trim() : undefined
        });
        
        res.status(201).json(contact);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create contact' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { firstName, lastName, organizationId, email, phone, address, city, state, country, postalCode } = req.body;
        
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
        if (organizationId !== undefined) {
            if (organizationId && !await Organization.findById(organizationId)) {
                return res.status(400).json({ error: 'Invalid organization ID' });
            }
            updateData.organizationId = organizationId;
        }
        if (phone !== undefined) updateData.phone = phone ? phone.trim() : undefined;
        if (address !== undefined) updateData.address = address ? address.trim() : undefined;
        if (city !== undefined) updateData.city = city ? city.trim() : undefined;
        if (state !== undefined) updateData.state = state ? state.trim() : undefined;
        if (country !== undefined) updateData.country = country ? country.trim() : undefined;
        if (postalCode !== undefined) updateData.postalCode = postalCode ? postalCode.trim() : undefined;
        
        const contact = await Contact.update(req.params.id, updateData);
        if (!contact) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        res.json(contact);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update contact' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Contact.delete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete contact' });
    }
});

module.exports = router;