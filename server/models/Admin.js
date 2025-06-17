const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true
        },
        mobileNo: {
            type: String,
            required: [true, 'Mobile number is required'],
            unique: true, // <-- Keep this
            trim: true
            // match: [/^\d{11}$/, 'Please provide a valid 11-digit mobile number']
        },
        // employeeId: {
        //     type: String,
        //     // required: [true, 'Employee ID is required'],
        //     unique: true, // <-- Keep this
        //     trim: true
        // },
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

const Admin = mongoose.model('Admin', adminSchema);
module.exports = Admin;
