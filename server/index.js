const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const attendanceRoutes = require('./routes/attendance');

// Load environment variables
dotenv.config();

const app = express();
app.use(cors());

// Middleware
// app.use(
//     cors({
//         origin: 'https://employee-attendance3.vercel.app',
//         credentials: true
//     })
// );
app.use(express.json());

app.get('/', (req, res) => {
    console.log('This is home page backend');
});

// Connect to MongoDB
mongoose
    .connect(
        process.env.MONGODB_URI ||
            'mongodb+srv://mijancse19:7G1g9smH2NUxFVVm@cluster0.6pvdf.mongodb.net/employee-attendance'
    )
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/profile', require('./routes/profile'));
app.use('/api/admin', require('./routes/admin'));

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!'
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
