import React, { useState, MouseEvent, Suspense, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  MenuItem,
  Drawer,
  List,
  ListItemIcon,
  ListItemText,
  Link as MuiLink,
  Collapse,
  CssBaseline,
  Box,
  ListItemButton,
  Divider,
  useMediaQuery,
  CircularProgress,
} from "@mui/material";
import { ThemeProvider, useTheme } from "@mui/material/styles";
import ListIcon from "@mui/icons-material/List";
import HomeIcon from "@mui/icons-material/Home";
import PolicyIcon from "@mui/icons-material/Policy";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import FolderSharedIcon from "@mui/icons-material/FolderShared";
import BuildIcon from "@mui/icons-material/Build";
import {
  Menu as MenuIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Fullscreen,
  FullscreenExit,
  AccountCircle,
  ExpandLess,
  ExpandMore,
  AdminPanelSettings,
  Person,
} from "@mui/icons-material";
import BusinessIcon from "@mui/icons-material/Business";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { lightTheme, darkTheme } from "../theme";
import { logout } from "./AuthService";

const drawerWidth = 250;

const loadSyncfusionTheme = (isDarkMode: boolean) => {
  const themeName = isDarkMode ? 'material-dark' : 'material';
  const linkId = 'syncfusion-theme';
  const href = `https://cdn.syncfusion.com/ej2/29.2.4/${themeName}.css`;

  let link = document.getElementById(linkId) as HTMLLinkElement | null;

  if (link) {
    link.href = href;
  } else {
    link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
};

const AdminToolsLayout: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [adminToolsOpen, setAdminToolsOpen] = useState(false);
  const [devToolsOpen, setDevToolsOpen] = useState(false);

  const navigate = useNavigate();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    loadSyncfusionTheme(isDarkMode);
  }, [isDarkMode]);

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleThemeToggle = () => {
    setIsDarkMode((prevMode) => !prevMode);
  };

  const handleProfileMenuOpen = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullScreen(true);
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
      setIsFullScreen(false);
    }
  };

  const handleAdminToolsClick = () => {
    setAdminToolsOpen(!adminToolsOpen);
  };

  const handleDevToolsClick = () => {
    setDevToolsOpen(!devToolsOpen);
  };

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem("authToken");
    navigate("/login", { replace: true });
  };

  return (
    <ThemeProvider theme={isDarkMode ? darkTheme : lightTheme}>
      <CssBaseline />
      <AppBar
        color="primary"
        position="fixed"
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={handleDrawerToggle}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Admin Tools
          </Typography>

          <IconButton color="inherit" onClick={handleThemeToggle}>
            {isDarkMode ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
          <IconButton color="inherit" onClick={toggleFullScreen}>
            {isFullScreen ? <FullscreenExit /> : <Fullscreen />}
          </IconButton>
          <IconButton
            edge="end"
            color="inherit"
            onClick={handleProfileMenuOpen}
          >
            <AccountCircle />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem component={Link} to="/admin-profile">
              Profile
            </MenuItem>
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <Drawer
        variant={isSmallScreen ? "temporary" : "persistent"}
        open={drawerOpen}
        onClose={handleDrawerToggle}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
        }}
      >
        <Toolbar />
        <List>
          <ListItemButton component={Link} to="/admin-dashboard">
            <ListItemIcon>
              <AdminPanelSettings />
            </ListItemIcon>
            <ListItemText primary="Admin Dashboard" />
          </ListItemButton>
          <Divider />
          <ListItemButton onClick={handleAdminToolsClick}>
            <ListItemIcon>
              <HomeIcon />
            </ListItemIcon>
            <ListItemText primary="Admin Tools" />
            {adminToolsOpen ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={adminToolsOpen} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              <ListItemButton
                component={Link}
                to="/adminpanel/companyList"
                sx={{ pl: 4 }}
              >
                <ListItemIcon>
                  <BusinessIcon />
                </ListItemIcon>
                <ListItemText primary="Company Master" />
              </ListItemButton>
              <ListItemButton
                component={Link}
                to="/adminpanel/user-list"
                sx={{ pl: 4 }}
              >
                <ListItemIcon>
                  <Person />
                </ListItemIcon>
                <ListItemText primary="User Master" />
              </ListItemButton>
              <ListItemButton
                component={Link}
                to="/adminpanel/user_company"
                sx={{ pl: 4 }}
              >
                <ListItemIcon>
                  <FolderSharedIcon />
                </ListItemIcon>
                <ListItemText primary="User Company" />
              </ListItemButton>
              <ListItemButton
                component={Link}
                to="/adminpanel/user_role-list"
                sx={{ pl: 4 }}
              >
                <ListItemIcon>
                  <ManageAccountsIcon />
                </ListItemIcon>
                <ListItemText primary="User Role" />
              </ListItemButton>
            </List>
          </Collapse>
          <ListItemButton onClick={handleDevToolsClick}>
            <ListItemIcon>
              <BuildIcon />
            </ListItemIcon>
            <ListItemText primary="Developer Tools" />
            {devToolsOpen ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={devToolsOpen} timeout="auto" unmountOnExit>
            <ListItemButton
              component={Link}
              to="/adminpanel/menu"
              sx={{ pl: 4 }}
            >
              <ListItemIcon>
                <ListIcon />
              </ListItemIcon>
              <ListItemText primary="Menu Master" />
            </ListItemButton>
            <ListItemButton
              component={Link}
              to="/adminpanel/password_policy"
              sx={{ pl: 4 }}
            >
              <ListItemIcon>
                <PolicyIcon />
              </ListItemIcon>
              <ListItemText primary="Password Policy" />
            </ListItemButton>
          </Collapse>
        </List>
      </Drawer>
      <Box
        component="main"
        sx={{
          p: 2,
          ml: drawerOpen && !isSmallScreen ? `${drawerWidth}px` : 0,
          transition: (theme) =>
            theme.transitions.create(["margin", "width"], {
              easing: theme.transitions.easing.easeOut,
              duration: theme.transitions.duration.enteringScreen,
            }),
        }}
      >
        <Suspense fallback={
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            height="100vh"
          >
            <CircularProgress />
            <Box mt={2}>Loading...</Box>
          </Box>
        }>
          <Toolbar />
          <Outlet />
        </Suspense>
      </Box>
      <Box
        component="footer"
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          p: 0,
          textAlign: "center",
          backgroundColor: (theme) => theme.palette.background.paper,
        }}
      >
        <Typography align="center" variant="body2" color="textSecondary">
          © {new Date().getFullYear()} Finefix Infotech Private Ltd. All rights
          reserved.
          <MuiLink
            href="https://www.finefixinfotech.com"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ ml: 1 }}
          >
            www.finefixinfotech.com
          </MuiLink>
        </Typography>
      </Box>
    </ThemeProvider>
  );
};

export default AdminToolsLayout;
