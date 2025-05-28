import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-gray-800 text-white">
            <div className="max-w-7xl mx-auto px-6 py-10 space-y-2 md:grid md:grid-cols-3 md:gap-6 md:space-y-0 items-start">
                {/* Contact Info */}
                <div>
                    <h3 className="text-lg font-semibold mb-2 border-b-2 border-blue-400 inline-block">
                        Contact Us
                    </h3>
                    <p className="mt-2">Werribee Health Care</p>
                    <div className="mt-3 space-y-2 text-sm text-gray-300">
                        <div className="flex items-start">
                            <span className="mr-2">📍</span>
                            <span>108 Shaws Road, Werribee VIC 3030</span>
                        </div>
                        <div className="flex items-center">
                            <span className="mr-2">📞</span>
                            <a
                                href="tel:0390707980"
                                className="hover:underline"
                            >
                                03 9070 7980
                            </a>
                        </div>
                        <div className="flex items-center">
                            <span className="mr-2">✉️</span>
                            <a
                                href="mailto:admin@werribeehealthcare.com.au"
                                className="hover:underline"
                            >
                                admin@werribeehealthcare.com.au
                            </a>
                        </div>
                    </div>
                </div>

                {/* Logos stacked on mobile */}
                <div className="md:col-span-2 flex flex-col md:flex-row md:justify-end gap-4 mt-6 md:mt-0">
                    <img
                        src="./footer-log1.jpg"
                        alt="AGPAL Logo"
                        className="h-20 object-contain bg-white p-2 rounded"
                    />
                    <img
                        src="./footer-logo2.jpg"
                        alt="HotDoc Logo"
                        className="h-20 object-contain bg-white p-2 rounded"
                    />
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="bg-gray-900 text-sm text-gray-400 py-4">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
                    <span>
                        © 2024 Werribee Health Care. All rights reserved.
                    </span>
                    <div className="space-x-4">
                        <a href="#" className="hover:text-white">
                            Privacy
                        </a>
                        <a href="#" className="hover:text-white">
                            Terms
                        </a>
                        <a href="#" className="hover:text-white">
                            Sitemap
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
