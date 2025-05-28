const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');

// Get profile data
router.get('/', async (req, res) => {
    try {
        const { mobileNumber } = req.query;

        if (!mobileNumber) {
            return res.status(400).json({
                success: false,
                message: 'Mobile number is required'
            });
        }

        const employee = await Employee.findOne({ mobileNumber });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.json({
            success: true,
            data: {
                name: employee.name,
                mobileNumber: employee.mobileNumber,
                isAdmin: employee.isAdmin || false,
                attendance: employee.attendance
            }
        });
    } catch (error) {
        console.error('Profile Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile'
        });
    }
});

// Update mobile number
router.put('/mobile', async (req, res) => {
    try {
        const { mobileNumber, newMobileNumber } = req.body;

        if (!mobileNumber || !newMobileNumber) {
            return res.status(400).json({
                success: false,
                message: 'Both current and new mobile numbers are required'
            });
        }

        const employee = await Employee.findOne({ mobileNumber });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Check if new mobile number is already in use
        const existingEmployee = await Employee.findOne({
            mobileNumber: newMobileNumber
        });
        if (existingEmployee) {
            return res.status(400).json({
                success: false,
                message: 'New mobile number is already in use'
            });
        }

        employee.mobileNumber = newMobileNumber;
        await employee.save();

        res.json({
            success: true,
            message: 'Mobile number updated successfully',
            data: {
                name: employee.name,
                mobileNumber: employee.mobileNumber,
                isAdmin: employee.isAdmin || false
            }
        });
    } catch (error) {
        console.error('Profile Update Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating mobile number'
        });
    }
});

module.exports = router;
