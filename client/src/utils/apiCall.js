import axios from 'axios';
// const URL = 'http://localhost:5000';
const URL = import.meta.env.VITE_API_URL;

// Create axios instance with default config
const api = axios.create({
    baseURL: URL,
    headers: {
        'Content-Type': 'application/json'
    }
});
// Add request interceptor to add token to requests
api.interceptors.request.use(
    config => {
        const token = sessionStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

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

export const getCheckRegistration = async formData => {
    const response = await api.get(
        `/api/auth/check-registration/${formData.employeeId.trim()}`
    );

    return response;
};

export const getCheckRegistrationForAdmin = async () => {
    const response = await api.get('/api/auth/check-registration/admin');
    return response;
};

export const getFetchEmployeeData = async employeeId => {
    const response = await api.get(`/api/attendance/employee/${employeeId}`);
    return response;
};

export const postHandleLoginAdmin = async formData => {
    const response = await api.post('/api/auth/login/admin', {
        employeeId: formData.employeeId.trim()
    });

    return response;
};

export const postHandleCheckIn = async formData => {
    const response = await api.post('/api/auth/check-in', {
        name: formData.name,
        employeeId: formData.employeeId.trim()
    });

    return response;
};

export const postHandleCheckOut = async formData => {
    const response = await api.post('/api/auth/check-out', {
        name: formData.name,
        employeeId: formData.employeeId.trim()
    });

    return response;
};
