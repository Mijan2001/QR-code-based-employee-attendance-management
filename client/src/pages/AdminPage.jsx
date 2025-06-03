import React, { useState, useEffect } from 'react';

import moment from 'moment';
import { toast } from 'react-toastify';
import Footer from './../components/Footer';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import Header from '../components/Header';
import Admin from '../components/Admin';
import EmployeeData from '../components/EmployeeData';
import { getCurrentWeekNumber } from '../utils/utils';
import {
    deleteHandleDeleteEmployee,
    getFetchDashboardData,
    getHandleExportCSV
} from '../utils/apiCall';

const URL = import.meta.env.VITE_API_URL;

console.log('url : ', URL);

const AdminPage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [exporting, setExporting] = useState(null);
    // const [startDate, setStartDate] = useState(
    //     moment().subtract(14, 'days').format('YYYY-MM-DD')
    // );
    // const [endDate, setEndDate] = useState(moment().format('YYYY-MM-DD'));
    const currentWeek = getCurrentWeekNumber();

    const [startWeek, setStartWeek] = useState(currentWeek - 1);
    const [endWeek, setEndWeek] = useState(currentWeek);
    const [hourlyRate, setHourlyRate] = useState(18.5);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    console.log('hourly rate == ', hourlyRate);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');

            const response = await getFetchDashboardData(
                startDate,
                endDate,
                token
            );
            setDashboardData(response.data.data);
            setError(null);
        } catch (err) {
            setError('Error fetching dashboard data');
            console.error('Dashboard Error:', err);
        } finally {
            setLoading(false);
        }
    };

    const generateDateRange = (start, end) => {
        const dates = [];
        let currentDate = moment(start);
        const endDate = moment(end);

        while (currentDate.isSameOrBefore(endDate, 'day')) {
            dates.push(currentDate.format('YYYY-MM-DD'));
            currentDate.add(1, 'day');
        }
        return dates;
    };

    useEffect(() => {
        fetchDashboardData();
        console.log('AdminPage.jsx dashboardData == ', dashboardData);
    }, []);

    const handleEmployeeSelect = employee => {
        // Generate all dates within the selected start and end date range
        const allDatesInPeriod = generateDateRange(startDate, endDate);
        console.log('allDatesInPeriod == ', allDatesInPeriod);

        // Create a map for quick lookup of existing timesheets
        const existingTimesheetsMap = new Map();
        (employee.timesheets || []).forEach(ts => {
            existingTimesheetsMap.set(moment(ts.date).format('YYYY-MM-DD'), ts);
        });

        // Merge existing timesheets with all dates in the period
        const mergedTimesheets = allDatesInPeriod
            .map(date => {
                const existing = existingTimesheetsMap.get(date);
                if (existing) {
                    return existing;
                } else {
                    // Create a blank timesheet entry for missing dates
                    return {
                        date: date,
                        day: moment(date).format('ddd').toUpperCase(),
                        checkIn: [],
                        checkOut: [],
                        hours: '',
                        weekend: '',
                        ph: '',
                        allow: '',
                        pl: '',
                        al: '',
                        comments: '',
                        _id: `temp-${date}` // Use a temporary ID for new entries
                    };
                }
            })
            .sort((a, b) => moment(a.date).diff(moment(b.date))); // Sort by date

        setSelectedEmployee({ ...employee, timesheets: mergedTimesheets });
    };

    const handleDeleteEmployee = async employeeId => {
        if (!window.confirm('Are you sure you want to delete this employee?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');

            await deleteHandleDeleteEmployee(employeeId, token);

            fetchDashboardData();
        } catch (err) {
            setError('Error deleting employee');
            console.error('Delete Error:', err);
        }
    };

    const handleExportCSV = async () => {
        try {
            if (!selectedEmployee) {
                toast.error(
                    'Please select an employee to export their attendance data.'
                );
                alert(
                    'Please select an employee to export their attendance data.'
                );
                return;
            }
            setExporting(true);
            const token = localStorage.getItem('token');

            const response = await getHandleExportCSV(
                selectedEmployee,
                startDate,
                endDate,
                token
            );
            // Create a download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute(
                'download',
                `attendance_${startDate}_to_${endDate}.csv`
            );
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            setError('Error exporting data');
            console.error('Export Error:', err);
        } finally {
            setExporting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center text-gray-600">Loading...</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
                <div className="max-w-7xl mx-auto">
                    <div className="text-red-500 bg-white p-4 rounded-lg shadow-md">
                        {error}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Header />

            <div className=" bg-gradient-to-br from-blue-50 to-indigo-50 py-4">
                <div className="max-w-9xl mx-auto">
                    <div className="bg-white rounded-xl p-6 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white shadow-lg">
                                <h3 className="text-lg font-semibold mb-2">
                                    Total Employees
                                </h3>
                                <p className="text-3xl font-bold">
                                    {dashboardData.summary.totalEmployees}
                                </p>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg px-2 py-6 mb-6">
                            <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                Total Working Hours Overview
                            </h2>
                            <div className="w-full overflow-x-auto">
                                <div className="h-80 min-w-[600px]">
                                    {' '}
                                    {/* Set minimum width to allow scrolling */}
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <BarChart
                                            data={
                                                dashboardData.totalHoursPerEmployee
                                            }
                                            margin={{
                                                top: 20,
                                                right: 30,
                                                left: 20,
                                                bottom: 5
                                            }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                stroke="#f0f0f0"
                                            />
                                            <XAxis
                                                dataKey="employeeId"
                                                stroke="#666"
                                                tick={{ fill: '#666' }}
                                                label={{
                                                    value: 'Employee ID',
                                                    position: 'insideBottom',
                                                    offset: -5,
                                                    style: { fill: '#666' }
                                                }}
                                            />
                                            <YAxis
                                                stroke="#666"
                                                tick={{ fill: '#666' }}
                                                label={{
                                                    value: 'Total Hours',
                                                    angle: -90,
                                                    position: 'insideLeft',
                                                    style: { fill: '#666' }
                                                }}
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: 'white',
                                                    borderRadius: '8px',
                                                    boxShadow:
                                                        '0 2px 4px rgba(0,0,0,0.1)'
                                                }}
                                                formatter={(
                                                    value,
                                                    name,
                                                    props
                                                ) => [
                                                    `${value} hours`,
                                                    `${props.payload.name} (${props.payload.employeeId})`
                                                ]}
                                            />
                                            <Legend />
                                            <Bar
                                                dataKey="totalHours"
                                                name="Total Hours"
                                                fill="#4F46E5"
                                                radius={[4, 4, 0, 0]}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                            <h1 className="text-3xl font-bold text-gray-800">
                                Admin Dashboard
                            </h1>
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex flex-wrap  gap-4 bg-white p-4 rounded-lg">
                                    <Admin
                                        startWeek={startWeek}
                                        setStartWeek={setStartWeek}
                                        endWeek={endWeek}
                                        setEndWeek={setEndWeek}
                                        startDate={startDate}
                                        setStartDate={setStartDate}
                                        endDate={endDate}
                                        setEndDate={setEndDate}
                                        hourlyRate={hourlyRate}
                                        setHourlyRate={setHourlyRate}
                                    />
                                    <div className="mb-4 items-center justify-center  gap-1 sm:gap-2 w-full sm:w-auto ">
                                        <label className="block font-medium text-gray-700 mb-3"></label>
                                        <br />

                                        <button
                                            onClick={handleExportCSV}
                                            disabled={exporting}
                                            className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 transition-all duration-200 shadow-md"
                                        >
                                            {exporting
                                                ? 'Exporting...'
                                                : 'Download CSV'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-2">
                            <div className="lg:col-span-1">
                                <div className="bg-white rounded-xl shadow-lg p-2">
                                    <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                        Employees
                                    </h2>
                                    <div className="space-y-2">
                                        {dashboardData.employees.map(
                                            employee => (
                                                <div
                                                    key={employee.id}
                                                    className={`p-2 rounded-md cursor-pointer flex justify-between items-center transition-all duration-300 shadow-md border 
        ${
            selectedEmployee?.id === employee.id
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 border-blue-700 text-white'
                : 'bg-blue-100 hover:bg-blue-200 active:bg-blue-300 border-blue-300 text-blue-900'
        }`}
                                                    onClick={() =>
                                                        handleEmployeeSelect(
                                                            employee
                                                        )
                                                    }
                                                >
                                                    <div>
                                                        <p
                                                            className={`text-xl font-bold ${
                                                                selectedEmployee?.id ===
                                                                employee.id
                                                                    ? 'text-white'
                                                                    : 'text-blue-900'
                                                            }`}
                                                        >
                                                            {employee.name}
                                                        </p>
                                                        <p
                                                            className={`text-lg font-semibold ${
                                                                selectedEmployee?.id ===
                                                                employee.id
                                                                    ? 'text-blue-100'
                                                                    : 'text-blue-800'
                                                            }`}
                                                        >
                                                            ID:{' '}
                                                            {
                                                                employee.employeeId
                                                            }
                                                        </p>
                                                    </div>

                                                    <button
                                                        onClick={e => {
                                                            e.stopPropagation();
                                                            handleDeleteEmployee(
                                                                employee.id
                                                            );
                                                        }}
                                                        className="flex items-center gap-2 px-2 py-1 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white rounded-md shadow-md transition-all duration-300"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-3">
                                {selectedEmployee ? (
                                    <EmployeeData
                                        employeeName={selectedEmployee?.name}
                                        employeeId={selectedEmployee?.id}
                                        startWeek={startWeek}
                                        endWeek={endWeek}
                                        startDate={startDate}
                                        employeeData={selectedEmployee}
                                        endDate={endDate}
                                        handleEmployeeSelect={
                                            handleEmployeeSelect
                                        }
                                        fetchDashboardData={fetchDashboardData}
                                    />
                                ) : (
                                    <div className="bg-white rounded-xl shadow-lg p-6 flex items-center justify-center h-64">
                                        <p className="text-gray-500 text-center">
                                            Select an employee to view their
                                            attendance details
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default AdminPage;
