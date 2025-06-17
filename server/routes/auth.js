const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const moment = require('moment');

// Register Employee
router.post('/register/employee', async (req, res) => {
    try {
        const { name, employeeId, mobileNo, email, address } = req.body;

        // Validate required fields
        if (!name || !employeeId || !mobileNo || !email || !address) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Validate email format
        const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address'
            });
        }

        // Check if employee already exists
        const existingEmployee = await Employee.findOne({
            $or: [{ employeeId }, { email: email.toLowerCase() }]
        });

        if (existingEmployee) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID or email already registered'
            });
        }

        // Create new employee
        const employee = new Employee({
            name: name.trim(),
            employeeId: employeeId.trim(),
            mobileNo: mobileNo.trim(),
            email: email.toLowerCase().trim(),
            address: address.trim()
        });

        await employee.save();

        res.status(201).json({
            success: true,
            message: 'Employee registered successfully'
        });
    } catch (error) {
        console.error('Employee registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Error registering employee'
        });
    }
});

// Register Admin
router.post('/register/admin', async (req, res) => {
    try {
        const { name, mobileNo, email, address } = req.body;

        // Validate required fields
        if (!name || !mobileNo || !email || !address) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Validate email format
        const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address'
            });
        }

        // Check if admin already exists
        // const existingAdmin = await Admin.findOne({
        //     $or: [{ mobileNo }, { email: email.toLowerCase() }]
        // });

        const existingAdmin = await Admin.findOne({
            email: email.toLowerCase()
        });

        if (existingAdmin) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID or email already registered'
            });
        }

        // Create new admin
        const admin = new Admin({
            name: name.trim(),
            mobileNo: mobileNo.trim(),
            email: email.toLowerCase().trim(),
            address: address.trim()
        });

        await admin.save();

        res.status(201).json({
            success: true,
            message: 'Admin registered successfully'
        });
    } catch (error) {
        console.error('Admin registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Error registering admin'
        });
    }
});

// Login Employee
router.post('/login/employee', async (req, res) => {
    try {
        const { name, employeeId } = req.body;

        if (!name || !employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide both name and employee ID'
            });
        }

        const employee = await Employee.findOne({
            name: name.trim(),
            employeeId: employeeId.trim()
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        const token = jwt.sign(
            { id: employee._id, role: 'employee' },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            employee: {
                name: employee.name,
                employeeId: employee.employeeId,
                email: employee.email
            }
        });
    } catch (error) {
        console.error('Employee login error:', error);
        res.status(500).json({
            success: false,
            message: 'Error logging in'
        });
    }
});

// new code 2
router.post('/login/admin', async (req, res) => {
    try {
        const { employeeId } = req.body;

        if (!employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide employee ID'
            });
        }

        const admin = await Admin.findOne({
            email: employeeId.toLowerCase().trim()
        });

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found'
            });
        }

        // Check if admin is verified
        if (!admin.isAdmin) {
            return res.status(403).json({
                success: false,
                message:
                    'Admin access not verified. Please contact administrator.'
            });
        }

        const token = jwt.sign(
            { id: admin._id, role: 'admin' },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                mobileNo: admin.mobileNo,
                email: admin.email,
                address: admin.address,
                isAdmin: admin.isAdmin
            }
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Error logging in'
        });
    }
});

// Check registration for admin
router.get('/check-registration/admin', async (req, res) => {
    try {
        // Count total admin documents in the collection
        const adminCount = await Admin.countDocuments();

        // Log to see in terminal (debugging)
        console.log('Admin count:', adminCount);

        if (adminCount === 0) {
            // No admin exists yet
            return res.json({
                success: true,
                isRegistered: false,
                isAdmin: false,
                count: 0,
                message: 'No admin registered yet'
            });
        }

        // At least one admin exists
        return res.json({
            success: true,
            isRegistered: true,
            isAdmin: true,
            count: adminCount,
            message: 'Admin(s) already registered'
        });
    } catch (error) {
        console.error('Check admin registration error:', error);
        return res.status(500).json({
            success: false,
            message: 'Something went wrong while checking admin registration'
        });
    }
});

// Check Registration Status
router.get('/check-registration/:employeeId', async (req, res) => {
    try {
        const { employeeId } = req.params;

        // Check if employee exists
        const employee = await Employee.findOne({ employeeId });
        if (employee) {
            return res.json({
                success: true,
                isRegistered: true,
                message: 'Employee is registered'
            });
        }

        // Check if admin exists
        const admin = await Admin.findOne({
            email: employeeId.toLowerCase().trim()
        });
        if (admin) {
            return res.json({
                success: true,
                isRegistered: true,
                isAdmin: true,
                message: 'Admin is registered'
            });
        }

        // If not found in either collection
        return res.json({
            success: true,
            isRegistered: false,
            message: 'Employee or Admin not registered'
        });
    } catch (error) {
        console.error('Check registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Error checking registration status'
        });
    }
});

// Verify Token
router.get('/verify-token', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check if user exists based on role
        if (decoded.role === 'admin') {
            const admin = await Admin.findById(decoded.id);
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Admin not found'
                });
            }
            // Check if admin is verified
            if (!admin.isAdmin) {
                return res.status(403).json({
                    success: false,
                    message: 'Admin access not verified'
                });
            }
            return res.json({
                success: true,
                user: {
                    id: admin._id,
                    name: admin.name,
                    mobileNo: admin.mobileNo,
                    email: admin.email,
                    address: admin.address,
                    role: 'admin',
                    isAdmin: admin.isAdmin
                }
            });
        } else {
            const employee = await Employee.findById(decoded.id);
            if (!employee) {
                return res.status(404).json({
                    success: false,
                    message: 'Employee not found'
                });
            }
            return res.json({
                success: true,
                user: {
                    id: employee._id,
                    name: employee.name,
                    mobileNo: employee.mobileNo,
                    employeeId: employee.employeeId,
                    email: employee.email,
                    address: employee.address,
                    role: 'employee'
                }
            });
        }
    } catch (error) {
        console.error('Token verification error:', error);
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Error verifying token'
        });
    }
});

// Employee Check-in
router.post('/check-in', async (req, res) => {
    try {
        const { name, employeeId } = req.body;

        if (!name || !employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Name and employee ID are required'
            });
        }

        const employee = await Employee.findOne({ employeeId, name });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        const today = moment().format('YYYY-MM-DD');
        const nowTime = moment().format('HH:mm:ss');

        let timesheet = employee.timesheets.find(ts => ts.date === today);
        let tsIndex = employee.timesheets.findIndex(ts => ts.date === today);

        console.log('📅 Today:', today);
        console.log('🕒 Current Time:', nowTime);

        // ✅ If no timesheet for today, create one
        if (!timesheet) {
            timesheet = {
                date: today,
                day: moment().format('ddd').toUpperCase(),
                checkIn: [],
                checkOut: [],
                lunch: '',
                weekend: '',
                allow: 0,
                pl: 0,
                al: 0,
                comments: ''
            };
            employee.timesheets.push(timesheet);
            tsIndex = employee.timesheets.length - 1;
        }

        // ✅ Prevent double check-in
        if (
            employee.timesheets[tsIndex].checkIn.length >
            employee.timesheets[tsIndex].checkOut.length
        ) {
            return res.status(400).json({
                success: false,
                message: 'Already checked in. Please check out first.'
            });
        }

        // ✅ Push current time
        employee.timesheets[tsIndex].checkIn.push(nowTime);
        employee.markModified(`timesheets.${tsIndex}.checkIn`);

        console.log('✅ CheckIn after:', employee.timesheets[tsIndex].checkIn);

        await employee.save();

        res.json({
            success: true,
            message: 'Check-in successful',
            checkInTime: nowTime,
            timesheet: employee.timesheets[tsIndex]
        });
    } catch (error) {
        console.error('❌ Check-in Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during check-in'
        });
    }
});

// Employee Check-out
router.post('/check-out', async (req, res) => {
    try {
        const { name, employeeId } = req.body;

        if (!name || !employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Name and employee ID are required'
            });
        }

        const employee = await Employee.findOne({ employeeId, name });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        const today = moment().format('YYYY-MM-DD');
        const tsIndex = employee.timesheets.findIndex(ts => ts.date === today);

        if (
            tsIndex === -1 ||
            employee.timesheets[tsIndex].checkIn.length === 0 ||
            employee.timesheets[tsIndex].checkIn.length <=
                employee.timesheets[tsIndex].checkOut.length
        ) {
            return res.status(400).json({
                success: false,
                message:
                    'No active check-in found for today or already checked out'
            });
        }

        const currentTime = moment().format('HH:mm:ss');
        console.log(`✅ Check-out time for ${employee.name}: ${currentTime}`);

        employee.timesheets[tsIndex].checkOut.push(currentTime);

        // ✅ Recalculate total worked hours
        let totalHoursToday = 0;
        const checkIns = employee.timesheets[tsIndex].checkIn;
        const checkOuts = employee.timesheets[tsIndex].checkOut;

        for (let i = 0; i < checkIns.length; i++) {
            if (checkOuts[i]) {
                const checkInTime = moment(checkIns[i], 'HH:mm:ss');
                const checkOutTime = moment(checkOuts[i], 'HH:mm:ss');
                const duration = moment.duration(
                    checkOutTime.diff(checkInTime)
                );
                totalHoursToday += duration.asHours();
            }
        }

        employee.timesheets[tsIndex].hours = parseFloat(
            totalHoursToday.toFixed(2)
        );

        employee.markModified('timesheets'); // ✅ VERY IMPORTANT

        await employee.save();

        res.json({
            success: true,
            message: 'Check-out successful',
            timesheet: employee.timesheets[tsIndex]
        });
    } catch (error) {
        console.error('❌ Check-out Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during check-out'
        });
    }
});

module.exports = router;
