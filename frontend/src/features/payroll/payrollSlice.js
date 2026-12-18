import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { payrollApi } from '../../api/payrollApi';

const extractError = (err) => err.response?.data?.message || err.message || 'Request failed';

export const fetchPayrolls = createAsyncThunk('payroll/list', async (params, { rejectWithValue }) => {
  try {
    const res = await payrollApi.list(params);
    return { items: res.data.data, meta: res.data.meta };
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const fetchSalaryStructures = createAsyncThunk('payroll/structures', async (_, { rejectWithValue }) => {
  try {
    const res = await payrollApi.getStructures();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

const payrollSlice = createSlice({
  name: 'payroll',
  initialState: {
    items: [],
    structures: [],
    meta: { total: 0, page: 1, limit: 10, totalPages: 1 },
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPayrolls.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPayrolls.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.meta = action.payload.meta || state.meta;
      })
      .addCase(fetchPayrolls.rejected, (state) => {
        state.loading = false;
      })
      .addCase(fetchSalaryStructures.fulfilled, (state, action) => {
        state.structures = action.payload;
      });
  },
});

export default payrollSlice.reducer;
