import React, { useState, MouseEvent, Suspense, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  MenuItem,
  Drawer,
  ListItemIcon,
  ListItemText,
  CssBaseline,
  Box,
  Link as MuiLink,
  Divider,
  Paper,
  InputBase,
  useMediaQuery,
  CircularProgress,
  Avatar,
} from "@mui/material";
import { ThemeProvider, useTheme } from "@mui/material/styles";

import {
  Menu as MenuIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Fullscreen,
  FullscreenExit,
  AccountCircle,
  AccountBox,
  Settings,
  DateRange,
  Business,
  Logout,
  CalendarMonth,
  Person,
} from "@mui/icons-material";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { lightTheme, darkTheme } from "../theme";
import SearchIcon from "@mui/icons-material/Search";
import { ILoginResponse, logout } from "./AuthService";
import {
  companyService,
  ISessionData,
} from "../Admin Tools/Company/CompanyService";
import dayjs from "dayjs";
import SidebarMenu from "./SidebarMenu";
import ChangePeriodDialog from "./ChangePeriodDialog";
import ChangeDateDialog from "./ChangeDateDialog";
const drawerWidth = 250;

const loadSyncfusionTheme = (isDarkMode: boolean) => {
  const themeName = isDarkMode ? "material-dark" : "material";
  const linkId = "syncfusion-theme";
  const href = `https://cdn.syncfusion.com/ej2/29.2.4/${themeName}.css`;
  let link = document.getElementById(linkId) as HTMLLinkElement | null;

  if (link) {
    link.href = href;
  } else {
    link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }
};

const MainLayout: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [sessionData, setSessionData] = useState<ISessionData>();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [changeDateOpen, setChangeDateOpen] = useState(false);
  const loginData = JSON.parse(
    localStorage.getItem("loginData") || "null"
  ) as ILoginResponse | null;

  const navigate = useNavigate();
  const theme = useTheme();

  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const isMediumScreen = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    loadSyncfusionTheme(isDarkMode);
  }, [isDarkMode]);

  const handleChangePeriod = () => {
    setIsDialogOpen(true);
  };

  const handleDateOpen = () => {
    setChangeDateOpen(true);
  };

  useEffect(() => {
    companyService
      .get_SessionDetail()
      .then((response) => {
        setSessionData(response.data);
        localStorage.setItem("sessionData", JSON.stringify(response.data));
      })
      .catch(() => {
        navigate("/selectCompany");
      });
  }, [navigate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === "F2") {
        e.preventDefault();
        handleChangePeriod();
        handleMenuClose();
      } else if (e.code === "F3") {
        e.preventDefault();
        navigate("/selectCompany");
        handleMenuClose();
      } else if (e.code === "F2") {
        e.preventDefault();
        handleDateOpen();
        handleMenuClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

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

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem("authToken");
    navigate("/login", { replace: true });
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

  return (
    <ThemeProvider theme={isDarkMode ? darkTheme : lightTheme}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={handleDrawerToggle}>
            <MenuIcon />
          </IconButton>

          <Typography variant="button" component="div" sx={{ flexGrow: 1 }}>
            {isMediumScreen && sessionData
              ? `${sessionData?.compCode} - (${dayjs(
                  sessionData?.startDate
                ).format("YY")} - ${dayjs(sessionData?.endDate).format("YY")})`
              : ""}
            {!isMediumScreen && sessionData
              ? `${sessionData?.companyName} - (${dayjs(
                  sessionData?.startDate
                ).format("YYYY")} - ${dayjs(sessionData?.endDate).format(
                  "YYYY"
                )})`
              : ""}
          </Typography>
          {!isSmallScreen && (
            <Box
              component={Paper}
              display="flex"
              sx={{
                alignItems: "center",
                borderRadius: "20px",
                height: "35px",
              }}
            >
              <IconButton type="button" aria-label="search">
                <SearchIcon />
              </IconButton>
              <Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />
              <InputBase
                sx={{ ml: 1, flex: 1 }}
                placeholder="Search Pages"
                inputProps={{ "aria-label": "search google maps" }}
              />
            </Box>
          )}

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
            <MenuItem component={Link} to="/profile" onClick={handleMenuClose}>
              <ListItemIcon>
                <AccountBox />
              </ListItemIcon>
              <ListItemText>Profile</ListItemText>
            </MenuItem>

            <MenuItem
              onClick={() => {
                handleChangePeriod();
                handleMenuClose();
              }}
            >
              <ListItemIcon>
                <CalendarMonth />
              </ListItemIcon>
              <ListItemText>Change Period : [Alt + F2]</ListItemText>
            </MenuItem>
            <MenuItem
              onClick={() => {
                handleDateOpen();
                handleMenuClose();
              }}
            >
              <ListItemIcon>
                <DateRange />
              </ListItemIcon>
              <ListItemText>Change Date : [F2]</ListItemText>
            </MenuItem>
            <MenuItem
              component={Link}
              to="/selectCompany"
              onClick={handleMenuClose}
            >
              <ListItemIcon>
                <Business />
              </ListItemIcon>
              <ListItemText>Change Company : [F3]</ListItemText>
            </MenuItem>
            <MenuItem component={Link} to="/settings" onClick={handleMenuClose}>
              <ListItemIcon>
                <Settings />
              </ListItemIcon>
              <ListItemText>Settings</ListItemText>
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout />
              </ListItemIcon>
              <ListItemText>Logout</ListItemText>
            </MenuItem>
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
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            textAlign: "center",
            alignItems: "center",
            width: "100%",
            p: 1,
          }}
        >
          <Avatar sx={{ width: 56, height: 56 }}>
            <Person fontSize="large" />
          </Avatar>
          <Typography variant="subtitle2">{loginData?.userName}</Typography>
          <Typography variant="caption" color="textSecondary">
            {sessionData?.companyName}
          </Typography>
        </Box>
        <SidebarMenu />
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
        <Suspense
          fallback={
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
          }
        >
          <Toolbar />
          <Outlet />
        </Suspense>
      </Box>
      <ChangePeriodDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
      />
      <ChangeDateDialog
        isOpen={changeDateOpen}
        onClose={() => setChangeDateOpen(false)}
      />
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

export default MainLayout;
