const express = require('express');
const router = express.Router();
const Organization = require('../models/Organization');

router.get('/', (req, res) => {
    try {
        const organizations = Organization.findAll();
        res.json(organizations);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch organizations' });
    }
});

router.get('/:id', (req, res) => {
    try {
        const organization = Organization.findById(req.params.id);
        if (!organization) {
            return res.status(404).json({ error: 'Organization not found' });
        }
        res.json(organization);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch organization' });
    }
});

router.post('/', (req, res) => {
    try {
        const { name, email, phone, address, city, state, country, postalCode } = req.body;
        
        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }
        
        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({ error: 'Name must be a non-empty string' });
        }
        
        if (typeof email !== 'string' || email.trim() === '') {
            return res.status(400).json({ error: 'Email must be a non-empty string' });
        }
        
        const organization = Organization.create({
            name: name.trim(),
            email: email.trim(),
            phone: phone ? phone.trim() : undefined,
            address: address ? address.trim() : undefined,
            city: city ? city.trim() : undefined,
            state: state ? state.trim() : undefined,
            country: country ? country.trim() : undefined,
            postalCode: postalCode ? postalCode.trim() : undefined
        });
        
        res.status(201).json(organization);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create organization' });
    }
});

router.put('/:id', (req, res) => {
    try {
        const { name, email, phone, address, city, state, country, postalCode } = req.body;
        
        const updateData = {};
        if (name !== undefined) {
            if (typeof name !== 'string' || name.trim() === '') {
                return res.status(400).json({ error: 'Name must be a non-empty string' });
            }
            updateData.name = name.trim();
        }
        if (email !== undefined) {
            if (typeof email !== 'string' || email.trim() === '') {
                return res.status(400).json({ error: 'Email must be a non-empty string' });
            }
            updateData.email = email.trim();
        }
        if (phone !== undefined) updateData.phone = phone ? phone.trim() : undefined;
        if (address !== undefined) updateData.address = address ? address.trim() : undefined;
        if (city !== undefined) updateData.city = city ? city.trim() : undefined;
        if (state !== undefined) updateData.state = state ? state.trim() : undefined;
        if (country !== undefined) updateData.country = country ? country.trim() : undefined;
        if (postalCode !== undefined) updateData.postalCode = postalCode ? postalCode.trim() : undefined;
        
        const organization = Organization.update(req.params.id, updateData);
        if (!organization) {
            return res.status(404).json({ error: 'Organization not found' });
        }
        res.json(organization);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update organization' });
    }
});

router.delete('/:id', (req, res) => {
    try {
        const deleted = Organization.delete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Organization not found' });
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete organization' });
    }
});

module.exports = router;