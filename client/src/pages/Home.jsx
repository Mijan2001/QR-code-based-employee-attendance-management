import React from 'react';
import QRCode from 'react-qr-code';
import Header from '../components/Header';
import Footer from '../components/Footer';

const URL = 'https://att-emp-cr78.vercel.app';

const Home = () => {
    const qrValue = `${URL}/login`; // QR code now points to the validation page

    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            <Header />

            <main className="flex-grow flex items-center justify-center px-4 py-6">
                <div className="bg-white w-full max-w-sm p-6 rounded-xl shadow-md text-center">
                    <h1 className="text-xl font-semibold text-gray-800 mb-4">
                        Employee Management System
                    </h1>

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

                    <p className="mt-4 text-gray-600 text-md leading-relaxed">
                        Scan this QR code with your mobile device to access the
                        attendance login.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Home;
