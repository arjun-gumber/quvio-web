import {
  NotificationsNone
} from '@mui/icons-material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography
} from '@mui/material';
import { alpha, styled, ThemeProvider } from '@mui/material/styles';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { componentTheme } from '../components/theme';
import { operatorMap } from '../utils/operatorMap'; // ✅ adjust path

const SearchRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  width: 520,
  maxWidth: '60%',
  background: '#f8fafc',
  borderRadius: 999,
  padding: '8px 14px',
  border: `1px solid ${alpha(theme.palette.common.black, 0.06)}`,
}));

export default function Topbar({ onDrawerToggle }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();

  // ✅ Get user + operator/clinic name (same idea as Home.jsx)
  let operatorName = 'User';
  try {
    const stored = localStorage.getItem('user');
    if (stored) {
      const user = JSON.parse(stored);
      // Prefer operatorMap, fall back to client_name or generic
      operatorName =
        operatorMap[user.user_id] ||
        user.client_name ||
        'Unknown Client';
    }
  } catch (e) {
    console.error('Error reading user from localStorage', e);
  }

  const handleProfileOpen = (e) => setAnchorEl(e.currentTarget);
  const handleProfileClose = () => setAnchorEl(null);

  const handleLogout = () => {
    localStorage.removeItem('user');
    handleProfileClose();
    navigate('/login');
  };

  const handleClick = () => {
     navigate('/triggers');
  }

  return (
    <ThemeProvider theme={componentTheme}>
    <AppBar
      position="static"
      color="transparent"
      elevation={0}
      sx={{
        borderBottom: '1px solid rgba(15,23,42,0.06)',
        bgcolor: '#ffffff',
        px: 0,
      }}
    >

      <Toolbar
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          minHeight: 64,
        }}
      >
        <Box
        >
          <img src="/Quivio_Logo.svg" alt="Logo"  onClick={handleClick} style={{ width: 100, height: 'auto', cursor:"pointer" }} />
        </Box>
        {/* LEFT SECTION: toggle icon + search */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {/* <IconButton
            onClick={onDrawerToggle}
            size="small"
            sx={{
              width: 40,
              height: 40,
              borderRadius: 1.4,
              border: '1px solid rgba(15,23,42,0.08)',
              bgcolor: '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              '&:hover': {
                bgcolor: '#eef2ff',
              },
            }}
          >
            <MenuIcon fontSize="small" />
          </IconButton> */}

          {/* <SearchRoot>
            <SearchIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
            <InputBase
              placeholder="Search customers, campaigns,"
              inputProps={{ 'aria-label': 'search' }}
              sx={{ width: '100%', fontSize: 14 }}
            />
          </SearchRoot> */}
        </Box>

        {/* RIGHT SECTION: notifications + operator/clinic name + menu */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Tooltip title="Notification">
          <IconButton
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: '#f8fafc',
              '&:hover': { bgcolor: '#eef2ff' },
            }}
          >
            <NotificationsNone />
          </IconButton>
</Tooltip>
          {/* ✅ Operator/clinic name + avatar + dropdown (like your Home header) */}
          <Box
            onClick={handleProfileOpen}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 1.5,
              py: 0.5,
              borderRadius: 999,
              bgcolor: '#f8fafc',
              border: '1px solid rgba(15,23,42,0.08)',
              cursor: 'pointer',
              '&:hover': {
                bgcolor: '#eef2ff',
                borderColor: 'rgba(37,99,235,0.4)',
              },
            }}
          >
            <Avatar sx={{ width: 26, height: 26, fontSize: 13 }}>
              {operatorName?.[0] || 'U'}
            </Avatar>
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, maxWidth: 140 }}
              noWrap
            >
              {operatorName}
            </Typography>
            <KeyboardArrowDownIcon sx={{ fontSize: 18 }} />
          </Box>
        </Box>
      </Toolbar>

      {/* Profile / client menu (includes Logout like before) */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            width: 160, // ⬅️ make menu wider
            borderRadius: 3,
            backgroundColor: '#fff', 
            boxShadow: "0px 4px 15px rgba(0,0,0,0.12)",
            p: 1, // inner padding
             transition: 'none'        // 
          }
        }}
      >
        <MenuItem
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            py: 1.5,
            px: 2,
            '&:hover': {
              backgroundColor: '#C3DAEC',
            }
          }}
        >
          <Typography variant='body2' sx={{ fontWeight: 500 }}>
            Logout
          </Typography>
        </MenuItem>
      </Menu>

    </AppBar>
    </ThemeProvider>
  );
}
