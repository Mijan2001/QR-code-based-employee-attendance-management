import React, { useState, useEffect } from 'react';
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import LoginAdmin from './pages/LoginAdmin';
import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
    baseURL: 'https://att-emp.onrender.com',
    // baseURL: 'http://localhost:5000',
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

const App = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const token = sessionStorage.getItem('token');
            const user = JSON.parse(sessionStorage.getItem('user'));

            if (token && user) {
                try {
                    // Verify token with backend
                    const response = await api.get('/api/auth/verify-token');
                    if (response.data.success) {
                        setIsAuthenticated(true);
                        setUserRole(user.role);
                    } else {
                        // Clear invalid session
                        sessionStorage.removeItem('token');
                        sessionStorage.removeItem('user');
                        setIsAuthenticated(false);
                        setUserRole(null);
                    }
                } catch (error) {
                    // Clear invalid session
                    sessionStorage.removeItem('token');
                    sessionStorage.removeItem('user');
                    setIsAuthenticated(false);
                    setUserRole(null);
                }
            }
            setIsLoading(false);
        };

        checkAuth();
    }, []);

    const ProtectedRoute = ({ children, allowedRoles }) => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            );
        }

        if (!isAuthenticated) {
            return <Navigate to="/login" replace />;
        }

        if (allowedRoles && !allowedRoles.includes(userRole)) {
            return <Navigate to="/" replace />;
        }

        return children;
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div>
            <Router>
                <div className="min-h-screen bg-gray-100">
                    <Toaster position="top-center" />
                    {isAuthenticated && (
                        <Navbar
                            isAuthenticated={isAuthenticated}
                            userRole={userRole}
                        />
                    )}
                    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                        <Routes>
                            {/* Public routes */}
                            <Route path="/" element={<Home />} />
                            <Route
                                path="/login"
                                element={
                                    isAuthenticated ? (
                                        <Navigate
                                            to={
                                                userRole === 'admin'
                                                    ? '/admin-dashboard'
                                                    : '/login'
                                            }
                                            replace
                                        />
                                    ) : (
                                        <Login />
                                    )
                                }
                            />
                            <Route
                                path="/register"
                                element={
                                    isAuthenticated ? (
                                        <Navigate to="/login" replace />
                                    ) : (
                                        <Register />
                                    )
                                }
                            />

                            {/* Protected routes */}
                            <Route
                                path="/admin-dashboard"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminDashboard />
                                    </ProtectedRoute>
                                }
                            />
                        </Routes>
                    </div>
                </div>
            </Router>
        </div>
    );
};

export default App;
