import React, { useEffect } from 'react';
import {
    getDateOfISOWeek,
    formatCustomDate,
    getLastDateOfISOWeek
} from '../utils/utils';

const Admin = ({
    startWeek,
    setStartWeek,
    endWeek,
    setEndWeek,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    hourlyRate,
    setHourlyRate
}) => {
    useEffect(() => {
        const year = new Date().getFullYear();
        const start = getDateOfISOWeek(startWeek, year); // Monday
        const end = getLastDateOfISOWeek(endWeek, year); // Sunday
        setStartDate(formatCustomDate(start));
        setEndDate(formatCustomDate(end));
    }, [startWeek, endWeek, hourlyRate]);

    // useEffect(() => {
    //     const dateChange = () => {
    //         handleDateChange(startDate, endDate, hourlyRate);
    //     };
    //     dateChange();
    // }, [startDate, endDate, hourlyRate]);

    const handleStartWeekChange = e => {
        const value = parseInt(e.target.value);
        if (value >= 1 && value < 52) {
            setStartWeek(value);
            setEndWeek(value + 1);
        }
    };

    const handleEndWeekChange = e => {
        const value = parseInt(e.target.value);
        if (value > 1 && value <= 52) {
            setEndWeek(value);
            setStartWeek(value - 1);
        }
    };

    const weekOptions = Array.from({ length: 52 }, (_, i) => i + 1);

    return (
        <>
            {/* Start Week */}
            <div className="mb-4 flex flex-col gap-1 sm:gap-2 w-full sm:w-auto ">
                <label className="block font-medium text-gray-700 mb-1">
                    Start Week
                </label>
                <select
                    value={startWeek}
                    onChange={handleStartWeekChange}
                    className="w-full border px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400"
                >
                    {weekOptions.slice(0, 51).map(week => (
                        <option key={week} value={week}>
                            Week {week}
                        </option>
                    ))}
                </select>
                {startDate && (
                    <p className="text-sm text-gray-600 mt-1">
                        Start Date: {startDate}
                    </p>
                )}
            </div>

            {/* End Week */}
            <div className="mb-4 flex flex-col gap-1 sm:gap-2 w-full sm:w-auto">
                <label className="block font-medium text-gray-700 mb-1">
                    End Week
                </label>
                <select
                    value={endWeek}
                    onChange={handleEndWeekChange}
                    className="w-full border px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400"
                >
                    {weekOptions.slice(1).map(week => (
                        <option key={week} value={week}>
                            Week {week}
                        </option>
                    ))}
                </select>
                {endDate && (
                    <p className="text-sm text-gray-600 mt-1">
                        End Date: {endDate}
                    </p>
                )}
            </div>

            {/* Hourly Rate */}
            <div className="mb-4 flex flex-col  gap-1 sm:gap-2 w-full sm:w-auto">
                <label className="block font-medium text-gray-700 mb-1">
                    Hourly Rate
                </label>
                <input
                    type="number"
                    value={hourlyRate}
                    onChange={e => setHourlyRate(e.target.value)}
                    className="w-full border px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400"
                    placeholder="Enter hourly rate"
                />
            </div>
        </>
    );
};

export default Admin;
