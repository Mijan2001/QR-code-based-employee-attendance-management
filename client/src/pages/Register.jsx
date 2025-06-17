import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useEffect } from 'react';

const URL = import.meta.env.VITE_API_URL;
// Create axios instance with default config
const api = axios.create({
    // baseURL: 'https://att-emp.onrender.com',
    baseURL: URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

const Register = () => {
    const navigate = useNavigate();
    const [adminCount, setAdminCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('employee');
    const [formData, setFormData] = useState({
        name: '',
        employeeId: '',
        mobileNo: '',
        email: '',
        address: ''
    });

    const checkRegistrationForAdmin = async () => {
        try {
            const response = await api.get(
                '/api/auth/check-registration/admin'
            );
            console.log('login.jsx response : ', response);

            setAdminCount(response?.data?.count);
        } catch (error) {
            console.error('Registration check error:', error);
        }
    };

    useEffect(() => {
        checkRegistrationForAdmin();

        // setTimeout(checkRegistrationForAdmin, 500);
        // return () => clearTimeout(timeoutId);
    }, []);

    console.log('first isAdmin--', adminCount);

    const handleChange = e => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const validateForm = () => {
        if (!formData.name.trim()) {
            toast.error('Name is required');
            return false;
        }

        if (!formData.mobileNo.trim()) {
            toast.error('Mobile number is required');
            return false;
        }
        if (!formData.email.trim()) {
            toast.error('Email is required');
            return false;
        }
        if (
            !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)
        ) {
            toast.error('Please enter a valid email address');
            return false;
        }
        if (activeTab === 'admin' && !formData.address.trim()) {
            toast.error('Address is required for admin registration');
            return false;
        }
        return true;
    };

    const handleSubmit = async e => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        try {
            const endpoint =
                activeTab === 'employee'
                    ? '/api/auth/register/employee'
                    : '/api/auth/register/admin';

            const data = {
                name: formData.name.trim(),
                mobileNo: formData.mobileNo.trim(),
                email: formData.email.trim().toLowerCase(),
                address: formData.address.trim()
            };

            if (activeTab === 'employee') {
                data.employeeId = formData.employeeId.trim();
            }

            const response = await api.post(endpoint, data);

            if (response.data.success) {
                toast.success('Registration successful!');
                if (activeTab === 'admin') {
                    navigate('/login-admin');
                } else {
                    navigate('/login');
                }
            }
        } catch (error) {
            console.error('Registration error:', error);
            const errorMessage =
                error.response?.data?.message ||
                'Registration failed. Please try again.';
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-2  sm:px-6 lg:px-8">
            <Header />
            <div className="bg-gray-50 shadow-md flex flex-col justify-center py-2 px-2 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">
                        Register Account
                    </h2>
                </div>

                <div className="mt-2 sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="bg-white py-8 px-6 border-2 border-gray-300/80 shadow-lg sm:rounded-xl sm:px-10">
                        {/* Tabs */}
                        <div className="flex border-b mb-6">
                            {adminCount > 0 && (
                                <button
                                    className={`flex-1 py-3 text-center font-semibold transition-colors duration-300 ${
                                        activeTab === 'employee'
                                            ? 'border-b-4 border-blue-600 text-blue-600'
                                            : 'text-gray-400 hover:text-blue-500'
                                    }`}
                                    onClick={() => setActiveTab('employee')}
                                    type="button"
                                >
                                    Employee Register
                                </button>
                            )}

                            {adminCount == 0 && (
                                <button
                                    className={`flex-1 py-3 text-center font-semibold transition-colors duration-300 ${
                                        activeTab === 'admin'
                                            ? 'border-b-4 border-blue-600 text-blue-600'
                                            : 'text-gray-400 hover:text-blue-500'
                                    }`}
                                    onClick={() => setActiveTab('admin')}
                                    type="button"
                                >
                                    Admin Register
                                </button>
                            )}
                        </div>

                        <form className="space-y-2" onSubmit={handleSubmit}>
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
                                    placeholder="Enter your full name"
                                    className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            {adminCount > 0 && (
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
                                        placeholder="Enter your employee ID"
                                        className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="mobileNo"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Mobile No
                                </label>

                                <input
                                    id="mobileNo"
                                    name="mobileNo"
                                    type="text"
                                    required
                                    value={formData.mobileNo}
                                    onChange={handleChange}
                                    placeholder="Enter your mobile No"
                                    className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="address"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Address
                                </label>

                                <input
                                    id="address"
                                    name="address"
                                    type="text"
                                    required
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter your address"
                                    className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full flex justify-center py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                >
                                    {isLoading ? 'Registering...' : 'Register'}
                                </button>
                            </div>
                        </form>

                        <div className="mt-6 text-center text-sm text-gray-600">
                            Already have an account?{' '}
                            <button
                                onClick={() => navigate('/login')}
                                className="font-medium text-blue-600 hover:text-blue-500"
                                type="button"
                            >
                                Login
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Register;
