
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();
const db = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors({
    origin: '*'
}));

app.get('/', (req, res) => {
    res.send('To-Do List API is running!');
});

app.use('/tasks', taskRoutes);

db.connect((err) => {
    if (err) {
        console.error('MySQL connection failed:', err.message);
        process.exit(1);
    }

    console.log('MySQL connected successfully!');

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on port ${PORT}`);
    });
});
