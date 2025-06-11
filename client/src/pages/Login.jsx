import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import moment from 'moment';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    getCheckRegistration,
    getFetchEmployeeData,
    postHandleCheckIn,
    postHandleCheckOut,
    postHandleLoginAdmin
} from '../utils/apiCall';
import ShowDialogModal from '../components/ShowDialogModal';

const URL = import.meta.env.VITE_API_URL;
// const URL = 'https://att-emp.onrender.com';
// const URL = 'http://localhost:5000';
console.log('login.jsx url  == ', URL);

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
    const [attendanceData, setAttendanceData] = useState([]);

    console.log('attendanceData == ', attendanceData);
    console.log('employeeData == ', employeeData);

    const checkRegistration = async () => {
        if (formData.employeeId.trim()) {
            try {
                const response = await getCheckRegistration(formData);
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

    useEffect(() => {
        checkRegistration();

        const timeoutId = setTimeout(checkRegistration, 500);
        return () => clearTimeout(timeoutId);
    }, [formData.employeeId, isCheckedIn]);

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
            const response = await getFetchEmployeeData(employeeId);
            if (response.data.success) {
                console.log('fetchemployeedata === ', response);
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
            const response = await postHandleLoginAdmin(formData);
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
                window.location.href = '/admin-page';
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
            const response = await postHandleCheckIn(formData);

            console.log('Check-in response :==== ', response);

            if (response.data.success) {
                toast.success('Check-in successful!');
                await fetchEmployeeData(formData.employeeId.trim());
                setShowDialog(true);
                setIsLoading(false);
                checkRegistration();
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
            const response = await postHandleCheckOut(formData);

            console.log('Check-out response : ', response);

            if (response.data.success) {
                toast.success('Check-out successful!');
                await fetchEmployeeData(formData.employeeId.trim());
                setShowDialog(true);
                setIsLoading(false);
                checkRegistration();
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
        if (!Array.isArray(attendance)) return '0.00';
        return attendance
            .slice(-14)
            .reduce((sum, day) => sum + (day.hours || 0), 0)
            .toFixed(2);
    };

    const handleCloseDialog = () => {
        setShowDialog(false);
        navigate('/');
    };

    // const calculateTotalHours = () => {
    //     if (!employeeData || !employeeData.timesheets) return '0.00';
    //     return employeeData.timesheets
    //         .reduce((sum, day) => sum + (day.hours || 0), 0)
    //         .toFixed(2);
    // };

    // const todayTimesheet = employeeData?.timesheets.find(ts =>
    //     moment(ts.date).isSame(moment(), 'day')
    // );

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
                                placeholder="Enter Employee Name"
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
                                placeholder="Enter Employee ID"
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
                                    {isLoading && !isCheckedIn
                                        ? 'Processing...'
                                        : 'Check In'}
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
                                    {isLoading && isCheckedIn
                                        ? 'Processing...'
                                        : 'Check Out'}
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

                    {/* show mobile dialog ==============================  */}
                    <ShowDialogModal
                        employeeData={employeeData}
                        showDialog={showDialog}
                        setShowDialog={setShowDialog}
                        attendanceData={attendanceData}
                        calculateTotalHours={calculateTotalHours}
                        handleCloseDialog={handleCloseDialog}
                    />
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Login;
