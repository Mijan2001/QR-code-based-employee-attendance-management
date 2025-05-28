// import React, { useEffect } from 'react';
// import QRCode from 'react-qr-code';
// import { useNavigate } from 'react-router-dom';
// import Header from '../components/Header';
// import Footer from '../components/Footer';

// const URL = 'https://att-emp-cr78.vercel.app';
// // const URL = 'http://localhost:5000';
// console.log('home.jsx url = ', URL);

// const Home = () => {
//     const navigate = useNavigate();
//     const qrValue = `${URL}/login`;

//     return (
//         <div className="flex flex-col min-h-screen bg-gray-100">
//             <Header />

//             <main className="flex-grow flex items-center justify-center px-4 py-6">
//                 <div className="bg-white w-full max-w-sm p-6 rounded-xl shadow-md text-center">
//                     {/* Heading */}
//                     <h1 className="text-xl font-semibold text-gray-800 mb-4">
//                         Employee Management System
//                     </h1>

//                     {/* QR Code */}
//                     <div className="flex justify-center">
//                         <QRCode
//                             value={qrValue}
//                             size={180}
//                             style={{
//                                 height: 'auto',
//                                 maxWidth: '180px',
//                                 width: '100%'
//                             }}
//                             viewBox="0 0 256 256"
//                         />
//                     </div>

//                     {/* Description */}
//                     <p className="mt-4 text-gray-600 text-md leading-relaxed">
//                         Scan this QR for employee login
//                     </p>
//                 </div>
//             </main>

//             <Footer />
//         </div>
//     );
// };

// export default Home;

import React from 'react';
import QRCode from 'react-qr-code';
import Header from '../components/Header';
import Footer from '../components/Footer';

// Publicly accessible base URL
const BASE_URL = 'https://att-emp-cr78.vercel.app';
const LOGIN_URL = `${BASE_URL}/login`;

const Home = () => {
    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            <Header />

            <main className="flex-grow flex items-center justify-center px-4 py-6">
                <div className="bg-white w-full max-w-sm p-6 rounded-xl shadow-md text-center">
                    {/* Heading */}
                    <h1 className="text-xl font-semibold text-gray-800 mb-4">
                        Employee Management System
                    </h1>

                    {/* QR Code */}
                    <div className="flex justify-center">
                        <QRCode
                            value={LOGIN_URL}
                            size={180}
                            style={{
                                height: 'auto',
                                maxWidth: '180px',
                                width: '100%'
                            }}
                            viewBox="0 0 256 256"
                        />
                    </div>

                    {/* Description */}
                    <p className="mt-4 text-gray-600 text-md leading-relaxed">
                        Scan this QR code to open the login page on your mobile
                        device.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Home;
