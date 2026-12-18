import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { attendanceApi } from '../../api/attendanceApi';

const extractError = (err) => err.response?.data?.message || err.message || 'Request failed';

export const fetchTodayAttendance = createAsyncThunk('attendance/today', async (_, { rejectWithValue }) => {
  try {
    const res = await attendanceApi.getToday();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const fetchAttendanceList = createAsyncThunk('attendance/list', async (params, { rejectWithValue }) => {
  try {
    const res = await attendanceApi.list(params);
    return { items: res.data.data, meta: res.data.meta };
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: {
    today: null,
    items: [],
    meta: { total: 0, page: 1, limit: 10, totalPages: 1 },
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodayAttendance.fulfilled, (state, action) => {
        state.today = action.payload;
      })
      .addCase(fetchAttendanceList.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAttendanceList.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.meta = action.payload.meta || state.meta;
      })
      .addCase(fetchAttendanceList.rejected, (state) => {
        state.loading = false;
      });
  },
});

export default attendanceSlice.reducer;
