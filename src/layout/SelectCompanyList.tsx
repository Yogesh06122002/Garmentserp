import {
  Paper,
  Typography,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  ListItemAvatar,
  Avatar,
  CircularProgress,
  colors,
} from '@mui/material';
import { Box, Container } from '@mui/system';
import { useEffect, useRef, useState } from 'react';
import { useArrowKeyNavigation } from '../components/useArrowKeyNavigation';
import { ILoginResponse, set_SessionCompany } from './AuthService';
import { useNavigate } from 'react-router-dom';
import {
  companyService,
  IAuthCompany,
} from '../Admin Tools/Company/CompanyService';
import dayjs from 'dayjs';
import brandImage from '../assets/images/brand.png';
import login_background from '../assets/images/login_background.jpg';
import { deepOrange } from '@mui/material/colors';

export const SelectCompanyList = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [companyies, setCompanyies] = useState<IAuthCompany[]>([]);
  const [loginData, setLoginData] = useState<ILoginResponse>();
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  useArrowKeyNavigation(containerRef);

  useEffect(() => {
    setLoading(true);
    const data = localStorage.getItem('loginData');
    if (data) {
      setLoginData(JSON.parse(data));
    }
    companyService
      .getAuthCompanyies()
      .then((response) => {
        setCompanyies(response.data);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleCompanyClick = (item: IAuthCompany) => {
    if (item) {
      set_SessionCompany(item.compID).then((response) => {
        if (response.status === 200) {
          navigate('/', { replace: true });
        }
      });
    }
  };

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        navigate('/gateway', { replace: true });
      }
    };
    document.addEventListener('keydown', handleKeyPress);
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [navigate]);

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      height="100vh"
      sx={{
        backgroundImage: `linear-gradient(rgba(255,255,255,0.85), rgba(255,255,255,0.85)), url(${login_background})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        px: 2,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={6}
          sx={{
            position: "relative",
            pt: 6,
            pb: 4,
            px: 4,
            borderRadius: 4,
            backdropFilter: "blur(8px)",
            backgroundColor: "rgba(255,255,255,0.85)",
          }}
        >
          <Box
            display="flex"
            justifyContent="center"
            sx={{
              position: "absolute",
              top: "-40px",
              left: 0,
              right: 0,
            }}
          >
            <Avatar
              src={brandImage} // your logo or user image
              sx={{
                width: 80,
                height: 80,
                bgcolor: deepOrange[400],
                border: "4px solid white",
                boxShadow: 2,
              }}
            />
          </Box>
          <Box px={2} pt={3} pb={1}>
            <Typography variant="h6" color="primary" align="center">
              Hi {loginData?.userName}, Choose your Company
            </Typography>
          </Box>
          <Divider />
          <Box ref={containerRef} maxHeight={500} overflow="auto" px={2} py={2}>
            {loading ? (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                height="30vh"
              >
                <CircularProgress />
              </Box>
            ) : (
              <List dense>
                {companyies.map((item, index) => (
                  <Box key={index}>
                    <ListItemButton
                      dense
                      autoFocus={index === 0}
                      onClick={() => handleCompanyClick(item)}
                    >
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            height: 35,
                            width: 35,
                            bgcolor: colors.blue[900],
                          }}
                        >
                          {item.companyName.substring(0, 2).toUpperCase()}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={item.companyName}
                        secondary={
                          item.lastLoginDate
                            ? `Last visited on ${dayjs(
                              item.lastLoginDate
                            ).format('DD-MMM-YYYY hh:mm A')}`
                            : 'No login record'
                        }
                      />
                    </ListItemButton>
                    {index !== companyies.length - 1 && (
                      <Divider variant="inset" />
                    )}
                  </Box>
                ))}
              </List>
            )}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};
