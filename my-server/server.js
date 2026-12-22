
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

const db = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

app.use(cors({
    origin: 'http://127.0.0.1:5501'
}));

// Routes
app.use('/tasks', taskRoutes);

// Start server after successful database connection
db.connect((err) => {
    if (err) {
        console.error('MySQL connection failed:', err.message);
        process.exit(1);
    }

    console.log('MySQL connected successfully!');

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
