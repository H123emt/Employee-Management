import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { departmentApi } from '../../api/departmentApi';

const extractError = (err) => err.response?.data?.message || err.message || 'Request failed';

export const fetchDepartments = createAsyncThunk('departments/list', async (params, { rejectWithValue }) => {
  try {
    const res = await departmentApi.list(params);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const fetchDesignations = createAsyncThunk('departments/designations', async (params, { rejectWithValue }) => {
  try {
    const res = await departmentApi.listDesignations(params);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

const departmentSlice = createSlice({
  name: 'departments',
  initialState: {
    items: [],
    designations: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchDesignations.fulfilled, (state, action) => {
        state.designations = action.payload;
      });
  },
});

export default departmentSlice.reducer;
