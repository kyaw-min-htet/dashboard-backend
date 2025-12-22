const express = require('express');
const cors = require('cors');
const { initDatabase } = require('./src/config/database');
const organizationsRouter = require('./src/routes/organizations');
const contactsRouter = require('./src/routes/contacts');
const adminUsersRouter = require('./src/routes/adminUsers');

const app = express();

// CORS configuration
// app.use(cors({
//   origin: process.env.NODE_ENV === 'production' 
//     ? ['http://localhost:3000', 'http://localhost:5173'] 
//     : true, // Allow all origins in development
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization']
// }));

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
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