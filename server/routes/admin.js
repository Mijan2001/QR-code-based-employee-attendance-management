const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const Admin = require('../models/Admin');

// Admin login
router.post('/login', async (req, res) => {
    try {
        const { name, mobileNumber } = req.body;

        let admin = await Admin.findOne({ mobileNumber });

        if (!admin) {
            admin = new Admin({
                name,
                mobileNumber
            });
            await admin.save();
        }

        res.json({
            success: true,
            message: 'Admin login successful',
            data: {
                name: admin.name,
                mobileNumber: admin.mobileNumber,
                role: admin.role
            }
        });
    } catch (error) {
        console.error('Admin Login Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during admin login'
        });
    }
});

// Get all employees with their attendance
router.get('/employees', async (req, res) => {
    try {
        const { search, startDate, endDate } = req.query;
        let query = {};

        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        const employees = await Employee.find(query);

        const employeeData = employees.map(employee => {
            // Filter attendance based on date range for list display
            let filteredAttendance = employee.attendance;
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            // If no date range is provided, default to today
            const start = startDate ? new Date(startDate) : today;
            const end = endDate ? new Date(endDate) : today;
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);

            filteredAttendance = employee.attendance.filter(record => {
                const recordDate = new Date(record.timestamp);
                return recordDate >= start && recordDate <= end;
            });

            // Get today's attendance
            const todayAttendance = filteredAttendance.filter(record => {
                const recordDate = new Date(record.timestamp).toDateString();
                return recordDate === today.toDateString();
            });

            const checkIn = todayAttendance.find(
                record => record.type === 'check-in'
            );
            const checkOut = todayAttendance.find(
                record => record.type === 'check-out'
            );

            // Calculate total work hours for the filtered period (for list display)
            let filteredWorkHours = 0;
            const sortedFilteredAttendance = [...filteredAttendance].sort(
                (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
            );

            for (let i = 0; i < sortedFilteredAttendance.length - 1; i++) {
                if (
                    sortedFilteredAttendance[i].type === 'check-in' &&
                    sortedFilteredAttendance[i + 1].type === 'check-out'
                ) {
                    const checkInTime = new Date(
                        sortedFilteredAttendance[i].timestamp
                    );
                    const checkOutTime = new Date(
                        sortedFilteredAttendance[i + 1].timestamp
                    );
                    filteredWorkHours +=
                        (checkOutTime - checkInTime) / (1000 * 60 * 60);
                }
            }

            // Calculate total work hours from joining date to current time (for pie chart)
            let totalWorkHours = 0;
            const sortedAllAttendance = [...employee.attendance].sort(
                (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
            );

            for (let i = 0; i < sortedAllAttendance.length - 1; i++) {
                if (
                    sortedAllAttendance[i].type === 'check-in' &&
                    sortedAllAttendance[i + 1].type === 'check-out'
                ) {
                    const checkInTime = new Date(
                        sortedAllAttendance[i].timestamp
                    );
                    const checkOutTime = new Date(
                        sortedAllAttendance[i + 1].timestamp
                    );
                    totalWorkHours +=
                        (checkOutTime - checkInTime) / (1000 * 60 * 60);
                }
            }

            return {
                id: employee._id,
                name: employee.name,
                mobileNumber: employee.mobileNumber,
                checkInTime: checkIn ? new Date(checkIn.timestamp) : null,
                checkOutTime: checkOut ? new Date(checkOut.timestamp) : null,
                totalWorkHours: totalWorkHours.toFixed(2), // Total hours from joining to now
                filteredWorkHours: filteredWorkHours.toFixed(2), // Hours for the filtered period
                attendance: filteredAttendance
            };
        });

        res.json({
            success: true,
            data: employeeData
        });
    } catch (error) {
        console.error('Get Employees Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching employees'
        });
    }
});

// Delete employee
router.delete('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        await employee.deleteOne();

        res.json({
            success: true,
            message: 'Employee deleted successfully'
        });
    } catch (error) {
        console.error('Delete Employee Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting employee'
        });
    }
});

// Delete all employee attendance data
router.delete('/employees/attendance/all', async (req, res) => {
    try {
        await Employee.updateMany({}, { $set: { attendance: [] } });

        res.json({
            success: true,
            message: 'All employee attendance data deleted successfully'
        });
    } catch (error) {
        console.error('Delete All Attendance Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting attendance data'
        });
    }
});

module.exports = router;
