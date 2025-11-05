import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = '/api/kyc';

const initialState = {
  kycData: null,
  kycList: [],
  currentKYC: null,
  pagination: null,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: '',
};

// Get auth header
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Submit KYC
export const submitKYC = createAsyncThunk(
  'kyc/submit',
  async (formData, thunkAPI) => {
    try {
      const response = await axios.post(
        `${API_URL}/submit`,
        formData,
        {
          ...getAuthHeaders(),
          headers: {
            ...getAuthHeaders().headers,
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'KYC submission failed';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get all KYC (Admin)
export const getAllKYC = createAsyncThunk(
  'kyc/getAll',
  async ({ page = 1, limit = 10, search = '', status = '' }, thunkAPI) => {
    try {
      const response = await axios.get(
        `${API_URL}/all?page=${page}&limit=${limit}&search=${search}&status=${status}`,
        getAuthHeaders()
      );
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch KYC data';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get KYC by ID
export const getKYCById = createAsyncThunk(
  'kyc/getById',
  async (id, thunkAPI) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`, getAuthHeaders());
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch KYC details';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Update KYC status
export const updateKYCStatus = createAsyncThunk(
  'kyc/updateStatus',
  async ({ id, status }, thunkAPI) => {
    try {
      const response = await axios.put(
        `${API_URL}/${id}/status`,
        { status },
        getAuthHeaders()
      );
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to update status';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const kycSlice = createSlice({
  name: 'kyc',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      // Submit KYC
      .addCase(submitKYC.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(submitKYC.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.kycData = action.payload;
      })
      .addCase(submitKYC.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get all KYC
      .addCase(getAllKYC.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllKYC.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.kycList = action.payload.kycSubmissions;
        state.pagination = action.payload.pagination;
      })
      .addCase(getAllKYC.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get KYC by ID
      .addCase(getKYCById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getKYCById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentKYC = action.payload;
      })
      .addCase(getKYCById.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Update KYC status
      .addCase(updateKYCStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateKYCStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        // Update in list if exists
        const index = state.kycList.findIndex(kyc => kyc.id === action.payload.id);
        if (index !== -1) {
          state.kycList[index] = action.payload;
        }
      })
      .addCase(updateKYCStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset } = kycSlice.actions;
export default kycSlice.reducer;
