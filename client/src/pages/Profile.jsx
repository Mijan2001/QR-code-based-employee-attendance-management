import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';

const URL = import.meta.env.VITE_API_URL;

console.log('url : ', URL);

const Profile = () => {
    const [employee, setEmployee] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [dailyAttendance, setDailyAttendance] = useState([]);
    const [chartData, setChartData] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        fetchEmployeeData();
    }, [navigate]);

    const fetchEmployeeData = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) {
                toast.error('Please login first');
                navigate('/login');
                return;
            }

            const response = await axios.get(
                `${URL}/api/attendance/employee/${user.employeeId}`
            );

            if (response.data.success) {
                const employeeData = response.data.data;
                setEmployee({
                    name: employeeData.name,
                    employeeId: employeeData.employeeId,
                    email: employeeData.email
                });

                // Process attendance data
                const attendanceData = employeeData.attendance.map(record => ({
                    date: record.date,
                    checkIn: record.checkIn,
                    checkOut: record.checkOut,
                    hours: record.hours
                }));

                setDailyAttendance(attendanceData);
                processChartData(attendanceData);
                setIsLoading(false);
            }
        } catch (error) {
            console.error('Error fetching employee data:', error);
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                toast.error('Session expired. Please login again.');
                navigate('/login');
            } else {
                toast.error('Error fetching employee data');
            }
            setIsLoading(false);
        }
    };

    const processChartData = attendance => {
        const last14Days = attendance.slice(-14).map(record => ({
            date: moment(record.date).format('MMM DD'),
            hours: record.hours || 0
        }));
        setChartData(last14Days);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!employee) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">
                        No Profile Found
                    </h2>
                    <p className="text-gray-600">
                        Please login to view your profile
                    </p>
                </div>
            </div>
        );
    }

    // Calculate total hours for the last 13 days
    const totalHours = dailyAttendance
        .slice(-13)
        .reduce((sum, day) => sum + (day.hours || 0), 0);

    return (
        <div className="min-h-screen bg-gray-100 py-8">
            <div className="max-w-7xl mx-auto px-4">
                {/* Employee Details */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <h1 className="text-2xl font-bold text-gray-800 mb-4">
                        Employee Details
                    </h1>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <p className="text-sm text-gray-600">Name</p>
                            <p className="text-lg font-semibold">
                                {employee.name}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Employee ID</p>
                            <p className="text-lg font-semibold">
                                {employee.employeeId}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Email</p>
                            <p className="text-lg font-semibold">
                                {employee.email}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Working Hours Chart */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-6">
                        Working Hours (Last 14 Days)
                    </h2>
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis
                                    label={{
                                        value: 'Hours',
                                        angle: -90,
                                        position: 'insideLeft'
                                    }}
                                />
                                <Tooltip />
                                <Bar dataKey="hours" fill="#3B82F6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Attendance Table */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-6">
                        Attendance Records
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead>
                                <tr className="bg-gray-50">
                                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                                        Date
                                    </th>
                                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                                        Check In
                                    </th>
                                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                                        Check Out
                                    </th>
                                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                                        Hours
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {dailyAttendance.map((day, index) => (
                                    <tr
                                        key={index}
                                        className="hover:bg-gray-50"
                                    >
                                        <td className="py-3 px-4 text-sm text-gray-900">
                                            {moment(day.date).format(
                                                'YYYY-MM-DD'
                                            )}
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-900">
                                            {day.checkIn || '-'}
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-900">
                                            {day.checkOut || '-'}
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-900">
                                            {day.hours
                                                ? `${day.hours.toFixed(2)}h`
                                                : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr className="bg-gray-50">
                                    <td
                                        colSpan="3"
                                        className="py-3 px-4 text-right text-sm font-semibold text-gray-600"
                                    >
                                        Total Hours (Last 13 Days):
                                    </td>
                                    <td className="py-3 px-4 text-sm font-semibold text-gray-900">
                                        {totalHours.toFixed(2)}h
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
