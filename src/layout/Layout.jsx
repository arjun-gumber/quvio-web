import { useState } from 'react';
import { Box, Container, useMediaQuery, useTheme } from '@mui/material';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { Outlet } from 'react-router-dom';

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const handleSidebarToggle = () => {
    if (isDesktop) {
      setCollapsed((prev) => !prev);
    } else {
      setMobileOpen((prev) => !prev);
    }
  };

  return (
  <Box
  sx={{
    display: "flex",
    height: "100vh",
    overflow: "hidden",
    bgcolor: "background.default",
     mt: '64px', // topb
  }}
>
  {/* Fixed Sidebar */}
  
  <Sidebar
    mobileOpen={mobileOpen}
    onDrawerToggle={handleSidebarToggle}
    collapsed={collapsed}
    sx={{
      position: "fixed",
      left: 0,
      top: 64,                 // height of topbar
      height: "calc(100vh - 64px)",
      zIndex: 99,
    }}
  />

  {/* Topbar (Fixed) */}
  <Box
    sx={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      height: 64,
      zIndex: 1300,
      bgcolor: "background.paper",
      borderBottom: "1px solid #E4E6EB",
    }}
  >
    <Topbar onDrawerToggle={handleSidebarToggle} />
  </Box>

  {/* MAIN CONTENT AREA */}
<Box
  sx={{
    flex: 1,
    display: "flex",
    flexDirection: "column",
    ml: collapsed ? "0px" : "0px",
    mt: "0px",
    overflowY: "auto",
    transition: "all 0.3s ease",
    backgroundImage: "url('/bg.png')",
    backgroundSize: "cover",        // responsive
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center",
    minHeight: "100vh"
  }}
>

    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Outlet />
    </Container>
  </Box>
</Box>

  );
}
