const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const moment = require('moment');

// Handle check-in/check-out
router.post('/', async (req, res) => {
    try {
        const { name, mobileNumber, type, timestamp } = req.body;

        if (!name || !mobileNumber || !type) {
            return res.status(400).json({
                success: false,
                message: 'Name, mobile number, and type are required'
            });
        }

        let employee = await Employee.findOne({ mobileNumber });

        if (!employee) {
            // Check if this is an admin user
            const adminEmployee = await Employee.findOne({
                mobileNumber,
                isAdmin: true
            });

            employee = new Employee({
                name,
                mobileNumber,
                isAdmin: adminEmployee ? true : false,
                attendance: []
            });
        }

        employee.attendance.push({
            type,
            timestamp: timestamp || new Date()
        });

        await employee.save();

        res.json({
            success: true,
            message: `${
                type === 'check-in' ? 'Check-in' : 'Check-out'
            } successful`,
            isAdmin: employee.isAdmin || false,
            data: {
                name: employee.name,
                mobileNumber: employee.mobileNumber,
                isAdmin: employee.isAdmin || false
            }
        });
    } catch (error) {
        console.error('Attendance Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing attendance'
        });
    }
});

// Check In
router.post('/check-in', async (req, res) => {
    try {
        const { name, employeeId } = req.body;

        const employee = await Employee.findOne({ employeeId, name });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        const today = moment().startOf('day');
        const existingCheckIn = employee.attendance.find(
            record =>
                moment(record.timestamp).isSame(today, 'day') &&
                record.type === 'check-in'
        );

        if (existingCheckIn) {
            return res.status(400).json({
                success: false,
                message: 'Already checked in today'
            });
        }

        employee.attendance.push({
            timestamp: new Date(),
            type: 'check-in'
        });

        await employee.save();

        res.json({
            success: true,
            message: 'Check-in successful',
            checkInTime:
                employee.attendance[employee.attendance.length - 1].timestamp
        });
    } catch (error) {
        console.error('Check-in Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during check-in'
        });
    }
});

// Check Out
router.post('/check-out', async (req, res) => {
    try {
        const { name, employeeId } = req.body;

        const employee = await Employee.findOne({ employeeId, name });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        const today = moment().startOf('day');
        const todayAttendance = employee.attendance.filter(record =>
            moment(record.timestamp).isSame(today, 'day')
        );

        const lastCheckIn = todayAttendance
            .filter(record => record.type === 'check-in')
            .sort((a, b) => b.timestamp - a.timestamp)[0];

        if (!lastCheckIn) {
            return res.status(400).json({
                success: false,
                message: 'No check-in record found for today'
            });
        }

        // Remove any existing check-out for today
        employee.attendance = employee.attendance.filter(
            record =>
                !(
                    moment(record.timestamp).isSame(today, 'day') &&
                    record.type === 'check-out'
                )
        );

        // Add new check-out
        employee.attendance.push({
            timestamp: new Date(),
            type: 'check-out'
        });

        await employee.save();

        res.json({
            success: true,
            message: 'Check-out successful',
            checkOutTime:
                employee.attendance[employee.attendance.length - 1].timestamp
        });
    } catch (error) {
        console.error('Check-out Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during check-out'
        });
    }
});

// Get Employee Attendance
router.get('/employee/:employeeId', async (req, res) => {
    try {
        const { employeeId } = req.params;
        const employee = await Employee.findOne({ employeeId });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Process attendance records
        const attendance = employee.attendance
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 14)
            .map(record => ({
                date: moment(record.timestamp).format('YYYY-MM-DD'),
                checkIn:
                    record.type === 'check-in'
                        ? moment(record.timestamp).format('HH:mm:ss')
                        : null,
                checkOut:
                    record.type === 'check-out'
                        ? moment(record.timestamp).format('HH:mm:ss')
                        : null,
                hours: 0 // Will be calculated below
            }));

        // Calculate working hours for each day
        const workingHours = {};
        attendance.forEach(record => {
            if (!workingHours[record.date]) {
                workingHours[record.date] = {
                    checkIn: null,
                    checkOut: null,
                    hours: 0
                };
            }
            if (record.checkIn) {
                workingHours[record.date].checkIn = record.checkIn;
            }
            if (record.checkOut) {
                workingHours[record.date].checkOut = record.checkOut;
            }
        });

        // Calculate hours for each day
        Object.keys(workingHours).forEach(date => {
            const { checkIn, checkOut } = workingHours[date];
            if (checkIn && checkOut) {
                const start = moment(
                    `${date} ${checkIn}`,
                    'YYYY-MM-DD HH:mm:ss'
                );
                const end = moment(
                    `${date} ${checkOut}`,
                    'YYYY-MM-DD HH:mm:ss'
                );
                workingHours[date].hours = end.diff(start, 'hours', true);
            }
        });

        // Format final attendance data
        const formattedAttendance = Object.entries(workingHours).map(
            ([date, data]) => ({
                date,
                checkIn: data.checkIn,
                checkOut: data.checkOut,
                hours: data.hours
            })
        );

        res.json({
            success: true,
            data: {
                name: employee.name,
                employeeId: employee.employeeId,
                email: employee.email,
                mobileNumber: employee.mobileNumber || '',
                attendance: formattedAttendance
            }
        });
    } catch (error) {
        console.error('Get Attendance Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance data'
        });
    }
});

// Get All Employees Attendance (Admin)
router.get('/admin/all', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const employees = await Employee.find();

        // Set default date range if not provided
        const end = endDate ? new Date(endDate) : new Date();
        const start = startDate
            ? new Date(startDate)
            : new Date(end.getTime() - 14 * 24 * 60 * 60 * 1000);

        // Set time to start and end of day
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);

        // Create a map to store total hours per employee
        const totalHoursPerEmployee = [];

        const attendanceData = await Promise.all(
            employees.map(async employee => {
                const attendance = employee.attendance
                    .filter(record => {
                        const recordDate = new Date(record.timestamp);
                        return recordDate >= start && recordDate <= end;
                    })
                    .sort((a, b) => b.timestamp - a.timestamp);

                const workingHours = {};
                attendance.forEach(record => {
                    const date = moment(record.timestamp).format('YYYY-MM-DD');
                    if (!workingHours[date]) {
                        workingHours[date] = {
                            checkIn: null,
                            checkOut: null,
                            hours: 0
                        };
                    }
                    if (record.type === 'check-in') {
                        workingHours[date].checkIn = moment(
                            record.timestamp
                        ).format('HH:mm:ss');
                    } else {
                        workingHours[date].checkOut = moment(
                            record.timestamp
                        ).format('HH:mm:ss');
                    }
                });

                Object.keys(workingHours).forEach(date => {
                    const { checkIn, checkOut } = workingHours[date];
                    if (checkIn && checkOut) {
                        const start = moment(
                            `${date} ${checkIn}`,
                            'YYYY-MM-DD HH:mm:ss'
                        );
                        const end = moment(
                            `${date} ${checkOut}`,
                            'YYYY-MM-DD HH:mm:ss'
                        );
                        const hours = end.diff(start, 'hours', true);
                        workingHours[date].hours = hours;
                    }
                });

                const totalHours = Object.values(workingHours).reduce(
                    (sum, day) => sum + day.hours,
                    0
                );

                const presentDays = Object.values(workingHours).filter(
                    day => day.checkIn && day.checkOut
                ).length;

                // Add to total hours per employee array
                totalHoursPerEmployee.push({
                    employeeId: employee.employeeId,
                    name: employee.name,
                    totalHours: parseFloat(totalHours.toFixed(2))
                });

                return {
                    id: employee._id,
                    name: employee.name,
                    employeeId: employee.employeeId,
                    email: employee.email,
                    attendance: Object.entries(workingHours).map(
                        ([date, data]) => ({
                            date,
                            checkIn: data.checkIn,
                            checkOut: data.checkOut,
                            hours: data.hours
                        })
                    ),
                    totalHours,
                    presentDays,
                    absentDays:
                        Math.ceil((end - start) / (1000 * 60 * 60 * 24)) -
                        presentDays
                };
            })
        );

        const totalEmployees = employees.length;
        const totalPresent = attendanceData.reduce(
            (sum, emp) => sum + emp.presentDays,
            0
        );
        const totalAbsent = attendanceData.reduce(
            (sum, emp) => sum + emp.absentDays,
            0
        );

        // Sort total hours per employee by hours (descending)
        totalHoursPerEmployee.sort((a, b) => b.totalHours - a.totalHours);

        res.json({
            success: true,
            data: {
                employees: attendanceData,
                summary: {
                    totalEmployees,
                    totalPresent,
                    totalAbsent,
                    startDate: start.toISOString(),
                    endDate: end.toISOString()
                },
                totalHoursPerEmployee
            }
        });
    } catch (error) {
        console.error('Get All Attendance Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance data'
        });
    }
});

// Export attendance data to CSV
router.get('/admin/export', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        // Set default date range if not provided
        const end = endDate ? new Date(endDate) : new Date();
        const start = startDate
            ? new Date(startDate)
            : new Date(end.getTime() - 14 * 24 * 60 * 60 * 1000);

        // Set time to start and end of day
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);

        const employees = await Employee.find();
        const csvData = [];

        // Add header row
        csvData.push([
            'Employee ID',
            'Name',
            'Email',
            'Date',
            'Check In',
            'Check Out',
            'Hours'
        ]);

        // Add data rows
        for (const employee of employees) {
            const attendance = employee.attendance
                .filter(record => {
                    const recordDate = new Date(record.timestamp);
                    return recordDate >= start && recordDate <= end;
                })
                .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

            const workingHours = {};
            attendance.forEach(record => {
                const date = moment(record.timestamp).format('YYYY-MM-DD');
                if (!workingHours[date]) {
                    workingHours[date] = {
                        checkIn: null,
                        checkOut: null,
                        hours: 0
                    };
                }
                if (record.type === 'check-in') {
                    workingHours[date].checkIn = moment(
                        record.timestamp
                    ).format('HH:mm:ss');
                } else {
                    workingHours[date].checkOut = moment(
                        record.timestamp
                    ).format('HH:mm:ss');
                }
            });

            Object.keys(workingHours).forEach(date => {
                const { checkIn, checkOut } = workingHours[date];
                let hours = 0;
                if (checkIn && checkOut) {
                    const start = moment(
                        `${date} ${checkIn}`,
                        'YYYY-MM-DD HH:mm:ss'
                    );
                    const end = moment(
                        `${date} ${checkOut}`,
                        'YYYY-MM-DD HH:mm:ss'
                    );
                    hours = end.diff(start, 'hours', true);
                }
                csvData.push([
                    employee.employeeId,
                    employee.name,
                    employee.email,
                    date,
                    checkIn || '-',
                    checkOut || '-',
                    hours.toFixed(2)
                ]);
            });
        }

        // Convert to CSV string
        const csvString = csvData.map(row => row.join(',')).join('\n');

        // Set headers for CSV download
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=attendance_${moment(start).format(
                'YYYY-MM-DD'
            )}_to_${moment(end).format('YYYY-MM-DD')}.csv`
        );

        res.send(csvString);
    } catch (error) {
        console.error('Export Attendance Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error exporting attendance data'
        });
    }
});

module.exports = router;
