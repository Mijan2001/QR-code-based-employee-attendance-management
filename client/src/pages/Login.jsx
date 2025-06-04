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
    const [isCheckedIn, setIsCheckedIn] = useState(false);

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

                    if (response.data.isRegistered && !response.data.isAdmin) {
                        // Automatically fetch employee data if registered and not admin
                        await fetchEmployeeData(formData.employeeId.trim());
                    }
                } catch (error) {
                    console.error('Registration check error:', error);
                }
            }
        };

        const timeoutId = setTimeout(checkRegistration, 500);
        return () => clearTimeout(timeoutId);
    }, [formData.employeeId]);

    useEffect(() => {
        console.log('--- useEffect [employeeData] triggered ---');
        console.log('Current employeeData:', employeeData);

        if (employeeData && employeeData.timesheets) {
            const today = moment().format('YYYY-MM-DD');
            const todayTimesheet = employeeData.timesheets.find(
                timesheet => timesheet.date === today
            );

            console.log("Today's timesheet:", todayTimesheet);

            if (todayTimesheet) {
                const hasActiveCheckIn =
                    todayTimesheet.checkIn.length >
                    todayTimesheet.checkOut.length;
                setIsCheckedIn(hasActiveCheckIn);
                console.log(
                    `Check In Length: ${todayTimesheet.checkIn.length}, Check Out Length: ${todayTimesheet.checkOut.length}`
                );
                console.log('Is Checked In (calculated):', hasActiveCheckIn);
            } else {
                setIsCheckedIn(false);
                console.log(
                    'No timesheet found for today. Is Checked In: false'
                );
            }
        } else {
            setIsCheckedIn(false);
            console.log(
                'employeeData or timesheets are null/empty. Is Checked In: false'
            );
        }
    }, [employeeData]);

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
                sessionStorage.setItem('token', response.data.token);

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
        if (!formData.employeeId.trim() || !formData.name.trim()) {
            toast.error('Please enter your Name and Employee ID');
            return;
        }

        setIsLoading(true);
        try {
            const response = await api.post('/api/auth/check-in', {
                name: formData.name,
                employeeId: formData.employeeId.trim()
            });

            console.log('Check-in response : ', response);

            if (response.data.success) {
                toast.success('Check-in successful!');
                await fetchEmployeeData(formData.employeeId.trim());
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
        if (!formData.employeeId.trim() || !formData.name.trim()) {
            toast.error('Please enter your Name and Employee ID');
            return;
        }

        setIsLoading(true);
        try {
            const response = await api.post('/api/auth/check-out', {
                name: formData.name,
                employeeId: formData.employeeId.trim()
            });

            console.log('Check-out response : ', response);

            if (response.data.success) {
                toast.success('Check-out successful!');
                await fetchEmployeeData(formData.employeeId.trim());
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

    const calculateTotalHours = () => {
        if (!employeeData || !employeeData.timesheets) return '0.00';
        return employeeData.timesheets
            .reduce((sum, day) => sum + (day.hours || 0), 0)
            .toFixed(2);
    };

    const todayTimesheet = employeeData?.timesheets.find(ts =>
        moment(ts.date).isSame(moment(), 'day')
    );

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
                                    disabled={isLoading || isCheckedIn}
                                    className={`w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition disabled:opacity-50 ${
                                        isCheckedIn
                                            ? 'bg-gray-400 cursor-not-allowed'
                                            : ''
                                    }`}
                                >
                                    {isLoading ? 'Processing...' : 'Check In'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCheckOut}
                                    disabled={isLoading || !isCheckedIn}
                                    className={`w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition disabled:opacity-50 ${
                                        !isCheckedIn
                                            ? 'bg-gray-400 cursor-not-allowed'
                                            : ''
                                    }`}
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
                            className="font-medium text-blue-600 hover:text-blue-500"
                            type="button"
                        >
                            Register
                        </button>
                    </p>

                    {showDialog && employeeData && (
                        <div className="mt-6 bg-blue-50 p-4 rounded-md shadow-inner">
                            <h3 className="text-lg font-semibold text-blue-800 mb-2">
                                Attendance Summary for {employeeData.name}
                            </h3>
                            <p className="text-sm text-blue-700">
                                Employee ID: {employeeData.employeeId}
                            </p>
                            {todayTimesheet && (
                                <div className="mt-2 text-sm text-blue-700">
                                    <p>Date: {todayTimesheet.date}</p>
                                    {todayTimesheet.checkIn.map(
                                        (checkInTime, index) => (
                                            <p key={index}>
                                                Check In: {checkInTime}
                                                {todayTimesheet.checkOut[
                                                    index
                                                ] &&
                                                    ` | Check Out: ${todayTimesheet.checkOut[index]}`}
                                            </p>
                                        )
                                    )}
                                    {todayTimesheet.hours > 0 && (
                                        <p>
                                            Total Hours for Today:{' '}
                                            {todayTimesheet.hours}
                                        </p>
                                    )}
                                </div>
                            )}
                            <p className="text-sm text-blue-700 mt-2">
                                Total hours (all timesheets):{' '}
                                <span className="font-bold">
                                    {calculateTotalHours()}
                                </span>
                            </p>
                            <button
                                onClick={() => setShowDialog(false)}
                                className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                            >
                                Close
                            </button>
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Login;
