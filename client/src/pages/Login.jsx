import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import moment from 'moment';
import Header from '../components/Header';
import Footer from '../components/Footer';

const URL = import.meta.env.VITE_API_URL;
// const URL = 'https://att-emp.onrender.com';
// const URL = 'http://localhost:5000';
console.log('login.jsx url  == ', URL);

// Create axios instance with default config
const api = axios.create({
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

const Login = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        employeeId: ''
    });
    const [isRegistered, setIsRegistered] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [showDialog, setShowDialog] = useState(false);
    const [employeeData, setEmployeeData] = useState(null);
    const [attendanceData, setAttendanceData] = useState([]);

    useEffect(() => {
        const checkRegistration = async () => {
            if (formData.employeeId.trim()) {
                try {
                    const response = await api.get(
                        `/api/auth/check-registration/${formData.employeeId.trim()}`
                    );
                    // console.log('login.jsx response : ', response.json());
                    setIsRegistered(response.data.isRegistered);
                    setIsAdmin(response.data.isAdmin);
                } catch (error) {
                    console.error('Registration check error:', error);
                }
            }
        };

        const timeoutId = setTimeout(checkRegistration, 500);
        return () => clearTimeout(timeoutId);
    }, [formData.employeeId]);

    console.log('login.jsx isRegistered = ', isRegistered);
    console.log('login.jsx isAdmin = ', isAdmin);
    console.log('login.jsx employeeData = ', employeeData);

    const handleChange = e => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const fetchEmployeeData = async employeeId => {
        try {
            const response = await api.get(
                `/api/attendance/employee/${employeeId}`
            );
            if (response.data.success) {
                setEmployeeData(response.data.data);
                setAttendanceData(response.data.data.attendance);
            }
        } catch (error) {
            console.error('Error fetching employee data:', error);
        }
    };

    // for admin login =====================
    const handleLoginAdmin = async () => {
        if (!formData.employeeId.trim()) {
            toast.error('Please enter your Employee ID');
            return;
        }

        setIsLoading(true);
        try {
            const response = await api.post('/api/auth/login/admin', {
                employeeId: formData.employeeId.trim()
            });
            console.log('Login.jsx check admin : ', response);

            if (response.data.success) {
                // Store token in sessionStorage instead of localStorage
                sessionStorage.setItem('token', response.data.token);

                // Store user data in sessionStorage with isAdmin status
                sessionStorage.setItem(
                    'user',
                    JSON.stringify({
                        name: response.data.admin.name,
                        employeeId: response.data.admin.employeeId,
                        role: 'admin',
                        isAdmin: true
                    })
                );

                toast.success('Admin Login successful!');
                // Force a page reload to ensure proper state update
                window.location.href = '/admin-dashboard';
            }
        } catch (error) {
            console.error('Admin login error:', error);
            if (error.response?.status === 403) {
                toast.error(
                    'Admin access not verified. Please contact administrator.'
                );
            } else {
                toast.error(
                    error.response?.data?.message ||
                        'Login failed. Please try again.'
                );
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleCheckIn = async () => {
        if (!formData.employeeId.trim()) {
            toast.error('Please enter your Employee ID');
            return;
        }

        setIsLoading(true);
        try {
            const response = await api.post('/api/attendance/check-in', {
                name: formData.name,
                employeeId: formData.employeeId.trim()
            });

            console.log('login.jsx response : ', response);

            if (response.data.success) {
                // Store token in sessionStorage
                sessionStorage.setItem('token', response.data.token);

                // Store user data in sessionStorage
                sessionStorage.setItem(
                    'user',
                    JSON.stringify({
                        name: formData.name,
                        employeeId: formData.employeeId.trim(),
                        role: 'employee'
                    })
                );

                toast.success('Check-in successful!');
                await fetchEmployeeData(formData.employeeId.trim());
                setFormData({
                    name: '',
                    employeeId: ''
                });
                setShowDialog(true);
            }
        } catch (error) {
            console.error('Check-in error:', error);
            toast.error(
                error.response?.data?.message ||
                    'Check-in failed. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleCheckOut = async () => {
        if (!formData.employeeId.trim()) {
            toast.error('Please enter your Employee ID');
            return;
        }

        setIsLoading(true);
        try {
            const response = await api.post('/api/attendance/check-out', {
                name: formData.name,
                employeeId: formData.employeeId.trim()
            });

            if (response.data.success) {
                // Store token in sessionStorage
                sessionStorage.setItem('token', response.data.token);

                // Store user data in sessionStorage
                sessionStorage.setItem(
                    'user',
                    JSON.stringify({
                        name: formData.name,
                        employeeId: formData.employeeId.trim(),
                        role: 'employee'
                    })
                );

                toast.success('Check-out successful!');
                await fetchEmployeeData(formData.employeeId.trim());
                setFormData({
                    name: '',
                    employeeId: ''
                });
                setShowDialog(true);
            }
        } catch (error) {
            console.error('Check-out error:', error);
            toast.error(
                error.response?.data?.message ||
                    'Check-out failed. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    const calculateTotalHours = attendance => {
        return attendance
            .slice(-14)
            .reduce((sum, day) => sum + (day.hours || 0), 0)
            .toFixed(2);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-2  sm:px-6 lg:px-8">
            <Header />
            <div className=" bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col justify-center items-center py-2 px-4">
                <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 space-y-6">
                    <h2 className="text-center text-2xl font-bold text-blue-800">
                        Employee Portal
                    </h2>

                    <form
                        onSubmit={e => e.preventDefault()}
                        className="space-y-4"
                    >
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Name
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                className="mt-1 w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                placeholder="John Doe"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="employeeId"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Employee ID
                            </label>
                            <input
                                id="employeeId"
                                name="employeeId"
                                type="text"
                                required
                                value={formData.employeeId}
                                onChange={handleChange}
                                className="mt-1 w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                placeholder="EMP12345"
                            />
                        </div>

                        {isAdmin ? (
                            <div className="space-y-3 pt-2">
                                <button
                                    type="button"
                                    onClick={handleLoginAdmin}
                                    disabled={isLoading}
                                    className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition disabled:opacity-50"
                                >
                                    {isLoading
                                        ? 'Processing...'
                                        : 'Admin Login'}
                                </button>
                            </div>
                        ) : isRegistered ? (
                            <div className="space-y-3 pt-2">
                                <button
                                    type="button"
                                    onClick={handleCheckIn}
                                    disabled={isLoading}
                                    className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition disabled:opacity-50"
                                >
                                    {isLoading ? 'Processing...' : 'Check In'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCheckOut}
                                    disabled={isLoading}
                                    className="w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition disabled:opacity-50"
                                >
                                    {isLoading ? 'Processing...' : 'Check Out'}
                                </button>
                            </div>
                        ) : (
                            <p className="text-center text-sm text-gray-600">
                                Please register first to use the attendance
                                system.
                            </p>
                        )}
                    </form>

                    <p className="text-center text-sm text-gray-600">
                        Don't have an account?{' '}
                        <button
                            onClick={() => navigate('/register')}
                            className="text-blue-600 font-semibold hover:underline"
                        >
                            Register
                        </button>
                    </p>
                </div>

                {/* Attendance Dialog */}
                {showDialog && employeeData && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50 px-4">
                        <div className="bg-white max-h-[90vh] overflow-y-auto w-full max-w-md p-5 rounded-lg shadow-xl space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-gray-800">
                                    Attendance Info
                                </h3>
                                <button
                                    onClick={() => setShowDialog(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="space-y-2 text-sm text-gray-700">
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <strong>Name:</strong>{' '}
                                        {employeeData.name}
                                    </div>
                                    <div>
                                        <strong>ID:</strong>{' '}
                                        {employeeData.employeeId}
                                    </div>
                                    <div>
                                        <strong>Email:</strong>{' '}
                                        {employeeData.email}
                                    </div>
                                    <div>
                                        <strong>Last 14 Days:</strong>{' '}
                                        {calculateTotalHours(attendanceData)}{' '}
                                        hours
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-medium text-gray-800 mb-2">
                                    Recent Attendance
                                </h4>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs border border-gray-200">
                                        <thead className="bg-gray-100 text-gray-700">
                                            <tr>
                                                <th className="p-2">Date</th>
                                                <th className="p-2">
                                                    Check In
                                                </th>
                                                <th className="p-2">
                                                    Check Out
                                                </th>
                                                <th className="p-2">Hours</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y text-center">
                                            {attendanceData
                                                .slice(-14)
                                                .map((record, index) => (
                                                    <tr key={index}>
                                                        <td className="p-2">
                                                            {moment(
                                                                record.date
                                                            ).format(
                                                                'YYYY-MM-DD'
                                                            )}
                                                        </td>
                                                        <td className="p-2">
                                                            {record.checkIn ||
                                                                '-'}
                                                        </td>
                                                        <td className="p-2">
                                                            {record.checkOut ||
                                                                '-'}
                                                        </td>
                                                        <td className="p-2">
                                                            {record.hours
                                                                ? `${record.hours.toFixed(
                                                                      2
                                                                  )}h`
                                                                : '-'}
                                                        </td>
                                                    </tr>
                                                ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <Footer />
        </div>
    );
};

export default Login;
