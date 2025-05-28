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

const App = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user'));
        console.log('token,user : ', token, user);
        if (token && user) {
            setIsAuthenticated(true);
            setUserRole(user.role);
        }
        setIsLoading(false);
    }, []);

    console.log('App.jsx authenticated = ', isAuthenticated);
    console.log('App.jsx userRole = ', userRole);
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
                    {/* {isAuthenticated && (
                        <Navbar
                            isAuthenticated={isAuthenticated}
                            userRole={userRole}
                        />
                    )} */}
                    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                        <Routes>
                            {/* Home route is always accessible */}
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />

                            {/* Login routes */}
                            {/* <Route
                                path="/login"
                                element={
                                    isAuthenticated ? (
                                        <Login />
                                    ) : (
                                        <Navigate to="/" replace />
                                    )
                                }
                            /> */}
                            <Route
                                path="/login-admin"
                                element={
                                    isAuthenticated ? (
                                        <Navigate
                                            to="/admin-dashboard"
                                            replace
                                        />
                                    ) : (
                                        <LoginAdmin />
                                    )
                                }
                            />

                            {/* Register route */}
                            <Route path="/register" element={<Register />} />

                            {/* Admin dashboard - protected route */}
                            {/* <Route
                                path="/admin-dashboard"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminDashboard />
                                    </ProtectedRoute>
                                }
                            /> */}
                            <Route
                                path="/admin-dashboard"
                                element={<AdminDashboard />}
                            />
                        </Routes>
                    </div>
                </div>
            </Router>
        </div>
    );
};

export default App;
