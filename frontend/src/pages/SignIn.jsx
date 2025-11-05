import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
  Link
} from '@mui/material';
import { Visibility, VisibilityOff, ArrowForward } from '@mui/icons-material';
import { toast } from 'react-toastify';

import { login, reset } from '../redux/slices/authSlice';

const validationSchema = Yup.object({
  emailOrPhone: Yup.string().required('E-mail or phone number is required'),
  password: Yup.string().required('Password is required'),
  agreeToTerms: Yup.boolean().oneOf([true], 'You must agree to the terms')
});

const SignIn = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }

    if (isSuccess || user) {
      navigate('/sellers');
    }

    dispatch(reset());
  }, [user, isError, isSuccess, message, navigate, dispatch]);

  const initialValues = {
    emailOrPhone: '',
    password: '',
    agreeToTerms: false
  };

  const handleSubmit = (values) => {
    dispatch(login({
      emailOrPhone: values.emailOrPhone,
      password: values.password
    }));
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={10}
          sx={{
            p: 5,
            borderRadius: 2,
            backgroundColor: 'rgba(255, 255, 255, 0.95)'
          }}
        >
          <Box textAlign="center" mb={4}>
            <Typography variant="h4" component="h1" fontWeight="600" gutterBottom>
              Sign In
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Let's build something greate
            </Typography>
          </Box>

          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched, values, handleChange, handleBlur }) => (
              <Form>
                <Box mb={3}>
                  <Typography variant="body2" mb={1} fontWeight="500">
                    E-mail or phone number
                  </Typography>
                  <TextField
                    fullWidth
                    name="emailOrPhone"
                    placeholder="Enter your E-mail or phone number"
                    value={values.emailOrPhone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.emailOrPhone && Boolean(errors.emailOrPhone)}
                    helperText={touched.emailOrPhone && errors.emailOrPhone}
                    variant="outlined"
                  />
                </Box>

                <Box mb={3}>
                  <Typography variant="body2" mb={1} fontWeight="500">
                    Password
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
                    variant="outlined"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                </Box>

                <Box mb={3}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        name="agreeToTerms"
                        checked={values.agreeToTerms}
                        onChange={handleChange}
                        color="primary"
                      />
                    }
                    label={
                      <Typography variant="body2" color="textSecondary">
                        By continuing, you agree to our{' '}
                        <Link href="#" underline="hover">
                          Terms of Service
                        </Link>{' '}
                        and acknowledge our{' '}
                        <Link href="#" underline="hover">
                          Privacy Policy
                        </Link>
                        .
                      </Typography>
                    }
                  />
                  {touched.agreeToTerms && errors.agreeToTerms && (
                    <Typography variant="caption" color="error" display="block" ml={4}>
                      {errors.agreeToTerms}
                    </Typography>
                  )}
                </Box>

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={isLoading}
                  endIcon={<ArrowForward />}
                  sx={{
                    py: 1.5,
                    textTransform: 'none',
                    fontSize: '16px',
                    fontWeight: '500',
                    borderRadius: 1
                  }}
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </Button>
              </Form>
            )}
          </Formik>

          <Box textAlign="center" mt={3}>
            <Typography variant="body2" color="textSecondary">
              Don't have an account?{' '}
              <Link
                component="button"
                variant="body2"
                underline="hover"
                onClick={() => navigate('/create-account')}
                sx={{ fontWeight: 600, cursor: 'pointer' }}
              >
                Register here
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default SignIn;
