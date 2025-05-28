const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    employeeId: {
        type: String,
        required: [true, 'Employee ID is required'],
        unique: true, // <-- Keep this
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true, // <-- Keep this
        trim: true,
        lowercase: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please enter a valid email'
        ]
    },
    attendance: [
        {
            timestamp: {
                type: Date,
                default: Date.now
            },
            type: {
                type: String,
                enum: ['check-in', 'check-out'],
                required: true
            }
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// ❌ Remove duplicate indexes
// employeeSchema.index({ employeeId: 1 });
// employeeSchema.index({ email: 1 });

const Employee = mongoose.model('Employee', employeeSchema);
module.exports = Employee;
