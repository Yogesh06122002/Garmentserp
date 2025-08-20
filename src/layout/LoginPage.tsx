/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Avatar,
  Button,
  Link,
  Paper,
  TextField,
  ThemeProvider,
  Typography,
  Snackbar,
  Alert,
  InputAdornment,
} from '@mui/material';
import { Box, Container, Grid, Stack } from '@mui/system';
import MailIcon from '@mui/icons-material/Mail';
import LockIcon from '@mui/icons-material/Lock';
import { deepOrange } from '@mui/material/colors';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { lightTheme } from '../theme';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { ILoginRequest, login } from './AuthService';
import login_sideImg from '../assets/images/login_sideImg.png';
import brandImage from '../assets/images/brand.png';
import login_background from '../assets/images/login_background.jpg';
import { jwtDecode } from 'jwt-decode';

interface JwtPayload {
  exp: number;
}

const isTokenValid = (token: string | null): boolean => {
  if (!token) return false;
  try {
    const decoded = jwtDecode<JwtPayload>(token);
    const now = Date.now() / 1000;
    return decoded.exp > now;
  } catch {
    return false;
  }
};

const LoginPage = () => {
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const initialValues: ILoginRequest = {
    email: '',
    password: '',
    lattitude: '',
    longtitude: '',
    device: '',
  };

  const validationSchema = Yup.object({
    email: Yup.string()
      .required('Email is required')
      .email('Invalid email')
      .min(5)
      .max(100),
    password: Yup.string().required('Password is required').min(5).max(15),
  });

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (isTokenValid(token)) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values) => {
      try {
        const response = await login(values);
        if (response.data) {
          localStorage.setItem('loginData', JSON.stringify(response.data));
          localStorage.setItem('authToken', response.data.token);
          navigate('/gateway', { replace: true });
        }
      } catch (error) {
        setErrorMessage('Invalid credentials. Please try again.');
        setOpenSnackbar(true);
      }
    },
  });

  return (
    <ThemeProvider theme={lightTheme}>
      <Box
        sx={{
          minHeight: '100vh',
          backgroundImage: `linear-gradient(rgba(255,255,255,0.85), rgba(255,255,255,0.85)), url(${login_background})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          px: 2,
        }}
      >
        <Container maxWidth="md">
          <Paper elevation={6} sx={{ borderRadius: 4, overflow: 'hidden' }}>
            <Grid container>
              {/* Image Section */}
              <Grid
                size={{ md: 6, sm: 12, xs: 12 }}
                sx={{
                  display: { xs: 'none', sm: 'none', md: 'flex' },
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: '#f5f5f5',
                  p: 3,
                }}
              >
                <Typography
                  variant="h4"
                  color="primary"
                  gutterBottom
                  fontWeight={600}
                >
                  Garments ERP
                </Typography>
                <img
                  src={login_sideImg}
                  alt="Login Illustration"
                  style={{ maxWidth: '100%', height: 'auto' }}
                />
              </Grid>

              {/* Login Form Section */}
              <Grid size={{ md: 6, sm: 12, xs: 12 }} sx={{ px: 4, py: 6 }}>
                <Box display="flex" justifyContent="center" mb={2}>
                  <Avatar
                    src={brandImage}
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: deepOrange[500],
                      boxShadow: 3,
                    }}
                  />
                </Box>
                <Typography variant="h6" align="center" mb={3}>
                  Sign in to your account
                </Typography>
                <form onSubmit={formik.handleSubmit}>
                  <Stack spacing={3}>
                    <TextField
                      label="Email"
                      name="email"
                      type="email"
                      fullWidth
                      autoFocus
                      placeholder="Enter email"
                      value={formik.values.email}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.email && Boolean(formik.errors.email)}
                      helperText={formik.touched.email && formik.errors.email}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <MailIcon />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                    <TextField
                      label="Password"
                      name="password"
                      type="password"
                      fullWidth
                      placeholder="Enter password"
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.password && Boolean(formik.errors.password)}
                      helperText={formik.touched.password && formik.errors.password}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <LockIcon />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      color="warning"
                      size="large"
                    >
                      Login
                    </Button>
                    <Typography align="center">
                      <Link
                        component={RouterLink}
                        to="/forgot-password"
                        underline="hover"
                        color="primary"
                      >
                        Forgot Password?
                      </Link>
                    </Typography>
                  </Stack>
                </form>
              </Grid>
            </Grid>
          </Paper>
        </Container>

        {/* Footer */}
        <Typography
          variant="body2"
          color="text.secondary"
          align="center"
          sx={{ mt: 3 }}
        >
          © {new Date().getFullYear()}{' '}
          <Link
            href="http://www.finefixinfotech.com"
            target="_blank"
            rel="noopener"
            underline="hover"
            color="inherit"
          >
            Finefix Infotech Private Limited
          </Link>
        </Typography>

        {/* Snackbar */}
        <Snackbar
          open={openSnackbar}
          autoHideDuration={6000}
          onClose={() => setOpenSnackbar(false)}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setOpenSnackbar(false)}
            severity="error"
            variant="filled"
            sx={{ width: '100%' }}
          >
            {errorMessage}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
};

export default LoginPage;
