import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = '/api/config';

const initialState = {
  configurations: [],
  currentConfig: null,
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

// Get all configurations
export const getAllConfigs = createAsyncThunk(
  'config/getAll',
  async ({ page = 1, limit = 10, search = '' }, thunkAPI) => {
    try {
      const response = await axios.get(
        `${API_URL}?page=${page}&limit=${limit}&search=${search}`,
        getAuthHeaders()
      );
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch configurations';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Create configuration
export const createConfig = createAsyncThunk(
  'config/create',
  async (configData, thunkAPI) => {
    try {
      const response = await axios.post(API_URL, configData, getAuthHeaders());
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to create configuration';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Update configuration
export const updateConfig = createAsyncThunk(
  'config/update',
  async ({ id, configData }, thunkAPI) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, configData, getAuthHeaders());
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to update configuration';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Delete configuration
export const deleteConfig = createAsyncThunk(
  'config/delete',
  async (id, thunkAPI) => {
    try {
      await axios.delete(`${API_URL}/${id}`, getAuthHeaders());
      return id;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to delete configuration';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const configSlice = createSlice({
  name: 'config',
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
      // Get all configs
      .addCase(getAllConfigs.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllConfigs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.configurations = action.payload.configurations;
        state.pagination = action.payload.pagination;
      })
      .addCase(getAllConfigs.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Create config
      .addCase(createConfig.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createConfig.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.configurations.unshift(action.payload);
      })
      .addCase(createConfig.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Update config
      .addCase(updateConfig.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateConfig.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        const index = state.configurations.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.configurations[index] = action.payload;
        }
      })
      .addCase(updateConfig.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Delete config
      .addCase(deleteConfig.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteConfig.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.configurations = state.configurations.filter(c => c.id !== action.payload);
      })
      .addCase(deleteConfig.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset } = configSlice.actions;
export default configSlice.reducer;
