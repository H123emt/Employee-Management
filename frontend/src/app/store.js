import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../redux/auth/authSlice';
import employeeReducer from '../redux/employees/employeeSlice';
import departmentReducer from '../redux/departments/departmentSlice';
import attendanceReducer from '../redux/attendance/attendanceSlice';
import leaveReducer from '../redux/leaves/leaveSlice';
import payrollReducer from '../redux/payroll/payrollSlice';
import notificationReducer from '../redux/notifications/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    employees: employeeReducer,
    departments: departmentReducer,
    attendance: attendanceReducer,
    leaves: leaveReducer,
    payroll: payrollReducer,
    notifications: notificationReducer,
  },
});
