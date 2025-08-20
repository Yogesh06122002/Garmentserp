import React, { useRef } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  Stack,
  ButtonBase,
  Avatar,
} from "@mui/material";
import { useArrowKeyNavigation } from "../components/useArrowKeyNavigation";
import { useNavigate } from "react-router-dom";
import { logout } from "./AuthService";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";
import BusinessIcon from "@mui/icons-material/Business";
import LockResetIcon from "@mui/icons-material/LockReset";
import AddBusinessIcon from "@mui/icons-material/AddBusiness";
import brandImage from '../assets/images/brand.png'
import login_background from '../assets/images/login_background.jpg';
import { deepOrange } from "@mui/material/colors";

const gatewayOptions = [
  {
    label: "Choose Company",
    icon: <BusinessIcon fontSize="large" />,
    path: "/selectCompany",
  },
  {
    label: "Change Password",
    icon: <LockResetIcon fontSize="large" />,
    path: "/changePassword",
  },
  {
    label: "Create Company",
    icon: <AddBusinessIcon fontSize="large" />,
    path: "/create_company",
  },
  {
    label: "Control Panel",
    icon: <SettingsIcon fontSize="large" />,
    path: "/adminpanel",
  },
];

export const Gateway: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  useArrowKeyNavigation(containerRef);

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem("authToken");
    navigate("/login", { replace: true });
  };

  return (
    <Box
      sx={{
        height: "100vh",
        width: "100vw",
         backgroundImage: `linear-gradient(rgba(255,255,255,0.85), rgba(255,255,255,0.85)), url(${login_background})`,
          backgroundSize: 'cover',
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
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
          <Typography variant="h5" fontWeight={600} align="center" color="primary" gutterBottom>
            Gateway
          </Typography>
          <Stack spacing={2} ref={containerRef}>
            {gatewayOptions.map((opt, index) => (
              <ButtonBase
                key={index}
                onClick={() => navigate(opt.path, { replace: true })}
                sx={{
                  width: "100%",
                  p: 2,
                  borderRadius: 2,
                  border: "1px solid #ddd",
                  boxShadow: 3,
                  backgroundColor: "#fafafa",
                  justifyContent: "flex-start",
                  "&:hover": {
                    boxShadow: 6,
                    backgroundColor: "#f0f0f0",
                  },
                  "&:focus": {
                    outline: "2px solid #1976d2",
                    outlineOffset: "2px",
                  },
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  {opt.icon}
                  <Typography variant="h6">{opt.label}</Typography>
                </Stack>
              </ButtonBase>
            ))}

            {/* Logout Button */}
            <ButtonBase
              onClick={handleLogout}
              sx={{
                width: "100%",
                p: 2,
                borderRadius: 2,
                border: "1px solid #ddd",
                boxShadow: 3,
                backgroundColor: "#fff3e0",
                justifyContent: "flex-start",
                "&:hover": {
                  boxShadow: 6,
                  backgroundColor: "#ffe0b2",
                },
                "&:focus": {
                  outline: "2px solid #d32f2f",
                  outlineOffset: "2px",
                },
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <LogoutIcon fontSize="large" color="error" />
                <Typography variant="h6" color="error">
                  Logout
                </Typography>
              </Stack>
            </ButtonBase>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};
