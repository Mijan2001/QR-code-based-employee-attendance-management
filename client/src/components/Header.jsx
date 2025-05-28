import React from 'react';

const Header = () => {
    return (
        <header className="bg-white py-2 px-4 sticky top-0 z-50 shadow-sm">
            {/* Top Logo Section */}
            <div className="flex items-center justify-center">
                <img
                    src="./logo.png"
                    alt="Werribee Health Care Logo"
                    className="h-40 w-auto"
                />
            </div>

            {/* Medicare Section */}
            <div className="mt-2 text-center">
                <img
                    src="./medicare-logo.png"
                    alt="Medicare Logo"
                    className="h-6 mx-auto mb-1"
                />
                <p className="text-green-700 font-semibold text-2xl">
                    BULK BILLING
                </p>
            </div>
        </header>
    );
};

export default Header;
