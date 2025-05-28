import React, { useState, useEffect } from 'react';
import axios from 'axios';
import moment from 'moment';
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

const URL = import.meta.env.VITE_API_URL;
import Footer from './../components/Footer';

console.log('url : ', URL);

const AdminDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [startDate, setStartDate] = useState(
        moment().subtract(14, 'days').format('YYYY-MM-DD')
    );
    const [endDate, setEndDate] = useState(moment().format('YYYY-MM-DD'));
    const [exporting, setExporting] = useState(false);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${URL}/api/attendance/admin/all?startDate=${startDate}&endDate=${endDate}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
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

    useEffect(() => {
        fetchDashboardData();
    }, [startDate, endDate]);

    const handleEmployeeSelect = employee => {
        setSelectedEmployee(employee);
    };

    const handleDeleteEmployee = async employeeId => {
        if (!window.confirm('Are you sure you want to delete this employee?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${URL}/api/admin/employees/${employeeId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchDashboardData();
        } catch (err) {
            setError('Error deleting employee');
            console.error('Delete Error:', err);
        }
    };

    const handleExportCSV = async () => {
        try {
            setExporting(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${URL}/api/attendance/admin/export?startDate=${startDate}&endDate=${endDate}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    responseType: 'blob'
                }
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
                <div className="max-w-7xl mx-auto">
                    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                            <h1 className="text-3xl font-bold text-gray-800">
                                Admin Dashboard
                            </h1>
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex flex-wrap gap-4 bg-white p-4 rounded-lg shadow-sm ">
                                    {/* Start Date */}
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 w-full sm:w-auto">
                                        <label
                                            htmlFor="startDate"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Start Date
                                        </label>
                                        <input
                                            type="date"
                                            value={startDate}
                                            onChange={e =>
                                                setStartDate(e.target.value)
                                            }
                                            className="border rounded-md px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-auto"
                                        />
                                    </div>

                                    {/* End Date */}
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 w-full sm:w-auto">
                                        <label
                                            htmlFor="endDate"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            End Date
                                        </label>
                                        <input
                                            type="date"
                                            value={endDate}
                                            onChange={e =>
                                                setEndDate(e.target.value)
                                            }
                                            className="border rounded-md px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-auto"
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={handleExportCSV}
                                    disabled={exporting}
                                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 transition-all duration-200 shadow-md"
                                >
                                    {exporting
                                        ? 'Exporting...'
                                        : 'Download CSV'}
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white shadow-lg">
                                <h3 className="text-lg font-semibold mb-2">
                                    Total Employees
                                </h3>
                                <p className="text-3xl font-bold">
                                    {dashboardData.summary.totalEmployees}
                                </p>
                            </div>
                            <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl text-white shadow-lg">
                                <h3 className="text-lg font-semibold mb-2">
                                    Total Present
                                </h3>
                                <p className="text-3xl font-bold">
                                    {dashboardData.summary.totalPresent}
                                </p>
                            </div>
                            <div className="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-xl text-white shadow-lg">
                                <h3 className="text-lg font-semibold mb-2">
                                    Total Absent
                                </h3>
                                <p className="text-3xl font-bold">
                                    {dashboardData.summary.totalAbsent}
                                </p>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                            <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                Total Working Hours Overview
                            </h2>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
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
                                            formatter={(value, name, props) => [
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

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-1">
                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                        Employees
                                    </h2>
                                    <div className="space-y-4">
                                        {dashboardData.employees.map(
                                            employee => (
                                                <div
                                                    key={employee.id}
                                                    className={`p-5 rounded-xl cursor-pointer flex justify-between items-center transition-all duration-300 shadow-md border 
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
                                                            className={`text-lg font-semibold ${
                                                                selectedEmployee?.id ===
                                                                employee.id
                                                                    ? 'text-white'
                                                                    : 'text-blue-900'
                                                            }`}
                                                        >
                                                            {employee.name}
                                                        </p>
                                                        <p
                                                            className={`text-sm ${
                                                                selectedEmployee?.id ===
                                                                employee.id
                                                                    ? 'text-blue-100'
                                                                    : 'text-blue-800'
                                                            }`}
                                                        >
                                                            Employee ID:{' '}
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

                            <div className="lg:col-span-2">
                                {selectedEmployee ? (
                                    <div className="bg-white rounded-xl shadow-lg p-2">
                                        <h2 className="text-3xl text-center font-semibold mb-4 text-gray-800">
                                            {selectedEmployee.name}'s Attendance
                                        </h2>
                                        <div className="mb-6">
                                            <ResponsiveContainer
                                                width="100%"
                                                height={300}
                                            >
                                                <BarChart
                                                    data={
                                                        selectedEmployee.attendance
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
                                                        dataKey="date"
                                                        stroke="#666"
                                                        tick={{ fill: '#666' }}
                                                    />
                                                    <YAxis
                                                        stroke="#666"
                                                        tick={{ fill: '#666' }}
                                                        label={{
                                                            value: 'Hours',
                                                            angle: -90,
                                                            position:
                                                                'insideLeft',
                                                            style: {
                                                                fill: '#666'
                                                            }
                                                        }}
                                                    />
                                                    <Tooltip
                                                        contentStyle={{
                                                            backgroundColor:
                                                                'white',
                                                            borderRadius: '8px',
                                                            boxShadow:
                                                                '0 2px 4px rgba(0,0,0,0.1)'
                                                        }}
                                                    />
                                                    <Legend />
                                                    <Bar
                                                        dataKey="hours"
                                                        name="Working Hours"
                                                        fill="#4F46E5"
                                                        radius={[4, 4, 0, 0]}
                                                    />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>

                                        <div className="overflow-x-auto rounded-lg border border-gray-200">
                                            <table className="min-w-full divide-y divide-gray-200 rounded-lg overflow-hidden shadow-md bg-gradient-to-br from-white via-blue-50 to-white">
                                                <thead className="bg-gradient-to-r from-indigo-500 via-blue-600 to-indigo-500 text-white">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                                                            Date
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                                                            Check In
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                                                            Check Out
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                                                            Hours
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody className="divide-y divide-gray-200 bg-white">
                                                    {selectedEmployee.attendance.map(
                                                        record => (
                                                            <tr
                                                                key={
                                                                    record.date
                                                                }
                                                                className="hover:bg-blue-50 transition-colors duration-200"
                                                            >
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                                                    {
                                                                        record.date
                                                                    }
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                                                    {record.checkIn ||
                                                                        '-'}
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                                                    {record.checkOut ||
                                                                        '-'}
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-700">
                                                                    {record.hours.toFixed(
                                                                        2
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        )
                                                    )}

                                                    <tr className="bg-gradient-to-r from-blue-100 to-indigo-100 border-t border-blue-300">
                                                        <td
                                                            colSpan="3"
                                                            className="px-6 py-4 text-right text-sm font-semibold text-gray-700"
                                                        >
                                                            Total Hours:
                                                        </td>
                                                        <td className="px-6 py-4 text-sm font-bold text-indigo-700">
                                                            {selectedEmployee.totalHours.toFixed(
                                                                2
                                                            )}
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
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

export default AdminDashboard;
