import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  InputAdornment,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  FormControl,
  Pagination,
  Breadcrumbs,
  Link
} from '@mui/material';
import {
  Search,
  Add,
  Edit,
  Delete,
  Close,
  Home
} from '@mui/icons-material';
import { toast } from 'react-toastify';

import {
  getAllConfigs,
  createConfig,
  updateConfig,
  deleteConfig,
  reset
} from '../redux/slices/configSlice';

const Configuration = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create'); // 'create' or 'edit'
  const [currentConfig, setCurrentConfig] = useState({ id: null, configKey: '', configValue: '' });

  const { configurations, pagination, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.config
  );

  useEffect(() => {
    dispatch(getAllConfigs({ page, limit, search }));
  }, [dispatch, page, limit, search]);

  useEffect(() => {
    if (isError) {
      toast.error(message);
      dispatch(reset());
    }

    if (isSuccess && (dialogMode === 'create' || dialogMode === 'edit')) {
      toast.success(`Configuration ${dialogMode === 'create' ? 'created' : 'updated'} successfully`);
      handleCloseDialog();
      dispatch(getAllConfigs({ page, limit, search }));
      dispatch(reset());
    }
  }, [isError, isSuccess, message, dialogMode, dispatch, page, limit, search]);

  const handleOpenDialog = (mode, config = null) => {
    setDialogMode(mode);
    if (config) {
      setCurrentConfig(config);
    } else {
      setCurrentConfig({ id: null, configKey: '', configValue: '' });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentConfig({ id: null, configKey: '', configValue: '' });
  };

  const handleSubmit = () => {
    if (!currentConfig.configKey || !currentConfig.configValue) {
      toast.error('Please fill all fields');
      return;
    }

    if (dialogMode === 'create') {
      dispatch(createConfig({
        configKey: currentConfig.configKey,
        configValue: currentConfig.configValue
      }));
    } else {
      dispatch(updateConfig({
        id: currentConfig.id,
        configData: {
          configKey: currentConfig.configKey,
          configValue: currentConfig.configValue
        }
      }));
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this configuration?')) {
      dispatch(deleteConfig(id));
      toast.success('Configuration deleted successfully');
      dispatch(getAllConfigs({ page, limit, search }));
    }
  };

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5">Configuration Details</Typography>
          <Button variant="outlined" onClick={() => navigate('/sellers')}>
            Back to Dashboard
          </Button>
        </Box>

        <Paper elevation={2} sx={{ p: 3 }}>
          {/* Breadcrumbs */}
          <Box mb={3}>
            <Typography variant="h6" gutterBottom>
              Configuration
            </Typography>
            <Breadcrumbs>
              <Link href="#" underline="hover" color="inherit" display="flex" alignItems="center" onClick={() => navigate('/sellers')}>
                <Home sx={{ mr: 0.5, fontSize: 20 }} />
                Home
              </Link>
              <Typography color="text.primary">Config Value</Typography>
            </Breadcrumbs>
          </Box>

          {/* Search and Actions */}
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <TextField
              placeholder="Type to search..."
              variant="outlined"
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                )
              }}
              sx={{ width: 300 }}
            />
            <Box display="flex" alignItems="center" gap={2}>
              <Typography variant="body2">Show</Typography>
              <FormControl size="small">
                <Select
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                >
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={20}>20</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                  <MenuItem value={100}>100</MenuItem>
                </Select>
              </FormControl>
              <Typography variant="body2">
                {pagination ? `1-${limit} of ${pagination.total}` : '0'}
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenDialog('create')}
              >
                Create
              </Button>
            </Box>
          </Box>

          {/* Table */}
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell>Config Key</TableCell>
                  <TableCell>Config Value</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : configurations && configurations.length > 0 ? (
                  configurations.map((config) => (
                    <TableRow key={config.id} hover>
                      <TableCell>{config.configKey}</TableCell>
                      <TableCell>{config.configValue}</TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenDialog('edit', config)}
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(config.id)}
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      No configurations found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <Box display="flex" justifyContent="center" mt={3}>
              <Pagination
                count={pagination.totalPages}
                page={page}
                onChange={(e, value) => setPage(value)}
                color="primary"
              />
            </Box>
          )}
        </Paper>

        {/* Create/Edit Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">
                {dialogMode === 'create' ? 'Create Config Value' : 'Edit Config Value'}
              </Typography>
              <IconButton onClick={handleCloseDialog}>
                <Close />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box mt={2}>
              <Typography variant="body2" mb={1}>
                Config Key* (Key Means Field Name)
              </Typography>
              <TextField
                fullWidth
                placeholder="type_of_company"
                value={currentConfig.configKey}
                onChange={(e) => setCurrentConfig({ ...currentConfig, configKey: e.target.value })}
                disabled={dialogMode === 'edit'}
              />
            </Box>
            <Box mt={3}>
              <Typography variant="body2" mb={1}>
                Config Value* (Set Values in Comma Separated)
              </Typography>
              <TextField
                fullWidth
                placeholder="ltd, pvt"
                value={currentConfig.configValue}
                onChange={(e) => setCurrentConfig({ ...currentConfig, configValue: e.target.value })}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseDialog} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleSubmit} variant="contained">
              {dialogMode === 'create' ? 'Create' : 'Update'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default Configuration;
