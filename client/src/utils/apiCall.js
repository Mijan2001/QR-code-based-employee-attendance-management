import axios from 'axios';
const URL = 'http://localhost:5000';

export const getFetchDashboardData = async (startDate, endDate, token) => {
    const response = await axios.get(
        `${URL}/api/attendance/admin/all?startDate=${startDate}&endDate=${endDate}`,
        {
            headers: { Authorization: `Bearer ${token}` }
        }
    );
    return response;
};

export const deleteHandleDeleteEmployee = async (employeeId, token) => {
    await axios.delete(`${URL}/api/admin/employees/${employeeId}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
};

export const getHandleExportCSV = async (
    selectedEmployee,
    startDate,
    endDate,
    token
) => {
    const response = await axios.get(
        `${URL}/api/attendance/admin/export/${selectedEmployee.id}?startDate=${startDate}&endDate=${endDate}`,
        {
            headers: { Authorization: `Bearer ${token}` },
            responseType: 'blob'
        }
    );
    return response;
};

export const putHandleSave = async (employeeId, rowId, editedData) => {
    const response = await axios.put(
        `${URL}/api/attendance/employee/${employeeId}/timesheet/${rowId}`,
        editedData
    );

    return response;
};

export const deleteHandleDelete = async (employeeId, rowId) => {
    const response = await axios.delete(
        `${URL}/api/attendance/employee/${employeeId}/timesheet/${rowId}`
    );
    return response;
};
