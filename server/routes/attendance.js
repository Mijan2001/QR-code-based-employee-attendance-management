const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const moment = require('moment');
const mongoose = require('mongoose');

// // Handle check-in/check-out
// router.post('/', async (req, res) => {
//     try {
//         const { name, mobileNumber, type, timestamp } = req.body;

//         if (!name || !mobileNumber || !type) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Name, mobile number, and type are required'
//             });
//         }

//         let employee = await Employee.findOne({ mobileNumber });

//         if (!employee) {
//             // Check if this is an admin user
//             const adminEmployee = await Employee.findOne({
//                 mobileNumber,
//                 isAdmin: true
//             });

//             employee = new Employee({
//                 name,
//                 mobileNumber,
//                 isAdmin: adminEmployee ? true : false,
//                 attendance: []
//             });
//         }

//         employee.attendance.push({
//             type,
//             timestamp: timestamp || new Date()
//         });

//         await employee.save();

//         res.json({
//             success: true,
//             message: `${
//                 type === 'check-in' ? 'Check-in' : 'Check-out'
//             } successful`,
//             isAdmin: employee.isAdmin || false,
//             data: {
//                 name: employee.name,
//                 mobileNumber: employee.mobileNumber,
//                 isAdmin: employee.isAdmin || false
//             }
//         });
//     } catch (error) {
//         console.error('Attendance Error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Error processing attendance'
//         });
//     }
// });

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

// new code ============

// POST /api/check-in
// router.post('/check-in', async (req, res) => {
//     try {
//         const { name, employeeId } = req.body;

//         if (!name || !employeeId) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Name and Employee ID are required'
//             });
//         }

//         // Find the employee
//         const employee = await Employee.findOne({ name, employeeId });
//         if (!employee) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Employee not found'
//             });
//         }

//         const today = moment().format('YYYY-MM-DD');
//         const day = moment().format('ddd').toUpperCase(); // 'MON', 'TUE', etc.

//         // Find today's timesheet
//         let tsIndex = employee.timesheets.findIndex(ts => ts.date === today);

//         // If no timesheet for today, create one
//         if (tsIndex === -1) {
//             employee.timesheets.push({
//                 date: today,
//                 day: day,
//                 checkIn: [],
//                 checkOut: [],
//                 lunch: '',
//                 weekend: '',
//                 allow: 0,
//                 pl: 0,
//                 al: 0,
//                 comments: ''
//             });
//             tsIndex = employee.timesheets.length - 1;
//         }

//         const todayTimesheet = employee.timesheets[tsIndex];

//         // Prevent multiple check-ins
//         if (todayTimesheet.checkIn.length > 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Already checked in today'
//             });
//         }

//         const nowTime = moment().format('HH:mm:ss');

//         // Push check-in time
//         todayTimesheet.checkIn.push(nowTime);

//         // Notify Mongoose of manual array update
//         employee.markModified('timesheets');

//         await employee.save();

//         return res.status(200).json({
//             success: true,
//             message: 'Check-in successful',
//             checkInTime: nowTime
//         });
//     } catch (error) {
//         console.error('Check-in error:', error);
//         return res.status(500).json({
//             success: false,
//             message: 'Internal server error during check-in'
//         });
//     }
// });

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

        res.json({
            success: true,
            data: {
                name: employee.name,
                employeeId: employee.employeeId,
                timesheets: employee.timesheets // Now returning timesheets directly
            }
        });
    } catch (error) {
        console.error('Get Employee Attendance Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance'
        });
    }
});

// Get All Employees Attendance (Admin)
router.get('/admin/all', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const employees = await Employee.find();

        const end = endDate ? new Date(endDate) : new Date();
        const start = startDate
            ? new Date(startDate)
            : new Date(end.getTime() - 14 * 24 * 60 * 60 * 1000);

        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);

        const totalHoursPerEmployee = [];
        const totalWeekendHoursPerEmployee = [];
        const totalPublicHolidayHoursPerEmployee = [];
        const totalPersonalLeavePerEmployee = [];
        const totalAnnualLeavePerEmployee = [];

        const attendanceData = await Promise.all(
            employees.map(async employee => {
                const timesheets = (employee.timesheets || [])
                    .filter(timesheet => {
                        const timesheetDate = new Date(timesheet.date);
                        return timesheetDate >= start && timesheetDate <= end;
                    })
                    .sort((a, b) => new Date(b.date) - new Date(a.date));

                let totalHours = timesheets.reduce(
                    (sum, entry) => sum + (entry.hours || 0),
                    0
                );
                totalHours = parseFloat(totalHours.toFixed(2));

                let weekendHours = timesheets.reduce(
                    (sum, entry) =>
                        entry.weekend?.toLowerCase() === 'yes'
                            ? sum + (entry.hours || 0)
                            : sum,
                    0
                );
                weekendHours = parseFloat(weekendHours.toFixed(2));
                let publicHolidayHours = timesheets.reduce(
                    (sum, entry) =>
                        entry.day === 'SAT'
                            ? sum +
                              (entry.phCalculated
                                  ? parseFloat(entry.phCalculated)
                                  : entry.ph
                                  ? parseFloat(entry.ph)
                                  : 0)
                            : sum,
                    0
                );
                publicHolidayHours = parseFloat(publicHolidayHours.toFixed(2));
                const totalPL = timesheets.reduce(
                    (sum, entry) => sum + (entry.pl || 0),
                    0
                );
                const totalAL = timesheets.reduce(
                    (sum, entry) => sum + (entry.al || 0),
                    0
                );

                const presentDays = timesheets.filter(
                    timesheet => timesheet.checkIn && timesheet.checkOut
                ).length;

                // Push to summaries
                totalHoursPerEmployee.push({
                    employeeId: employee.employeeId,
                    name: employee.name,
                    totalHours: parseFloat(totalHours.toFixed(2))
                });

                totalWeekendHoursPerEmployee.push({
                    employeeId: employee.employeeId,
                    name: employee.name,
                    totalWeekendHours: parseFloat(weekendHours.toFixed(2))
                });

                totalPublicHolidayHoursPerEmployee.push({
                    employeeId: employee.employeeId,
                    name: employee.name,
                    totalPublicHolidayHours: parseFloat(
                        publicHolidayHours.toFixed(2)
                    )
                });

                totalPersonalLeavePerEmployee.push({
                    employeeId: employee.employeeId,
                    name: employee.name,
                    totalPersonalLeave: totalPL
                });

                totalAnnualLeavePerEmployee.push({
                    employeeId: employee.employeeId,
                    name: employee.name,
                    totalAnnualLeave: totalAL
                });

                return {
                    id: employee._id,
                    name: employee.name,
                    employeeId: employee.employeeId,
                    email: employee.email,
                    timesheets: timesheets.map(timesheet => ({
                        date: timesheet.date,
                        day: timesheet.day,
                        checkIn: timesheet.checkIn,
                        checkOut: timesheet.checkOut,
                        hours: timesheet.hours,
                        weekend: timesheet.weekend,
                        ph: timesheet.ph,
                        allow: timesheet.allow,
                        pl: timesheet.pl,
                        al: timesheet.al,
                        comments: timesheet.comments,
                        _id: timesheet?._id
                    })),

                    totalHours,
                    weekendHours,
                    publicHolidayHours,
                    totalPL,
                    totalAL,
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

        // Sort hours in descending order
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
                totalHoursPerEmployee,
                totalWeekendHoursPerEmployee,
                totalPublicHolidayHoursPerEmployee,
                totalPersonalLeavePerEmployee,
                totalAnnualLeavePerEmployee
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
router.get('/admin/export/:employeeId', async (req, res) => {
    try {
        const { employeeId } = req.params;
        const { startDate, endDate } = req.query;

        // Set default date range if not provided
        const end = endDate ? moment(endDate) : moment();
        const start = startDate
            ? moment(startDate)
            : moment(end).subtract(14, 'days');

        // Set time to start and end of day
        start.startOf('day');
        end.endOf('day');

        const employee = await Employee.findById(employeeId);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        const csvData = [];

        // Helper to convert HH:MM to decimal hours
        const parseHours = timeStr => {
            if (!timeStr) return 0;
            const parts = timeStr.split(':');
            if (parts.length === 2) {
                return parseInt(parts[0]) + parseInt(parts[1]) / 60;
            }
            return parseFloat(timeStr) || 0;
        };

        // TOP HEADER SECTION
        csvData.push([
            'Biweekly Employee Timesheet',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            ''
        ]);
        csvData.push([]); // Empty row for spacing
        csvData.push([
            `Name of Employee: ${employee.name}`,
            '',
            '',
            '',
            '',
            '',
            'Week Starts with, Monday:',
            start.format('M/D/YYYY'),
            `W${start.isoWeek()}`,
            '',
            '',
            ''
        ]);
        csvData.push([
            '',
            '',
            '',
            '',
            '',
            '',
            'Week Ends with, Sunday:',
            end.format('M/D/YYYY'),
            `W${end.isoWeek()}`,
            '',
            '',
            ''
        ]);
        csvData.push([]); // Empty row for spacing

        // TABLE HEADERS
        csvData.push([
            'DATE',
            'DAY',
            'START',
            'Lunch',
            'FINISH',
            'HOURS',
            "W'END",
            'PH',
            'ALLOW',
            'PL',
            'AL',
            'COMMENTS'
        ]);

        // Generate all dates within the selected start and end date range
        const allDatesInPeriod = [];
        let currentDate = moment(start);
        while (currentDate.isSameOrBefore(end, 'day')) {
            allDatesInPeriod.push(currentDate.format('YYYY-MM-DD'));
            currentDate.add(1, 'day');
        }

        // Create a map for quick lookup of existing timesheets
        const existingTimesheetsMap = new Map();
        (employee.timesheets || []).forEach(ts => {
            existingTimesheetsMap.set(moment(ts.date).format('YYYY-MM-DD'), ts);
        });

        let totalTableHours = 0;
        let totalTableWeekendHours = 0;
        let totalTablePLDays = 0;

        let totalNormalHours = 0;
        let totalWeekendHoursForCalc = 0;
        let totalPHHoursForCalc = 0;
        let totalPLDaysForCalc = 0;
        let totalALDaysForCalc = 0;
        let totalAllowanceAmountForCalc = 0;

        // Merge existing timesheets with all dates in the period
        for (const date of allDatesInPeriod) {
            const existing = existingTimesheetsMap.get(date);
            const timesheet = existing || {
                date: date,
                day: moment(date).format('ddd').toUpperCase(),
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

            const hours = parseFloat(timesheet.hours) || 0;
            const weekendHours = parseHours(timesheet.weekend) || 0;
            const phHours = parseHours(timesheet.ph) || 0;
            const allowFlag = parseFloat(timesheet.allow) || 0; // Assuming 0 or 1 for flag
            const plFlag = parseFloat(timesheet.pl) || 0; // Assuming 0 or 1 for flag
            const alFlag = parseFloat(timesheet.al) || 0; // Assuming 0 or 1 for flag

            totalTableHours += hours; // Sum for the table's TOTAL row
            totalTableWeekendHours += weekendHours; // Sum for the table's TOTAL row
            totalTablePLDays += plFlag; // Sum for the table's TOTAL row

            // Calculations for Footer Totals
            totalNormalHours += hours;
            totalWeekendHoursForCalc += weekendHours; // Assuming these are raw hours from timesheet.weekend
            totalPHHoursForCalc += phHours; // Assuming these are raw hours from timesheet.ph
            totalPLDaysForCalc += plFlag;
            totalALDaysForCalc += alFlag;
            totalAllowanceAmountForCalc += allowFlag; // Summing up allowance flags/counts

            csvData.push([
                moment(timesheet.date).format('M/D/YY'), // Format date as in image
                moment(timesheet.date).format('ddd').toUpperCase(), // Day as in image
                Array.isArray(timesheet.checkIn) && timesheet.checkIn.length > 0
                    ? timesheet.checkIn.join(', ')
                    : '',
                '4', // Static Lunch value as in EmployeeData.jsx
                Array.isArray(timesheet.checkOut) &&
                timesheet.checkOut.length > 0
                    ? timesheet.checkOut.join(', ')
                    : '',
                hours.toFixed(2),
                timesheet.weekend && typeof timesheet.weekend === 'string'
                    ? timesheet.weekend
                    : '',
                timesheet.ph && typeof timesheet.ph === 'string'
                    ? timesheet.ph
                    : '',
                allowFlag === 1 ? '1' : '0', // Show 1 or 0 based on flag
                plFlag === 1 ? '1' : '0', // Show 1 or 0 based on flag
                alFlag === 1 ? '1' : '0', // Show 1 or 0 based on flag
                timesheet.comments || ''
            ]);
        }

        // Append TOTAL row - matching EmployeeData.jsx image
        csvData.push([
            'TOTAL',
            '',
            '',
            '',
            '',
            totalTableHours.toFixed(2),
            totalTableWeekendHours.toFixed(2),
            totalPHHoursForCalc.toFixed(2), // PH total from separate column
            '',
            totalTablePLDays.toFixed(2),
            '',
            '' // AL and Comments are blank in total row
        ]);

        // Blank row before footer totals
        csvData.push([]);
        csvData.push([]);

        // Append Footer Totals - matching EmployeeData.jsx image
        csvData.push(['Normal Hours (HOURS) :', totalNormalHours.toFixed(2)]);
        csvData.push([
            "Weekends (W'END)X 1.5 :",
            totalWeekendHoursForCalc.toFixed(2)
        ]);
        csvData.push([
            'Public Holidays (PH) X 2.5 :',
            totalPHHoursForCalc.toFixed(2)
        ]);
        csvData.push(['Personal Leave (PL) :', totalPLDaysForCalc.toFixed(2)]);
        csvData.push(['Annual Leave (AL) :', totalALDaysForCalc.toFixed(2)]);
        csvData.push([
            'Allowance (ALLOW) $16.00 :',
            `$${(totalAllowanceAmountForCalc * 16.0).toFixed(2)}`
        ]);

        // Convert to CSV string, ensuring proper CSV escaping
        const csvString = csvData
            .map(row =>
                row
                    .map(cell => {
                        const stringCell = String(cell);
                        if (
                            stringCell.includes(',') ||
                            stringCell.includes('\n') ||
                            stringCell.includes('"') ||
                            stringCell.trim() === ''
                        ) {
                            return `"${stringCell.replace(/"/g, '""')}"`;
                        }
                        return stringCell;
                    })
                    .join(',')
            )
            .join('\n');

        // Set headers for CSV download
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=${employee.name.replace(
                / /g,
                '_'
            )}_attendance_${start.format('YYYY-MM-DD')}_to_${end.format(
                'YYYY-MM-DD'
            )}.csv`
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

// Update a timesheet entry
router.put('/employee/:employeeId/timesheet/:timesheetId', async (req, res) => {
    try {
        const { employeeId, timesheetId } = req.params;
        const updateData = req.body;

        console.log(
            'Received update request for:',
            'Employee ID:',
            employeeId,
            'Timesheet ID:',
            timesheetId,
            'Update Data:',
            updateData
        );
        // Validate timesheetId as a valid ObjectId
        if (!mongoose.Types.ObjectId.isValid(timesheetId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Timesheet ID format.'
            });
        }

        // Verify employee exists
        const employeeCheck = await Employee.findOne({ _id: employeeId });
        if (!employeeCheck) {
            console.log('Employee not found during pre-check:', employeeId);
            return res.status(404).json({
                success: false,
                message:
                    'Employee not found before attempting timesheet update.'
            });
        }

        // Verify timesheet exists within the employee
        const timesheetExists = employeeCheck.timesheets.id(timesheetId);
        if (!timesheetExists) {
            console.log(
                'Timesheet not found for employee:',
                employeeId,
                'Timesheet ID:',
                timesheetId
            );
            return res.status(404).json({
                success: false,
                message: 'Timesheet entry not found for this employee.'
            });
        }

        const employee = await Employee.findOneAndUpdate(
            { _id: employeeId, 'timesheets._id': timesheetId },
            { $set: { 'timesheets.$': updateData } },
            { new: true, runValidators: true }
        );

        console.log(
            'Result of findOneAndUpdate (employee variable):',
            employee
        );

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee or timesheet entry not found'
            });
        }

        res.json({
            success: true,
            message: 'Timesheet entry updated successfully',
            data: employee.timesheets.id(timesheetId)
        });
    } catch (error) {
        console.error('Update Timesheet Entry Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating timesheet entry'
        });
    }
});

// Delete a timesheet entry
router.delete(
    '/employee/:employeeId/timesheet/:timesheetId',
    async (req, res) => {
        try {
            const { employeeId, timesheetId } = req.params;

            // Validate timesheetId as a valid ObjectId
            if (!mongoose.Types.ObjectId.isValid(timesheetId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Timesheet ID format.'
                });
            }

            const employee = await Employee.findOneAndUpdate(
                { employeeId },
                { $pull: { timesheets: { _id: timesheetId } } },
                { new: true }
            );

            if (!employee) {
                return res.status(404).json({
                    success: false,
                    message: 'Employee or timesheet entry not found'
                });
            }

            res.json({
                success: true,
                message: 'Timesheet entry deleted successfully'
            });
        } catch (error) {
            console.error('Delete Timesheet Entry Error:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting timesheet entry'
            });
        }
    }
);

module.exports = router;
