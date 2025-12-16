const AdminUser = require('../models/AdminUser');

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    const user = AdminUser.verifyToken(token);
    if (!user) {
        return res.status(403).json({ error: 'Invalid or expired token' });
    }

    req.user = user;
    next();
};

const requireOwner = (req, res, next) => {
    if (!req.user.owner) {
        return res.status(403).json({ error: 'Owner access required' });
    }
    next();
};

module.exports = { authenticateToken, requireOwner };