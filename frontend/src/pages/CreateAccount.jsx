import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, FieldArray } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Select,
  MenuItem,
  InputAdornment,
  IconButton,
  InputLabel,
  Grid
} from '@mui/material';
import { Visibility, VisibilityOff, CloudUpload, CalendarToday } from '@mui/icons-material';
import { toast } from 'react-toastify';

import { register, reset as resetAuth } from '../redux/slices/authSlice';
import { submitKYC, reset as resetKYC } from '../redux/slices/kycSlice';

const steps = ['Create Account', 'KYC Details', 'GST Info', 'Warehouse Info'];

// Validation schemas for each step
const step1Schema = Yup.object({
  fullName: Yup.string().required('Full name is required'),
  email: Yup.string().email('Invalid email'),
  phoneNumber: Yup.string(),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Confirm password is required'),
  gender: Yup.string().required('Gender is required')
}).test('email-or-phone', null, function(values) {
  if (!values.email && !values.phoneNumber) {
    return this.createError({
      path: 'email',
      message: 'Either email or phone number is required'
    });
  }
  return true;
});

const step2Schema = Yup.object({
  storeName: Yup.string().required('Store name is required'),
  panCardNumber: Yup.string()
    .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN card format')
    .required('PAN card number is required'),
  nameOnPanCard: Yup.string().required('Name on PAN card is required'),
  dateOfBirth: Yup.date().required('Date of birth is required'),
  typeOfCompany: Yup.string().required('Type of company is required'),
  businessType: Yup.string().required('Business type is required')
});

const step3Schema = Yup.object({
  gstNumber: Yup.string()
    .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST number format'),
  tradeName: Yup.string(),
  gstType: Yup.string(),
  gstAddress: Yup.string(),
  gstPincode: Yup.string(),
  gstCountry: Yup.string(),
  gstState: Yup.string(),
  gstCity: Yup.string()
});

const step4Schema = Yup.object({
  warehouses: Yup.array().of(
    Yup.object({
      gstInfoId: Yup.string(),
      warehouseName: Yup.string().required('Warehouse name is required'),
      contactPersonName: Yup.string().required('Contact person name is required'),
      contactPersonMobile: Yup.string().required('Contact person mobile is required'),
      address: Yup.string().required('Address is required'),
      pincode: Yup.string().required('Pincode is required'),
      country: Yup.string().required('Country is required'),
      state: Yup.string().required('State is required'),
      city: Yup.string().required('City is required')
    })
  )
});

const CreateAccount = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [panCardFile, setPanCardFile] = useState(null);
  const [gstDocumentFile, setGstDocumentFile] = useState(null);

  const { user, isLoading: authLoading, isSuccess: authSuccess, isError: authError, message: authMessage } = useSelector(
    (state) => state.auth
  );
  const { isLoading: kycLoading, isSuccess: kycSuccess, isError: kycError, message: kycMessage } = useSelector(
    (state) => state.kyc
  );

  useEffect(() => {
    if (authError) {
      toast.error(authMessage);
      dispatch(resetAuth());
    }

    if (kycError) {
      toast.error(kycMessage);
      dispatch(resetKYC());
    }

    if (kycSuccess) {
      toast.success('KYC submitted successfully! Your application is under review.');
      dispatch(resetKYC());
      // Navigate based on user role
      if (user?.role === 'admin') {
        navigate('/sellers');
      } else {
        navigate('/signin');
        toast.info('Please login to continue');
      }
    }
  }, [authError, authMessage, kycError, kycMessage, kycSuccess, user, navigate, dispatch]);

  const initialValues = {
    // Step 1
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    gender: 'Female',
    // Step 2
    storeName: '',
    panCardNumber: '',
    nameOnPanCard: '',
    dateOfBirth: '',
    typeOfCompany: '',
    businessType: '',
    // Step 3
    gstNumber: '',
    tradeName: '',
    gstType: '',
    gstAddress: '',
    gstPincode: '',
    gstCountry: '',
    gstState: '',
    gstCity: '',
    // Step 4
    warehouses: [
      {
        gstInfoId: '',
        warehouseName: '',
        contactPersonName: '',
        contactPersonMobile: '',
        address: '',
        pincode: '',
        country: '',
        state: '',
        city: ''
      }
    ]
  };

  const getValidationSchema = (step) => {
    switch (step) {
      case 0:
        return step1Schema;
      case 1:
        return step2Schema;
      case 2:
        return step3Schema;
      case 3:
        return step4Schema;
      default:
        return Yup.object();
    }
  };

  const handleNext = async (values, { setTouched, validateForm }) => {
    const errors = await validateForm();
    if (Object.keys(errors).length === 0) {
      if (activeStep === 0 && !user) {
        // Register user
        const userData = {
          fullName: values.fullName,
          email: values.email || undefined,
          phoneNumber: values.phoneNumber || undefined,
          password: values.password,
          gender: values.gender
        };
        const result = await dispatch(register(userData));

        // Only proceed if registration was successful
        if (register.fulfilled.match(result)) {
          toast.success('Account created successfully!');
          setActiveStep((prev) => prev + 1);
        }
        return;
      }

      if (activeStep === steps.length - 1) {
        // Final submission
        handleSubmit(values);
      } else {
        setActiveStep((prev) => prev + 1);
      }
    } else {
      setTouched(errors);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async (values) => {
    const formData = new FormData();

    // Step 2 data
    formData.append('storeName', values.storeName);
    formData.append('panCardNumber', values.panCardNumber);
    formData.append('nameOnPanCard', values.nameOnPanCard);
    formData.append('dateOfBirth', values.dateOfBirth);
    formData.append('typeOfCompany', values.typeOfCompany);
    formData.append('businessType', values.businessType);
    if (panCardFile) {
      formData.append('panCardDocument', panCardFile);
    }

    // Step 3 data
    if (values.gstNumber) formData.append('gstNumber', values.gstNumber);
    if (values.tradeName) formData.append('tradeName', values.tradeName);
    if (values.gstType) formData.append('gstType', values.gstType);
    if (values.gstAddress) formData.append('gstAddress', values.gstAddress);
    if (values.gstPincode) formData.append('gstPincode', values.gstPincode);
    if (values.gstCountry) formData.append('gstCountry', values.gstCountry);
    if (values.gstState) formData.append('gstState', values.gstState);
    if (values.gstCity) formData.append('gstCity', values.gstCity);
    if (gstDocumentFile) {
      formData.append('gstDocument', gstDocumentFile);
    }

    // Step 4 data
    formData.append('warehouses', JSON.stringify(values.warehouses));

    dispatch(submitKYC(formData));
  };

  const renderStep = (step, values, errors, touched, handleChange, handleBlur) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" mb={3}>
              Basic Info
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Full Name*
                </Typography>
                <TextField
                  fullWidth
                  name="fullName"
                  placeholder="Enter your full name"
                  value={values.fullName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.fullName && Boolean(errors.fullName)}
                  helperText={touched.fullName && errors.fullName}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  E-mail or Phone Number*
                </Typography>
                <TextField
                  fullWidth
                  name="email"
                  placeholder="Enter your E-mail or phone number"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && Boolean(errors.email)}
                  helperText={touched.email && errors.email}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Password*
                </Typography>
                <TextField
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.password && Boolean(errors.password)}
                  helperText={touched.password && errors.password}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Confirm Password*
                </Typography>
                <TextField
                  fullWidth
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Enter your password"
                  value={values.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.confirmPassword && Boolean(errors.confirmPassword)}
                  helperText={touched.confirmPassword && errors.confirmPassword}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl component="fieldset">
                  <FormLabel component="legend">Gender</FormLabel>
                  <RadioGroup
                    row
                    name="gender"
                    value={values.gender}
                    onChange={handleChange}
                  >
                    <FormControlLabel value="Female" control={<Radio />} label="Female" />
                    <FormControlLabel value="Male" control={<Radio />} label="Male" />
                  </RadioGroup>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h6" mb={3}>
              Basic Info
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Store Name*
                </Typography>
                <TextField
                  fullWidth
                  name="storeName"
                  placeholder="Enter your store name"
                  value={values.storeName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.storeName && Boolean(errors.storeName)}
                  helperText={touched.storeName && errors.storeName}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  PAN Card Number* (Use Pancard Regex for validation)
                </Typography>
                <TextField
                  fullWidth
                  name="panCardNumber"
                  placeholder="Enter your PAN card number"
                  value={values.panCardNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.panCardNumber && Boolean(errors.panCardNumber)}
                  helperText={touched.panCardNumber && errors.panCardNumber}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Name on PAN Card*
                </Typography>
                <TextField
                  fullWidth
                  name="nameOnPanCard"
                  placeholder="Enter name..."
                  value={values.nameOnPanCard}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.nameOnPanCard && Boolean(errors.nameOnPanCard)}
                  helperText={touched.nameOnPanCard && errors.nameOnPanCard}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Date of Birth*
                </Typography>
                <TextField
                  fullWidth
                  type="date"
                  name="dateOfBirth"
                  value={values.dateOfBirth}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.dateOfBirth && Boolean(errors.dateOfBirth)}
                  helperText={touched.dateOfBirth && errors.dateOfBirth}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <CalendarToday />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Type of Company* (fetch dropdown list value using configuration module)
                </Typography>
                <FormControl fullWidth error={touched.typeOfCompany && Boolean(errors.typeOfCompany)}>
                  <Select
                    name="typeOfCompany"
                    value={values.typeOfCompany}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    displayEmpty
                  >
                    <MenuItem value="">Select</MenuItem>
                    <MenuItem value="ltd">Ltd</MenuItem>
                    <MenuItem value="pvt">Pvt</MenuItem>
                    <MenuItem value="partnership">Partnership</MenuItem>
                    <MenuItem value="sole_proprietorship">Sole Proprietorship</MenuItem>
                  </Select>
                  {touched.typeOfCompany && errors.typeOfCompany && (
                    <Typography variant="caption" color="error">{errors.typeOfCompany}</Typography>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Business Type* (Need Dropdown list Static not use configuration value)
                </Typography>
                <FormControl fullWidth error={touched.businessType && Boolean(errors.businessType)}>
                  <Select
                    name="businessType"
                    value={values.businessType}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    displayEmpty
                  >
                    <MenuItem value="">Select</MenuItem>
                    <MenuItem value="retail">Retail</MenuItem>
                    <MenuItem value="wholesale">Wholesale</MenuItem>
                    <MenuItem value="manufacturer">Manufacturer</MenuItem>
                    <MenuItem value="service_provider">Service Provider</MenuItem>
                  </Select>
                  {touched.businessType && errors.businessType && (
                    <Typography variant="caption" color="error">{errors.businessType}</Typography>
                  )}
                </FormControl>
              </Grid>
            </Grid>

            <Typography variant="h6" mt={4} mb={3}>
              PAN Card Documents
            </Typography>
            <Box
              sx={{
                border: '2px dashed #ccc',
                borderRadius: 2,
                p: 4,
                textAlign: 'center',
                cursor: 'pointer',
                '&:hover': { borderColor: 'primary.main' }
              }}
              onClick={() => document.getElementById('panCardFile').click()}
            >
              <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
              <Typography variant="body2" fontWeight="500">
                PAN Card Document*
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Upto 3MB (.jpg, .jpeg, .png, .pdf)
              </Typography>
              {panCardFile && (
                <Typography variant="body2" color="primary" mt={1}>
                  {panCardFile.name}
                </Typography>
              )}
              <input
                id="panCardFile"
                type="file"
                hidden
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => setPanCardFile(e.target.files[0])}
              />
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" mb={3}>
              Basic Info
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  GST Number* (Use Regex for validation)
                </Typography>
                <TextField
                  fullWidth
                  name="gstNumber"
                  placeholder="Enter your GST number"
                  value={values.gstNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.gstNumber && Boolean(errors.gstNumber)}
                  helperText={touched.gstNumber && errors.gstNumber}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Trade Name*
                </Typography>
                <TextField
                  fullWidth
                  name="tradeName"
                  placeholder="Enter your trade name"
                  value={values.tradeName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.tradeName && Boolean(errors.tradeName)}
                  helperText={touched.tradeName && errors.tradeName}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  GST Type* (Set Static)
                </Typography>
                <FormControl fullWidth>
                  <Select
                    name="gstType"
                    value={values.gstType}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    displayEmpty
                  >
                    <MenuItem value="">Select</MenuItem>
                    <MenuItem value="Regular">Regular</MenuItem>
                    <MenuItem value="Composition">Composition</MenuItem>
                    <MenuItem value="Voluntary">Voluntary</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  GST Document* (File Format: .jpg, .jpeg .png, .pdf)
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  fullWidth
                  sx={{ textTransform: 'none', justifyContent: 'flex-start' }}
                >
                  {gstDocumentFile ? gstDocumentFile.name : 'Choose file'}
                  <input
                    type="file"
                    hidden
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) => setGstDocumentFile(e.target.files[0])}
                  />
                </Button>
                {!gstDocumentFile && (
                  <Typography variant="caption" color="textSecondary">
                    No file choosen
                  </Typography>
                )}
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" mb={1}>
                  Address*
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  name="gstAddress"
                  placeholder="Enter your address"
                  value={values.gstAddress}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.gstAddress && Boolean(errors.gstAddress)}
                  helperText={touched.gstAddress && errors.gstAddress}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Pincode*
                </Typography>
                <TextField
                  fullWidth
                  name="gstPincode"
                  placeholder="Enter your pincode"
                  value={values.gstPincode}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.gstPincode && Boolean(errors.gstPincode)}
                  helperText={touched.gstPincode && errors.gstPincode}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  Country* (Set Static values)
                </Typography>
                <FormControl fullWidth>
                  <Select
                    name="gstCountry"
                    value={values.gstCountry}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    displayEmpty
                  >
                    <MenuItem value="">Select</MenuItem>
                    <MenuItem value="India">India</MenuItem>
                    <MenuItem value="USA">USA</MenuItem>
                    <MenuItem value="UK">UK</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  State*
                </Typography>
                <FormControl fullWidth>
                  <Select
                    name="gstState"
                    value={values.gstState}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    displayEmpty
                  >
                    <MenuItem value="">Select</MenuItem>
                    <MenuItem value="Maharashtra">Maharashtra</MenuItem>
                    <MenuItem value="Gujarat">Gujarat</MenuItem>
                    <MenuItem value="Karnataka">Karnataka</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" mb={1}>
                  City*
                </Typography>
                <FormControl fullWidth>
                  <Select
                    name="gstCity"
                    value={values.gstCity}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    displayEmpty
                  >
                    <MenuItem value="">Select</MenuItem>
                    <MenuItem value="Mumbai">Mumbai</MenuItem>
                    <MenuItem value="Pune">Pune</MenuItem>
                    <MenuItem value="Ahmedabad">Ahmedabad</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        );

      case 3:
        return (
          <FieldArray name="warehouses">
            {({ push, remove }) => (
              <Box>
                <Typography variant="h6" mb={3}>
                  Basic Info
                </Typography>
                {values.warehouses.map((warehouse, index) => (
                  <Grid container spacing={3} key={index} mb={3}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" mb={1}>
                        GST InfoId* (fetch GST No from Previous Step)
                      </Typography>
                      <TextField
                        fullWidth
                        name={`warehouses.${index}.gstInfoId`}
                        placeholder="Enter..."
                        value={warehouse.gstInfoId}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" mb={1}>
                        Warehouse Name*
                      </Typography>
                      <TextField
                        fullWidth
                        name={`warehouses.${index}.warehouseName`}
                        placeholder="Enter your name"
                        value={warehouse.warehouseName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" mb={1}>
                        Contact Person Name*
                      </Typography>
                      <TextField
                        fullWidth
                        name={`warehouses.${index}.contactPersonName`}
                        placeholder="Enter your contact person name"
                        value={warehouse.contactPersonName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" mb={1}>
                        Contact Person Mobile Number*
                      </Typography>
                      <TextField
                        fullWidth
                        name={`warehouses.${index}.contactPersonMobile`}
                        placeholder="Enter your contact person mobile number"
                        value={warehouse.contactPersonMobile}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2" mb={1}>
                        Address*
                      </Typography>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        name={`warehouses.${index}.address`}
                        placeholder="Enter your address"
                        value={warehouse.address}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" mb={1}>
                        Pincode*
                      </Typography>
                      <TextField
                        fullWidth
                        name={`warehouses.${index}.pincode`}
                        placeholder="Enter your pincode"
                        value={warehouse.pincode}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" mb={1}>
                        Country* (Set Static values)
                      </Typography>
                      <FormControl fullWidth>
                        <Select
                          name={`warehouses.${index}.country`}
                          value={warehouse.country}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          displayEmpty
                        >
                          <MenuItem value="">Select</MenuItem>
                          <MenuItem value="India">India</MenuItem>
                          <MenuItem value="USA">USA</MenuItem>
                          <MenuItem value="UK">UK</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" mb={1}>
                        State*
                      </Typography>
                      <FormControl fullWidth>
                        <Select
                          name={`warehouses.${index}.state`}
                          value={warehouse.state}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          displayEmpty
                        >
                          <MenuItem value="">Select</MenuItem>
                          <MenuItem value="Maharashtra">Maharashtra</MenuItem>
                          <MenuItem value="Gujarat">Gujarat</MenuItem>
                          <MenuItem value="Karnataka">Karnataka</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" mb={1}>
                        City*
                      </Typography>
                      <FormControl fullWidth>
                        <Select
                          name={`warehouses.${index}.city`}
                          value={warehouse.city}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          displayEmpty
                        >
                          <MenuItem value="">Select</MenuItem>
                          <MenuItem value="Mumbai">Mumbai</MenuItem>
                          <MenuItem value="Pune">Pune</MenuItem>
                          <MenuItem value="Ahmedabad">Ahmedabad</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                ))}
              </Box>
            )}
          </FieldArray>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <Formik
            initialValues={initialValues}
            validationSchema={getValidationSchema(activeStep)}
            onSubmit={(values) => {}}
            enableReinitialize
          >
            {({ values, errors, touched, handleChange, handleBlur, setTouched, validateForm }) => (
              <Form>
                {renderStep(activeStep, values, errors, touched, handleChange, handleBlur)}

                <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 4 }}>
                  {activeStep > 0 && (
                    <Button onClick={handleBack} sx={{ mr: 1 }}>
                      Back
                    </Button>
                  )}
                  <Button
                    variant="contained"
                    onClick={() => handleNext(values, { setTouched, validateForm })}
                    disabled={authLoading || kycLoading}
                  >
                    {activeStep === steps.length - 1 ? 'Submit' : 'Next'}
                  </Button>
                </Box>
              </Form>
            )}
          </Formik>
        </Paper>
      </Container>
    </Box>
  );
};

export default CreateAccount;
