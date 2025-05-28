import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from '../components/Header';
import Footer from '../components/Footer';

const URL = import.meta.env.VITE_API_URL;

const Login = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        employeeId: ''
    });
    const [isRegistered, setIsRegistered] = useState(false);

    useEffect(() => {
        const checkRegistration = async () => {
            if (formData.employeeId.trim()) {
                try {
                    const response = await axios.get(
                        `${URL}/api/auth/check-registration/${formData.employeeId.trim()}`
                    );
                    setIsRegistered(response.data.isRegistered);
                } catch (error) {
                    console.error('Registration check error:', error);
                }
            }
        };

        const timeoutId = setTimeout(checkRegistration, 500);
        return () => clearTimeout(timeoutId);
    }, [formData.employeeId]);

    const handleChange = e => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleLoginAdmin = async () => {
        if (!formData.employeeId.trim()) {
            toast.error('Please enter your Employee ID');
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post(`${URL}/api/auth/login/admin`, {
                employeeId: formData.employeeId.trim()
            });

            if (response.data.success) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem(
                    'user',
                    JSON.stringify({
                        name: response.data.admin.name,
                        employeeId: response.data.admin.employeeId,
                        role: 'admin'
                    })
                );

                toast.success('Login successful!');
                navigate('/admin-dashboard');
            }
        } catch (error) {
            console.error('Admin login error:', error);
            toast.error(
                error.response?.data?.message ||
                    'Login failed. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-2  sm:px-6 lg:px-8">
            <Header />
            <div className=" bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col justify-center items-center py-2 px-4">
                <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 space-y-6">
                    <h2 className="text-center text-2xl font-bold text-blue-800">
                        Admin Login Portal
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

                        {isRegistered ? (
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
            </div>

            <Footer />
        </div>
    );
};

export default Login;
