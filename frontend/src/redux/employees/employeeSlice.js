import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { employeeApi } from '../../api/employeeApi';

const extractError = (err) => err.response?.data?.message || err.message || 'Request failed';

export const fetchEmployees = createAsyncThunk('employees/list', async (params, { rejectWithValue }) => {
  try {
    const res = await employeeApi.list(params);
    return { items: res.data.data, meta: res.data.meta };
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const createEmployee = createAsyncThunk('employees/create', async (data, { rejectWithValue }) => {
  try {
    const res = await employeeApi.create(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const updateEmployee = createAsyncThunk('employees/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await employeeApi.update(id, data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const deleteEmployee = createAsyncThunk('employees/delete', async (id, { rejectWithValue }) => {
  try {
    await employeeApi.remove(id);
    return id;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

const employeeSlice = createSlice({
  name: 'employees',
  initialState: {
    items: [],
    meta: { total: 0, page: 1, limit: 10, totalPages: 1 },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.meta = action.payload.meta || state.meta;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        const idx = state.items.findIndex((e) => e._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.items = state.items.filter((e) => e._id !== action.payload);
      });
  },
});

export default employeeSlice.reducer;
