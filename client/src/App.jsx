import React, { useState, useEffect } from 'react';
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
    useLocation
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import LoginAdmin from './pages/LoginAdmin';
import QrLoginValidate from './pages/QrLoginValidate';
import axios from 'axios';

import EmployeeData from './components/EmployeeData';
import AdminPage from './pages/AdminPage';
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

// Scroll to top on route change
const ScrollToTop = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return null;
};

const App = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRegistered, setIsRegistered] = useState(false);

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
                        setIsRegistered(true);
                    } else {
                        // Clear invalid session
                        sessionStorage.removeItem('token');
                        sessionStorage.removeItem('user');
                        setIsAuthenticated(false);
                        setUserRole(null);
                    }
                } catch (error) {
                    console.log(error);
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

    const PublicRoute = ({ children }) => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            );
        }

        // If user is already registered, redirect to login
        if (isRegistered) {
            return <Navigate to="/login" replace />;
        }

        return children;
    };

    const handleLogoutApp = () => {
        setIsAuthenticated(false);
        setUserRole(null);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <Router>
            <ScrollToTop />
            <div className="min-h-screen bg-gray-100">
                <Toaster position="top-center" />
                {isAuthenticated && (
                    <Navbar
                        isAuthenticated={isAuthenticated}
                        userRole={userRole}
                        onLogout={handleLogoutApp}
                    />
                )}
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <Routes>
                        {/* Public routes */}
                        <Route path="/" element={<Home />} />
                        {/* QR login validation route */}
                        {/* <Route path="/login" element={<Login />} /> */}
                        {/* Login route - protected to be accessed only via QR validation */}
                        <Route
                            path="/login"
                            element={
                                isAuthenticated ? (
                                    <Navigate
                                        to={
                                            userRole === 'admin'
                                                ? '/admin-page'
                                                : '/'
                                        }
                                        replace
                                    />
                                ) : (
                                    <Login />
                                    // (() => {
                                    //     const fromQR =
                                    //         sessionStorage.getItem('fromQR');
                                    //     if (fromQR === 'true') {
                                    //         sessionStorage.removeItem('fromQR'); // Clear flag after use
                                    //         return <Login />;
                                    //     } else {
                                    //         toast.error(
                                    //             'Please scan the QR code to access the login page.'
                                    //         );
                                    //         return <Navigate to="/" replace />;
                                    //     }
                                    // })()
                                )
                            }
                        />
                        {/* Register route - only accessible if not registered */}
                        <Route
                            path="/register"
                            element={
                                <PublicRoute>
                                    <Register />
                                </PublicRoute>
                            }
                        />
                        {/* Existing EmployeeData and AdminPage routes - ensure they are protected if needed */}
                        <Route
                            path="/employee-data"
                            element={
                                <ProtectedRoute>
                                    <EmployeeData />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin-page"
                            element={
                                <ProtectedRoute allowedRoles={['admin']}>
                                    <AdminPage />
                                </ProtectedRoute>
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
                        {/* Catch all route - redirect to home */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
};

export default App;
