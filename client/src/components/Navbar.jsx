import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUserCog, FaHome, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Navbar = ({ isAuthenticated, userRole, onLogout }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        if (onLogout) {
            onLogout();
        }
        toast.success('Logged out successfully!');
        navigate('/');
    };

    if (!isAuthenticated) return null;

    return (
        <nav className="bg-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link
                            to="/"
                            className="text-xl font-bold text-gray-800"
                        >
                            Employee Management
                        </Link>
                    </div>
                    <div className="flex items-center space-x-4">
                        {userRole === 'admin' ? (
                            <Link
                                to="/admin-page"
                                className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                            >
                                <FaUserCog className="mr-2" />
                                Admin Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    to="/"
                                    className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                >
                                    <FaHome className="mr-2" />
                                    Home
                                </Link>
                                <Link
                                    to="/profile"
                                    className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                >
                                    <FaUser className="mr-2" />
                                    Profile
                                </Link>
                            </>
                        )}
                        <button
                            onClick={handleLogout}
                            className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                            <FaSignOutAlt className="mr-2" />
                            Logout
                        </button>
                    </div>
                </div>
            </div>
            <ToastContainer />
        </nav>
    );
};

export default Navbar;
