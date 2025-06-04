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
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex-shrink-0">
                        <Link
                            to="/"
                            className="text-2xl font-bold text-indigo-600 hover:text-indigo-700 transition duration-300"
                        >
                            Employee<span className="text-gray-800">Hub</span>
                        </Link>
                    </div>
                    <div className="hidden md:flex items-center space-x-6">
                        {userRole === 'admin' ? (
                            <Link
                                to="/admin-page"
                                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-white hover:bg-indigo-600 rounded-md transition duration-300 text-sm font-medium"
                            >
                                <FaUserCog />
                                Admin Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    to="/"
                                    className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-white hover:bg-indigo-600 rounded-md transition duration-300 text-sm font-medium"
                                >
                                    <FaHome />
                                    Home
                                </Link>
                                <Link
                                    to="/profile"
                                    className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-white hover:bg-indigo-600 rounded-md transition duration-300 text-sm font-medium"
                                >
                                    <FaUser />
                                    Profile
                                </Link>
                            </>
                        )}
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:text-white hover:bg-red-500 rounded-md transition duration-300 text-sm font-medium"
                        >
                            <FaSignOutAlt />
                            Logout
                        </button>
                    </div>

                    {/* Mobile Menu Placeholder (optional hamburger) */}
                    <div className="md:hidden">
                        {/* You can add a mobile menu toggle here if needed */}
                    </div>
                </div>
            </div>
            <ToastContainer />
        </nav>
    );
};

export default Navbar;
