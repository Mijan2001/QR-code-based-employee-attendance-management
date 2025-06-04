import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FaUserCog,
    FaHome,
    FaUser,
    FaSignOutAlt,
    FaBars,
    FaTimes
} from 'react-icons/fa';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Navbar = ({ isAuthenticated, userRole, onLogout }) => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        if (onLogout) onLogout();
        toast.success('Logged out successfully!');
        navigate('/');
        setIsOpen(false); // close menu on logout
    };

    if (!isAuthenticated) return null;

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Brand Logo */}
                    <Link
                        to="/"
                        className="text-2xl font-bold text-indigo-600 hover:text-indigo-700 transition duration-300"
                    >
                        Employee<span className="text-gray-800">Hub</span>
                    </Link>

                    {/* Desktop Nav Links */}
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

                    {/* Mobile Hamburger Icon */}
                    <div className="md:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="text-gray-600 text-xl focus:outline-none"
                        >
                            {isOpen ? <FaTimes /> : <FaBars />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Dropdown Menu */}
            {isOpen && (
                <div className="md:hidden px-4 pb-4">
                    <div className="flex flex-col space-y-2">
                        {userRole === 'admin' ? (
                            <Link
                                to="/admin-page"
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-100 rounded-md"
                            >
                                <FaUserCog />
                                Admin Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    to="/"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-100 rounded-md"
                                >
                                    <FaHome />
                                    Home
                                </Link>
                                <Link
                                    to="/profile"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-100 rounded-md"
                                >
                                    <FaUser />
                                    Profile
                                </Link>
                            </>
                        )}
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-100 rounded-md"
                        >
                            <FaSignOutAlt />
                            Logout
                        </button>
                    </div>
                </div>
            )}

            <ToastContainer />
        </nav>
    );
};

export default Navbar;
