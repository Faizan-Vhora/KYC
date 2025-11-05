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
  Chip,
  Switch,
  IconButton,
  Menu,
  MenuItem,
  Select,
  FormControl,
  Pagination,
  Breadcrumbs,
  Link
} from '@mui/material';
import {
  Search,
  Add,
  MoreVert,
  Home
} from '@mui/icons-material';
import { toast } from 'react-toastify';

import { getAllKYC, updateKYCStatus, reset } from '../redux/slices/kycSlice';
import { logout } from '../redux/slices/authSlice';

const SellerDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedKYC, setSelectedKYC] = useState(null);

  const { user } = useSelector((state) => state.auth);
  const { kycList, pagination, isLoading, isError, message } = useSelector((state) => state.kyc);

  useEffect(() => {
    dispatch(getAllKYC({ page, limit, search }));
  }, [dispatch, page, limit, search]);

  useEffect(() => {
    if (isError) {
      toast.error(message);
      dispatch(reset());
    }
  }, [isError, message, dispatch]);

  const handleMenuClick = (event, kyc) => {
    setAnchorEl(event.currentTarget);
    setSelectedKYC(kyc);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedKYC(null);
  };

  const handleStatusToggle = async (kyc) => {
    const newStatus = kyc.status === 'Approved' ? 'Pending' : 'Approved';
    await dispatch(updateKYCStatus({ id: kyc.id, status: newStatus }));
    dispatch(getAllKYC({ page, limit, search }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'Rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/signin');
  };

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5">Seller</Typography>
          <Box>
            <Button variant="outlined" onClick={() => navigate('/configuration')} sx={{ mr: 2 }}>
              Configuration
            </Button>
            <Button variant="outlined" color="error" onClick={handleLogout}>
              Logout
            </Button>
          </Box>
        </Box>

        <Paper elevation={2} sx={{ p: 3 }}>
          {/* Breadcrumbs */}
          <Box mb={3}>
            <Typography variant="h6" gutterBottom>
              Seller
            </Typography>
            <Breadcrumbs>
              <Link href="#" underline="hover" color="inherit" display="flex" alignItems="center">
                <Home sx={{ mr: 0.5, fontSize: 20 }} />
                Home
              </Link>
              <Typography color="text.primary">Seller</Typography>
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
                onClick={() => navigate('/create-account')}
              >
                Create Seller
              </Button>
            </Box>
          </Box>

          {/* Table */}
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Contact Details</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Live</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : kycList && kycList.length > 0 ? (
                  kycList.map((kyc) => (
                    <TableRow key={kyc.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="500">
                          {kyc.user?.fullName || 'N/A'}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {kyc.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {kyc.user?.email || kyc.user?.phoneNumber || 'N/A'}
                        </Typography>
                        <Typography variant="body2">
                          {kyc.user?.phoneNumber || ''}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          Created: {new Date(kyc.createdAt).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={kyc.status}
                          color={getStatusColor(kyc.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={kyc.status === 'Approved'}
                          onChange={() => handleStatusToggle(kyc)}
                          color="success"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton onClick={(e) => handleMenuClick(e, kyc)}>
                          <MoreVert />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No sellers found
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

        {/* Action Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleMenuClose}>View Details</MenuItem>
          <MenuItem onClick={handleMenuClose}>Edit</MenuItem>
          <MenuItem onClick={handleMenuClose}>Delete</MenuItem>
        </Menu>
      </Container>
    </Box>
  );
};

export default SellerDashboard;
