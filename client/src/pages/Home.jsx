import React, { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

const URL = 'https://att-emp-cr78.vercel.app';

const Home = () => {
    const location = useLocation();
    const [showLoginButton, setShowLoginButton] = useState(false);
    const qrValue = `${URL}/?showLogin=true`; // Updated QR code URL

    useEffect(() => {
        // Check if the page was opened from QR code scan
        const isFromQR = location.search.includes('showLogin=true');
        setShowLoginButton(isFromQR);
    }, [location]);

    const handleGoToLogin = () => {
        window.location.href = `${URL}/login`;
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            <Header />

            <main className="flex-grow flex items-center justify-center px-4 py-6">
                <div className="bg-white w-full max-w-sm p-6 rounded-xl shadow-md text-center">
                    {/* Heading */}
                    <h1 className="text-xl font-semibold text-gray-800 mb-4">
                        Employee Management System
                    </h1>

                    {/* QR Code - Always visible */}
                    <div className="flex justify-center">
                        <QRCode
                            value={qrValue}
                            size={180}
                            style={{
                                height: 'auto',
                                maxWidth: '180px',
                                width: '100%'
                            }}
                            viewBox="0 0 256 256"
                        />
                    </div>

                    {showLoginButton ? (
                        // Show Login Button after QR scan
                        <div className="mt-6 space-y-4">
                            <p className="text-gray-600 text-md leading-relaxed">
                                Welcome to the Employee Portal
                            </p>
                            <button
                                onClick={handleGoToLogin}
                                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-300 ease-in-out transform hover:scale-105"
                            >
                                Go to Login
                            </button>
                        </div>
                    ) : (
                        // Show scan instructions
                        <p className="mt-4 text-gray-600 text-md leading-relaxed">
                            Scan this QR code with your mobile device to access
                            the login page
                        </p>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Home;
