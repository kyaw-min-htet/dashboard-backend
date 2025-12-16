const express = require('express');
const { initDatabase } = require('./src/config/database');
const organizationsRouter = require('./src/routes/organizations');
const contactsRouter = require('./src/routes/contacts');
const adminUsersRouter = require('./src/routes/adminUsers');

const app = express();

app.use(express.json());
app.use('/api/organizations', organizationsRouter);
app.use('/api/contacts', contactsRouter);
app.use('/api/admin-users', adminUsersRouter);

app.get("/", (req, res) => {
    res.send("Hello, World!");
})

const startServer = async () => {
    try {
        await initDatabase();
        app.listen(5000, () => {
            console.log("Server is running on port 5000");
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();