import React from 'react';
import moment from 'moment';
const ShowDialogModal = ({
    employeeData,
    showDialog,
    setShowDialog,
    attendanceData,
    calculateTotalHours,
    handleCloseDialog
}) => {
    return (
        <>
            {showDialog && employeeData && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50 px-4">
                    <div className="bg-white max-h-[90vh] overflow-y-auto w-full max-w-md p-5 rounded-lg shadow-xl space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-800">
                                Attendance Info
                            </h3>
                            <button
                                onClick={handleCloseDialog}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-2 text-sm text-gray-700">
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <strong>Name:</strong> {employeeData.name}
                                </div>
                                <div>
                                    <strong>ID:</strong>{' '}
                                    {employeeData.employeeId}
                                </div>
                                <div>
                                    <strong>Email:</strong> {employeeData.email}
                                </div>
                                <div>
                                    <strong>Last 14 Days:</strong>{' '}
                                    {calculateTotalHours(attendanceData)} hours
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-medium text-gray-800 mb-2">
                                Recent Attendance
                            </h4>
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs border border-gray-200">
                                    <thead className="bg-gray-100 text-gray-700">
                                        <tr>
                                            <th className="p-2">Date</th>
                                            <th className="p-2">Check In</th>
                                            <th className="p-2">Check Out</th>
                                            <th className="p-2">Hours</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y text-center">
                                        {employeeData?.timesheets
                                            ?.slice(-14)
                                            .map((record, index) => (
                                                <tr key={index}>
                                                    <td className="p-2">
                                                        {moment(
                                                            record.date
                                                        ).format('YYYY-MM-DD')}
                                                    </td>
                                                    <td className="p-2">
                                                        {record.checkIn || '-'}
                                                    </td>
                                                    <td className="p-2">
                                                        {record.checkOut || '-'}
                                                    </td>
                                                    <td className="p-2">
                                                        {record.hours
                                                            ? `${record.hours.toFixed(
                                                                  2
                                                              )}h`
                                                            : '-'}
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ShowDialogModal;
