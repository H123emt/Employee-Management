import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { leaveApi } from '../../api/leaveApi';

const extractError = (err) => err.response?.data?.message || err.message || 'Request failed';

export const fetchLeaveRequests = createAsyncThunk('leaves/list', async (params, { rejectWithValue }) => {
  try {
    const res = await leaveApi.list(params);
    return { items: res.data.data, meta: res.data.meta };
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const fetchLeaveBalance = createAsyncThunk('leaves/balance', async (params, { rejectWithValue }) => {
  try {
    const res = await leaveApi.getBalance(params);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const fetchHolidays = createAsyncThunk('leaves/holidays', async (params, { rejectWithValue }) => {
  try {
    const res = await leaveApi.listHolidays(params);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

const leaveSlice = createSlice({
  name: 'leaves',
  initialState: {
    items: [],
    meta: { total: 0, page: 1, limit: 10, totalPages: 1 },
    balance: null,
    holidays: [],
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeaveRequests.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchLeaveRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.meta = action.payload.meta || state.meta;
      })
      .addCase(fetchLeaveRequests.rejected, (state) => {
        state.loading = false;
      })
      .addCase(fetchLeaveBalance.fulfilled, (state, action) => {
        state.balance = action.payload;
      })
      .addCase(fetchHolidays.fulfilled, (state, action) => {
        state.holidays = action.payload;
      });
  },
});

export default leaveSlice.reducer;
