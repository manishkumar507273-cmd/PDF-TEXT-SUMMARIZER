import React, { useState, useEffect, useContext } from 'react';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import { useColorScheme } from '@mui/material/styles';
import { toast } from 'react-toastify';
import api from '../api';

// MUI components
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';

// MUI Icons
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import HistoryIcon from '@mui/icons-material/History';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import SummarizeIcon from '@mui/icons-material/Summarize';
import ArticleIcon from '@mui/icons-material/Article';
import DeleteIcon from '@mui/icons-material/Delete';

const drawerWidth = 260;

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const { mode, setMode } = useColorScheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [historyList, setHistoryList] = useState([]);

  useEffect(() => {
    if (!user) return;
    const fetchHistory = async () => {
      try {
        const response = await api.get('/history');
        setHistoryList(response.data || []);
      } catch (error) {
        console.error('Failed to fetch history in sidebar', error);
      }
    };
    fetchHistory();
  }, [user, location.pathname]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/');
  };

  const handleDeleteSummary = async (e, id) => {
    e.stopPropagation();
    try {
      await api.delete(`/summary/${id}`);
      toast.success('Summary deleted successfully.');
      setHistoryList(prev => prev.filter(item => item.id !== id));
      if (location.pathname === `/summary/${id}`) {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Failed to delete summary', error);
      toast.error('Failed to delete summary.');
    }
  };

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'New Summary', icon: <CloudUploadIcon />, path: '/upload' },
    { text: 'Profile', icon: <PersonIcon />, path: '/profile' },
  ];

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', background: mode === 'dark' ? '#0b0f19' : '#ffffff' }}>
      <Toolbar sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2 }}>
        <SummarizeIcon sx={{ fontSize: 32, color: 'primary.main' }} />
        <Typography 
          variant="h6" 
          noWrap 
          className="animated-logo"
          sx={{ 
            fontWeight: 800, 
            letterSpacing: -0.5,
          }}
        >
          Briefly
        </Typography>
      </Toolbar>
      <Divider sx={{ borderColor: mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }} />
      
      {/* Primary Navigation Menu */}
      <List sx={{ px: 2, pt: 2, pb: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                onClick={() => {
                  navigate(item.path);
                  setMobileOpen(false);
                }}
                sx={{
                  borderRadius: 3,
                  py: 1,
                  px: 1.5,
                  backgroundColor: isActive 
                    ? 'rgba(124, 90, 237, 0.08)' 
                    : 'transparent',
                  color: isActive ? 'primary.main' : 'text.secondary',
                  '&:hover': {
                    backgroundColor: isActive 
                      ? 'rgba(124, 90, 237, 0.12)' 
                      : 'rgba(0, 0, 0, 0.02)',
                    color: isActive ? 'primary.main' : 'text.primary',
                    '& .MuiListItemIcon-root': {
                      color: isActive ? 'primary.main' : 'text.primary',
                    }
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <ListItemIcon 
                  sx={{ 
                    minWidth: 32, 
                    color: isActive ? 'primary.main' : 'text.secondary',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{ 
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.875rem'
                  }} 
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ mx: 2, my: 1, borderColor: mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }} />
      
      {/* Recent Summaries Title */}
      <Box sx={{ px: 2.5, py: 1 }}>
        <Typography 
          variant="caption" 
          sx={{ 
            fontWeight: 700, 
            textTransform: 'uppercase', 
            letterSpacing: 0.8,
            color: 'text.secondary',
            opacity: 0.6,
            fontSize: '0.72rem'
          }}
        >
          Recent Summaries
        </Typography>
      </Box>

      {/* Scrollable list of recent summaries */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 2, pb: 2 }}>
        {historyList.length === 0 ? (
          <Box sx={{ px: 1.5, py: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem', fontStyle: 'italic' }}>
              No summaries yet.
            </Typography>
          </Box>
        ) : (
          <List sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {historyList.map((sum) => {
              const isActive = location.pathname === `/summary/${sum.id}`;
              return (
                <ListItem 
                  key={sum.id} 
                  disablePadding
                  secondaryAction={
                    <IconButton 
                      edge="end" 
                      aria-label="delete"
                      onClick={(e) => handleDeleteSummary(e, sum.id)}
                      sx={{ 
                        opacity: 0, 
                        transition: 'opacity 0.2s ease',
                        color: 'text.secondary',
                        '&:hover': { color: 'error.main' },
                        p: 0.5,
                        mr: 0.2
                      }}
                      className="delete-btn"
                    >
                      <DeleteIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  }
                  sx={{
                    '&:hover .delete-btn': {
                      opacity: 1
                    }
                  }}
                >
                  <ListItemButton
                    onClick={() => {
                      navigate(`/summary/${sum.id}`);
                      setMobileOpen(false);
                    }}
                    sx={{
                      borderRadius: 2.5,
                      py: 0.75,
                      px: 1.5,
                      backgroundColor: isActive 
                        ? 'rgba(124, 90, 237, 0.08)' 
                        : 'transparent',
                      color: isActive ? 'primary.main' : 'text.secondary',
                      '&:hover': {
                        backgroundColor: isActive 
                          ? 'rgba(124, 90, 237, 0.12)' 
                          : 'rgba(0, 0, 0, 0.02)',
                        color: isActive ? 'primary.main' : 'text.primary',
                      },
                      transition: 'all 0.2s ease',
                      pr: 5
                    }}
                  >
                    <ListItemIcon 
                      sx={{ 
                        minWidth: 28, 
                        color: isActive ? 'primary.main' : 'text.secondary',
                      }}
                    >
                      <ArticleIcon sx={{ fontSize: 18 }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={sum.documentName || 'Pasted Text'} 
                      primaryTypographyProps={{ 
                        fontWeight: isActive ? 600 : 400,
                        fontSize: '0.825rem',
                        noWrap: true,
                        textOverflow: 'ellipsis',
                        overflow: 'hidden'
                      }} 
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>

      <Divider sx={{ borderColor: mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }} />
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontWeight: 700, fontSize: '0.9rem' }}>
          {user?.username?.substring(0, 2).toUpperCase() || 'US'}
        </Avatar>
        <Box sx={{ overflow: 'hidden' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, noWrap: true, textOverflow: 'ellipsis', overflow: 'hidden' }}>
            {user?.username}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Logged In
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <CssBaseline />
      
      {/* Top Navigation Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          boxShadow: 'none',
          backdropFilter: 'blur(12px)',
          backgroundColor: mode === 'dark' ? 'rgba(15, 23, 42, 0.75)' : 'rgba(248, 250, 252, 0.75)',
          borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* Theme Toggle Button */}
            <Tooltip title={mode === 'dark' ? 'Switch to Light' : 'Switch to Dark'}>
              <IconButton 
                onClick={() => setMode(mode === 'light' ? 'dark' : 'light')} 
                color="inherit"
                sx={{ 
                  borderRadius: 3, 
                  border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                  p: 1
                }}
              >
                {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
              </IconButton>
            </Tooltip>

            {/* Profile Dropdown */}
            <Tooltip title="Account menu">
              <IconButton
                onClick={handleMenuOpen}
                size="small"
                sx={{ ml: 0.5 }}
                aria-controls={anchorEl ? 'account-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={anchorEl ? 'true' : undefined}
              >
                <Avatar sx={{ bgcolor: 'primary.main', width: 38, height: 38, fontWeight: 700, fontSize: '0.95rem' }}>
                  {user?.username?.substring(0, 2).toUpperCase() || 'US'}
                </Avatar>
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Account Menu Popup */}
      <Menu
        anchorEl={anchorEl}
        id="account-menu"
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.1))',
            mt: 1.5,
            minWidth: 160,
            borderRadius: 3,
            border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
            '&::before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => navigate('/profile')} sx={{ py: 1.2, gap: 1 }}>
          <PersonIcon fontSize="small" color="action" />
          My Profile
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={handleLogout} sx={{ py: 1.2, gap: 1, color: 'error.main' }}>
          <LogoutIcon fontSize="small" color="error" />
          Logout
        </MenuItem>
      </Menu>

      {/* Drawer/Sidebar - Left */}
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
        aria-label="mailbox folders"
      >
        {/* Mobile Drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawerContent}
        </Drawer>
        {/* Desktop Permanent Drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2.5, sm: 4 },
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          pt: { xs: '88px', sm: '96px' },
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
