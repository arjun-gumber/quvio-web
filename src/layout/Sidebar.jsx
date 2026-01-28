import {
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ThemeProvider,
  Typography,
} from '@mui/material';

import {
  ChevronLeft,
  Dashboard,
  Insights as InsightsIcon,
  Notifications as NotificationsIcon,
  NotificationsOff as NotificationsOffIcon,
  TrackChanges
} from '@mui/icons-material';

import { useLocation, useNavigate } from 'react-router-dom';
import { componentTheme } from '../components/theme';

function Sidebar({ mobileOpen, onDrawerToggle, collapsed = false }) {
  const navigate = useNavigate();
  const location = useLocation();

  const drawerWidth = collapsed ? 64 : 240;

  const mainItems = [
    { label: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    { label: 'Alerts (with RCA)', icon: <NotificationsIcon />, path: '/alerts-with-rca' },
    { label: 'Alerts (without RCA)', icon: <NotificationsOffIcon />, path: '/alerts-no-rca' },
    { label: 'Triggers', icon: <TrackChanges />, path: '/triggers' },
  ];

  const analyticsItems = [
    { label: 'Root Causes', icon: <InsightsIcon />, path: '/rca-t' },
  ];

  const handleNavClick = (path) => {
    navigate(path);
    // on desktop we don’t close drawer; on mobile Layout will call this with mobileOpen
  };

  const renderDrawerContent = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}


      {/* NAV SECTIONS */}
      <Box sx={{ flex: 1, py: 2, overflow: 'auto' }}>
        {/* Main section label */}
        <IconButton
          onClick={onDrawerToggle}
          sx={{
            position: "absolute",
            top: 0,        // adjust as needed
            right: -10,
            mt: "10px", // float outside the sidebar
            zIndex: 4000,
            width: 22,
            height: 22,
            borderRadius: "50%",
            backgroundColor: "#fff",
            border: "1px solid #E4E6EB",
            boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
            transition: "all 0.3s ease",
            transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
            "&:hover": {
              backgroundColor: "#f5f5f5",
            },
          }}
        >
          <ChevronLeft sx={{ fontSize: "17px", color: "black" }} />
        </IconButton>

        {/* Main items */}
        <List disablePadding>

          <Box sx={{ mt: "20px" }}>
            {mainItems.map((item) => {
              const active = location.pathname === item.path;
              return (

                <ListItem key={item.label} disablePadding sx={{ px: 1 }}>
                  <ListItemButton
                    onClick={() => handleNavClick(item.path)}
                    sx={{
                      borderRadius: 2,
                      mb: 0.5,
                      bgcolor: active ? '#d2e7ff' : 'transparent',
                      color: active ? '#23679d' : 'text.secondary',
                      '&:hover': {
                        bgcolor: active ? '#d2e7ff' : 'action.hover',
                        color: active ? '#23679d' : '#0B1721'
                      },
                      minHeight: 44,
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      px: collapsed ? 1 : 2,
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: 'inherit',
                        minWidth: collapsed ? 0 : 40,
                        mr: collapsed ? 0 : 1,
                        justifyContent: 'center',
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primary={item.label}
                        slotProps={{
                          primary: {
                            sx: {
                              fontSize: '0.875rem',
                              fontWeight: active ? 700 : 600,
                              letterSpacing: 0.1,
                              color: 'inherit'
                            },
                          },
                        }}
                      />
                    )}
                  </ListItemButton>
                </ListItem>

              );
            })}
          </Box>
        </List>

        {/* Analytics / RCA section */}
        {analyticsItems.length > 0 && (
          <Box sx={{ mt: 1 }}>
            {!collapsed ? (
              <Typography
                variant="body2"
                sx={{
                  px: 2,
                  mb: 1,
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  fontWeight: 500,
                  fontSize: '0.7rem',
                  letterSpacing: 1,
                }}
              >
                Analytics
              </Typography>
            ) :
              <Divider sx={{ mb: 1, borderBottomWidth: 2.5, width: "60%", ml: "20%", borderColor: '#C0C3C5' }} />
            }
            <List disablePadding>
              {analyticsItems.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <ListItem key={item.label} disablePadding sx={{ px: 1 }}>
                    <ListItemButton
                      onClick={() => handleNavClick(item.path)}
                      sx={{
                        borderRadius: 2,
                        mb: 0.5,
                        bgcolor: active ? '#d2e7ff' : 'transparent',
                        color: active ? '#23679d' : 'text.secondary',
                        '&:hover': {
                          bgcolor: active ? '#d2e7ff' : 'action.hover',
                          color: active ? '#23679d' : '#0B1721'
                        },
                        minHeight: 44,
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        px: collapsed ? 1 : 2,
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          color: 'inherit',
                          minWidth: collapsed ? 0 : 40,
                          mr: collapsed ? 0 : 1,
                          justifyContent: 'center',
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      {!collapsed && (
                        <ListItemText
                          primary={item.label}
                          slotProps={{
                            primary: {
                              sx: {
                                fontSize: '0.875rem',
                                fontWeight: active ? 700 : 600,
                                letterSpacing: 0.1,
                                color: 'inherit',
                              },
                            },
                          }}
                        />
                      )}
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Box>
        )}
      </Box>

    </Box>
  );

  return (
    <ThemeProvider theme={componentTheme}>
      {/* Permanent drawer for DESKTOP */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: collapsed ? 80 : drawerWidth,
          zIndex: 999,   // <-- Add this
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: collapsed ? 80 : drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            transition: 'width 0.3s ease',
            position: 'fixed',
            top: 65, // height of Topbar
            left: 0,
            height: 'calc(100vh - 64px)',
            overflow: 'visible',
            zIndex: 999
          },
        }}
        open
      >
        {renderDrawerContent()}
      </Drawer>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', lg: 'none' }, // <-- FIXED
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            top: 64,
            height: 'calc(100vh - 64px)',
          },
        }}
      >
        {renderDrawerContent()}
      </Drawer>
    </ThemeProvider>
  );
}

export default Sidebar;
