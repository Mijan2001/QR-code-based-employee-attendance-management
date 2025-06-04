import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from '../components/Header';
import Footer from '../components/Footer';

const URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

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

const QrLoginValidate = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        employeeId: ''
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = e => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleValidationLogin = async () => {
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

            if (response.data.success) {
                sessionStorage.setItem('token', response.data.token);
                sessionStorage.setItem(
                    'user',
                    JSON.stringify({
                        name: response.data.user.name,
                        employeeId: response.data.user.employeeId,
                        role: response.data.user.role || 'employee'
                    })
                );
                toast.success('Validation successful! Redirecting to login.');
                navigate('/login'); // Redirect to /login page
            } else {
                toast.error(
                    'Your EmployeeId or Name is Invalid, Login Cannot be possible, Try again with Valid Information'
                );
                navigate('/'); // Redirect to home on failed login
            }
        } catch (error) {
            console.error('QR Login validation error:', error);
            toast.error(
                error.response?.data?.message ||
                    'Your EmployeeId or Name is Invalid, Login Cannot be possible, Try again with Valid Information'
            );
            navigate('/'); // Redirect to home on failed login
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-2 sm:px-6 lg:px-8">
            <Header />
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col justify-center items-center py-2 px-4">
                <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 space-y-6">
                    <h2 className="text-center text-2xl font-bold text-blue-800">
                        Employee Login Validation
                    </h2>

                    <form
                        onSubmit={e => e.preventDefault()}
                        className="space-y-4"
                    >
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-gray-700 text-left"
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
                                className="block text-sm font-medium text-gray-700 text-left"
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

                        <button
                            type="button"
                            onClick={handleValidationLogin}
                            disabled={isLoading}
                            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            {isLoading ? 'Validating...' : 'Validate & Proceed'}
                        </button>
                    </form>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default QrLoginValidate;
