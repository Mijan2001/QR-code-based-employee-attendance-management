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
        const { name, employeeId, email } = req.body;

        // Validate required fields
        if (!name || !employeeId || !email) {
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
            email: email.toLowerCase().trim()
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
        const { name, employeeId, email, address } = req.body;

        // Validate required fields
        if (!name || !employeeId || !email || !address) {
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
        const existingAdmin = await Admin.findOne({
            $or: [{ employeeId }, { email: email.toLowerCase() }]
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
            employeeId: employeeId.trim(),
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

// Login Admin
router.post('/login/admin', async (req, res) => {
    try {
        const { employeeId } = req.body;

        if (!employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide employee ID'
            });
        }

        const admin = await Admin.findOne({ employeeId: employeeId.trim() });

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
                employeeId: admin.employeeId,
                email: admin.email,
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
        const admin = await Admin.findOne({ employeeId });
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
                    employeeId: admin.employeeId,
                    email: admin.email,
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
                    employeeId: employee.employeeId,
                    email: employee.email,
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
        let timesheet = employee.timesheets.find(ts => ts.date === today);

        console.log('today = ', today);
        console.log('timesheet = ', timesheet);
        console.log('time ==', moment().format('HH:mm:ss'));

        if (!timesheet) {
            timesheet = {
                date: today,
                day: moment().format('ddd').toUpperCase(),
                checkIn: [],
                checkOut: [],
                hours: 0,
                weekend: '',
                ph: '',
                allow: 0,
                pl: 0,
                al: 0,
                comments: ''
            };

            // Check if there's an open check-in
            if (timesheet.checkIn.length > timesheet.checkOut.length) {
                return res.status(400).json({
                    success: false,
                    message: 'Already checked in. Please check out first.'
                });
            }

            const currentTime = moment().format('HH:mm:ss');

            timesheet.checkIn.push(currentTime);
            employee.timesheets.push(timesheet);
        }

        await employee.save();

        res.json({
            success: true,
            message: 'Check-in successful',
            timesheet: timesheet
        });
    } catch (error) {
        console.error('Check-in Error:', error);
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
        const timesheet = employee.timesheets.find(ts => ts.date === today);

        if (
            !timesheet ||
            timesheet.checkIn.length === 0 ||
            timesheet.checkIn.length <= timesheet.checkOut.length
        ) {
            return res.status(400).json({
                success: false,
                message:
                    'No active check-in found for today or already checked out'
            });
        }

        timesheet.checkOut.push(moment().format('HH:mm:ss'));

        // Calculate total hours for the day
        let totalHoursToday = 0;
        for (let i = 0; i < timesheet.checkIn.length; i++) {
            if (timesheet.checkOut[i]) {
                const checkInTime = moment(timesheet.checkIn[i], 'HH:mm:ss');
                const checkOutTime = moment(timesheet.checkOut[i], 'HH:mm:ss');
                const duration = moment.duration(
                    checkOutTime.diff(checkInTime)
                );
                totalHoursToday += duration.asHours();
            }
        }
        timesheet.hours = parseFloat(totalHoursToday.toFixed(2));

        await employee.save();

        res.json({
            success: true,
            message: 'Check-out successful',
            timesheet: timesheet
        });
    } catch (error) {
        console.error('Check-out Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during check-out'
        });
    }
});

module.exports = router;
