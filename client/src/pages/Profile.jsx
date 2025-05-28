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
// Create axios instance with default config
const api = axios.create({
    // baseURL: 'https://att-emp.onrender.com',
    baseURL: URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add request interceptor to add token to requests
api.interceptors.request.use(
    config => {
        const token = sessionStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

const Profile = () => {
    const [employee, setEmployee] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [dailyAttendance, setDailyAttendance] = useState([]);
    const [chartData, setChartData] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const token = sessionStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        fetchEmployeeData();
    }, [navigate]);

    const fetchEmployeeData = async () => {
        try {
            const user = JSON.parse(sessionStorage.getItem('user'));
            if (!user) {
                toast.error('Please login first');
                navigate('/login');
                return;
            }

            const response = await api.get(
                `/api/attendance/employee/${user.employeeId}`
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
                sessionStorage.removeItem('token');
                sessionStorage.removeItem('user');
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
        <div className="min-h-screen bg-gray-100 p-4">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h1 className="text-2xl font-bold text-gray-800 mb-4">
                        Employee Profile
                    </h1>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-gray-600">Name</p>
                            <p className="font-semibold">{employee.name}</p>
                        </div>
                        <div>
                            <p className="text-gray-600">Employee ID</p>
                            <p className="font-semibold">
                                {employee.employeeId}
                            </p>
                        </div>
                        <div>
                            <p className="text-gray-600">Email</p>
                            <p className="font-semibold">{employee.email}</p>
                        </div>
                        <div>
                            <p className="text-gray-600">
                                Total Hours (Last 13 Days)
                            </p>
                            <p className="font-semibold">
                                {totalHours.toFixed(2)} hours
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">
                        Attendance History
                    </h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Bar
                                    dataKey="hours"
                                    fill="#3B82F6"
                                    name="Hours"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
