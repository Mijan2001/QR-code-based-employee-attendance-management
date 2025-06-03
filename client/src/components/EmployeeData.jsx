import React, { useState } from 'react';
import { deleteHandleDelete, putHandleSave } from '../utils/apiCall';

const EmployeeData = ({
    employeeName,
    employeeId,
    startWeek,
    endWeek,
    startDate,
    endDate,
    employeeData,
    handleEmployeeSelect,
    fetchDashboardData
}) => {
    console.log('EmployeeData.jsx == ', employeeData);
    const [editingRowId, setEditingRowId] = useState(null);
    const [editedData, setEditedData] = useState({});

    const handleEditRow = row => {
        setEditingRowId(row._id);
        setEditedData({ ...row });
    };

    const handleSaveRow = async (rowId, row) => {
        try {
            const response = await putHandleSave(employeeId, rowId, editedData);
            console.log('Save successful:', response.data);
            setEditingRowId(null);

            setEditedData({});
            handleEmployeeSelect(row);
            fetchDashboardData();
        } catch (error) {
            console.error('Error saving data:', error);
            alert('Failed to save data. Please try again.');
        }
    };

    const handleDeleteRow = async (rowId, employeeId) => {
        try {
            const response = await deleteHandleDelete(employeeId, rowId);
            console.log('Delete successful:', response.data);
            setEditingRowId(null);
            alert('Row deleted successfully!');
            fetchDashboardData();
        } catch (error) {
            console.error('Error deleting data:', error);
            alert('Failed to delete data. Please try again.');
        }
    };

    const handleCancelRow = () => {
        setEditingRowId(null);
        setEditedData({});
    };

    const handleChangeRow = (e, field) => {
        let value = e.target.value;
        console.log('handleChangeRow value,field == ', value, field);
        if (field === 'checkIn' || field === 'checkOut') {
            value = value
                .split(',')
                .map(item => item.trim())
                .filter(item => item !== '');
        }
        setEditedData({ ...editedData, [field]: value });
    };

    return (
        <div className=" bg-white text-black font-sans  overflow-x-auto">
            <div className="border w-full p-4 shadow-md">
                {/* Header */}
                <div className="flex items-center justify-between border-b pb-2 mb-2">
                    {/* Logo on the left */}
                    <div className="w-full ">
                        <img
                            src="./adminsheetlogo.jpg"
                            alt="adminsheetlogo"
                            className="h-12 w-full"
                        />
                    </div>

                    {/* Contact Info on the right */}
                    <div className="w-full text-xs text-right leading-tight">
                        <p>108 Shaws Road, Werribee, VIC 3030</p>
                        <p>(03) 9070 7980 | (03) 9070 7982</p>
                        <p>admin@werribeehealthcare.com.au</p>
                    </div>
                </div>

                {/* Title */}
                <div className="bg-yellow-200 p-2 text-center font-semibold mb-4">
                    Biweekly Employee Timesheet
                </div>

                {/* Employee Info */}
                <div className="w-full text-sm mb-2">
                    <div>
                        <span className="font-semibold">Name of Employee:</span>{' '}
                        {employeeName}
                    </div>
                    <div className="text-right">
                        Week Starts with,
                        <span className="font-semibold">{startDate} </span>W
                        {startWeek}
                        <br />
                        Week Ends with,
                        <span className="font-semibold">{endDate}</span> W
                        {endWeek} <br />
                    </div>
                </div>

                {/* Table */}
                <table className="w-full text-xs border border-black">
                    <thead>
                        <tr className="bg-blue-100">
                            {[
                                'DATE',
                                'DAY',
                                'START',
                                'Lunch',
                                'FINISH',
                                'HOURS',
                                "W'END",
                                'PH',
                                'ALLOW',
                                'PL',
                                'AL',
                                'COMMENTS',
                                'ACTIONS'
                            ].map((heading, index) => (
                                <th
                                    key={index}
                                    className="border border-black p-1"
                                >
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {employeeData &&
                            employeeData?.timesheets.map((row, rowIndex) => {
                                // if (rowIndex == 7) {
                                //     return (
                                //         <tr className="bg-indigo-300 py-5 h-6 text-center">
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //             <td></td>
                                //         </tr>
                                //     );
                                // }

                                return (
                                    <tr
                                        key={row?._id}
                                        className={`${
                                            row?._id === editingRowId
                                                ? ' bg-green-200'
                                                : rowIndex % 2 === 0
                                                ? 'bg-white'
                                                : 'bg-gray-100'
                                        }   `}
                                    >
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.date !==
                                                        undefined
                                                            ? editedData.date
                                                            : row?.date || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(
                                                            e,
                                                            'date'
                                                        )
                                                    }
                                                    className="w-full text-center "
                                                />
                                            ) : (
                                                row?.date
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.day !==
                                                        undefined
                                                            ? editedData.day
                                                            : row?.day || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(
                                                            e,
                                                            'day'
                                                        )
                                                    }
                                                    className="w-full text-center bg-transparent"
                                                />
                                            ) : (
                                                row?.day
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.checkIn !==
                                                        undefined
                                                            ? Array.isArray(
                                                                  editedData.checkIn
                                                              )
                                                                ? editedData.checkIn.join(
                                                                      ', '
                                                                  )
                                                                : editedData.checkIn ||
                                                                  ''
                                                            : Array.isArray(
                                                                  row?.checkIn
                                                              )
                                                            ? row?.checkIn.join(
                                                                  ', '
                                                              )
                                                            : row?.checkIn || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(
                                                            e,
                                                            'checkIn'
                                                        )
                                                    }
                                                    className="w-full text-center border m-0 px-2 py-1  "
                                                />
                                            ) : (
                                                row?.checkIn?.join(', ') || '-'
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.lunch !==
                                                        undefined
                                                            ? editedData.lunch
                                                            : row?.lunch || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(
                                                            e,
                                                            'lunch'
                                                        )
                                                    }
                                                    className="w-full text-center border m-0 px-2 py-1 font-semibold "
                                                />
                                            ) : (
                                                row?.lunch
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.checkOut !==
                                                        undefined
                                                            ? Array.isArray(
                                                                  editedData.checkOut
                                                              )
                                                                ? editedData.checkOut.join(
                                                                      ', '
                                                                  )
                                                                : editedData.checkOut ||
                                                                  ''
                                                            : Array.isArray(
                                                                  row?.checkOut
                                                              )
                                                            ? row?.checkOut.join(
                                                                  ', '
                                                              )
                                                            : row?.checkOut ||
                                                              ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(
                                                            e,
                                                            'checkOut'
                                                        )
                                                    }
                                                    className="w-full text-center border m-0 px-2 py-1 font-semibold "
                                                />
                                            ) : (
                                                row?.checkOut?.join(', ') || '-'
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.hours !==
                                                        undefined
                                                            ? editedData.hours
                                                            : row?.hours || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(
                                                            e,
                                                            'hours'
                                                        )
                                                    }
                                                    className="w-full text-center bg-transparent"
                                                />
                                            ) : (
                                                row?.hours
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.weekend !==
                                                        undefined
                                                            ? editedData.weekend
                                                            : row?.weekend || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(
                                                            e,
                                                            'weekend'
                                                        )
                                                    }
                                                    className="w-full text-center bg-transparent"
                                                />
                                            ) : (
                                                row?.weekend
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.ph !==
                                                        undefined
                                                            ? editedData.ph
                                                            : row?.ph || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(e, 'ph')
                                                    }
                                                    className="w-full text-center bg-transparent"
                                                />
                                            ) : (
                                                row?.ph
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.allow !==
                                                        undefined
                                                            ? editedData.allow
                                                            : row?.allow || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(
                                                            e,
                                                            'allow'
                                                        )
                                                    }
                                                    className="w-full text-center border m-0 px-2 py-1 font-semibold "
                                                />
                                            ) : (
                                                row?.allow
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.pl !==
                                                        undefined
                                                            ? editedData.pl
                                                            : row?.pl || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(e, 'pl')
                                                    }
                                                    className="w-full text-center border m-0 px-2 py-1 font-semibold "
                                                />
                                            ) : (
                                                row?.pl
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    value={
                                                        editedData.al !==
                                                        undefined
                                                            ? editedData.al
                                                            : row?.al || ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(e, 'al')
                                                    }
                                                    className="w-full text-center border m-0 px-2 py-1 font-semibold "
                                                />
                                            ) : (
                                                row?.al
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <input
                                                    type="text"
                                                    placeholder="Enter Comment"
                                                    value={
                                                        editedData.comments !==
                                                        undefined
                                                            ? editedData.comments
                                                            : row?.comments ||
                                                              ''
                                                    }
                                                    onChange={e =>
                                                        handleChangeRow(
                                                            e,
                                                            'comments'
                                                        )
                                                    }
                                                    className="w-full text-center border m-0 px-2 py-1 font-semibold "
                                                />
                                            ) : (
                                                row?.comments
                                            )}
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {row?._id === editingRowId ? (
                                                <div className="flex justify-around items-center">
                                                    <button
                                                        onClick={() =>
                                                            handleSaveRow(
                                                                row?._id,
                                                                row
                                                            )
                                                        }
                                                        className="bg-green-500 w-11 text-white px-1 py-1  rounded"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={
                                                            handleCancelRow
                                                        }
                                                        className="bg-gray-500 w-11 text-white px-1 py-1  rounded"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex justify-around items-center">
                                                    <button
                                                        onClick={() =>
                                                            handleEditRow(row)
                                                        }
                                                        className="bg-blue-500 w-11 text-white px-1  py-1 rounded"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleDeleteRow(
                                                                row?._id
                                                            )
                                                        }
                                                        className="bg-red-500 w-11 text-white px-1  py-1 rounded"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        <tr className="bg-indigo-300  py-5 h-6 text-center">
                            <td>TOTAL</td>
                            <td></td>
                            <td></td>
                            <td></td>
                            <td></td>
                            <td className="border-indigo-400 text-center">
                                {employeeData?.totalHours}
                            </td>
                            <td>
                                {employeeData?.weekendHours
                                    ? employeeData.weekendHours
                                    : ''}
                            </td>
                            <td>
                                {employeeData?.publicHolidayHours
                                    ? employeeData.publicHolidayHours
                                    : ''}
                            </td>

                            <td></td>
                            <td>
                                {employeeData?.totalPL
                                    ? employeeData.totalPL
                                    : ''}
                            </td>
                            <td>
                                {employeeData?.totalAL
                                    ? employeeData.totalAL
                                    : ''}
                            </td>
                            <td></td>
                            <td></td>
                        </tr>
                    </tbody>
                </table>

                {/* Footer Totals */}
                <div className="text-sm w-full overflow-x-auto mt-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p>
                                Normal Hours (HOURS) :{' '}
                                <span className="font-semibold">
                                    {employeeData?.totalHours}
                                </span>
                            </p>
                            <p>
                                Weekends (W'END)X 1.5 :{' '}
                                <span className="font-semibold">
                                    {employeeData?.weekendHours
                                        ? employeeData.weekendHours
                                        : ''}
                                </span>
                            </p>
                            <p>
                                Public Holidays (PH) X 2.5 :{' '}
                                <span className="font-semibold">
                                    {employeeData?.publicHolidayHours
                                        ? employeeData.publicHolidayHours
                                        : ''}
                                </span>
                            </p>
                            <p>
                                Personal Leave (PL) :{' '}
                                <span className="font-semibold">
                                    {employeeData?.totalPL
                                        ? employeeData.totalPL
                                        : ''}
                                </span>
                            </p>
                            <p>
                                Annual Leave (AL) :{' '}
                                <span className="font-semibold">
                                    {employeeData?.totalAL
                                        ? employeeData.totalAL
                                        : ''}
                                </span>{' '}
                            </p>
                            <p>
                                Allowance (ALLOW) $16.00 :{' '}
                                <span className="font-semibold">$80.00</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeData;
