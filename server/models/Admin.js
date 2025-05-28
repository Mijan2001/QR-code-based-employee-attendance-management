const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
    {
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
        isAdmin: {
            type: Boolean,
            default: false
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true, // <-- Keep this
            trim: true,
            lowercase: true,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                'Please provide a valid email address'
            ]
        },
        address: {
            type: String,
            required: [true, 'Address is required'],
            trim: true
        }
    },
    {
        timestamps: true
    }
);

// ❌ Remove duplicate indexes
// adminSchema.index({ employeeId: 1 });
// adminSchema.index({ email: 1 });

const Admin = mongoose.model('Admin', adminSchema);
module.exports = Admin;
