import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../AuthContext';
import { toast } from 'react-toastify';

// MUI components
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Avatar from '@mui/material/Avatar';

// MUI Icons
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import SaveIcon from '@mui/icons-material/Save';

const ProfilePage = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingEmail, setSavingEmail] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Delete modal state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/profile');
        setProfile(response.data);
        setEmail(response.data.email || '');
      } catch (error) {
        console.error(error);
        toast.error('Failed to load profile details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdateEmail = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.warning('Email cannot be empty.');
      return;
    }

    try {
      setSavingEmail(true);
      await api.put('/profile', { email });
      setProfile({ ...profile, email });
      toast.success('Email updated successfully!');
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to update email.';
      toast.error(msg);
    } finally {
      setSavingEmail(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.warning('Please fill in all password fields.');
      return;
    }
    if (newPassword.length < 6) {
      toast.warning('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    try {
      setSavingPassword(true);
      await api.put('/profile', {
        email: profile.email,
        currentPassword,
        newPassword
      });
      
      // Clear form
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed successfully!');
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to update password. Verify current password.';
      toast.error(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleteLoading(true);
      await api.delete('/profile');
      toast.success('Your account has been deleted successfully.');
      logout();
      navigate('/');
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete account.');
    } finally {
      setDeleteLoading(false);
      setDeleteOpen(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }} className="animate-fade-in">
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: -0.5, mb: 1 }}>
          Account Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your user profile details, email address, password, or delete account.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Profile Card Summary */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 2 }}>
              <Avatar 
                sx={{ 
                  bgcolor: 'primary.main', 
                  width: 90, 
                  height: 90, 
                  fontSize: '2rem', 
                  fontWeight: 800,
                  boxShadow: '0 4px 20px rgba(124, 90, 237, 0.25)',
                  mb: 1
                }}
              >
                {user?.username?.substring(0, 2).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {profile.username}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {profile.email}
                </Typography>
              </Box>
              
              <Divider sx={{ width: '100%', my: 1 }} />
              
              <Grid container spacing={2} sx={{ width: '100%', textAlign: 'left' }}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Uploaded Documents
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {profile.docCount}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Generated Summaries
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {profile.summaryCount}
                  </Typography>
                </Grid>
              </Grid>

              <Box sx={{ flexGrow: 1 }} />

              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteForeverIcon />}
                onClick={() => setDeleteOpen(true)}
                fullWidth
                sx={{ mt: 2, py: 1.2 }}
              >
                Delete Account
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Update Forms */}
        <Grid item xs={12} md={8}>
          <Stack spacing={4}>
            {/* Email Form */}
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
                  <EmailIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Update Email Address
                  </Typography>
                </Stack>
                <Box component="form" onSubmit={handleUpdateEmail} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  <TextField
                    label="Email Address"
                    type="email"
                    variant="outlined"
                    fullWidth
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<SaveIcon />}
                    disabled={savingEmail}
                    sx={{ py: 1.8, px: 3, flexShrink: 0 }}
                  >
                    {savingEmail ? <CircularProgress size={24} color="inherit" /> : 'Save'}
                  </Button>
                </Box>
              </CardContent>
            </Card>

            {/* Password Form */}
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
                  <LockIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Change Password
                  </Typography>
                </Stack>
                <Box component="form" onSubmit={handleUpdatePassword} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  <TextField
                    label="Current Password"
                    type="password"
                    variant="outlined"
                    fullWidth
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="New Password"
                        type="password"
                        variant="outlined"
                        fullWidth
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Confirm New Password"
                        type="password"
                        variant="outlined"
                        fullWidth
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </Grid>
                  </Grid>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<SaveIcon />}
                    disabled={savingPassword}
                    sx={{ py: 1.5, alignSelf: 'flex-start', px: 4, mt: 1 }}
                  >
                    {savingPassword ? <CircularProgress size={24} color="inherit" /> : 'Change Password'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      {/* Delete Dialog */}
      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        PaperProps={{ sx: { borderRadius: 4, p: 1 } }}
      >
        <DialogTitle id="delete-dialog-title" sx={{ fontWeight: 700 }}>
          {"Delete account permanently?"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you absolutely sure? This will delete your user account and all of your uploaded documents and generated summaries forever. This action is irreversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteAccount} 
            variant="contained" 
            color="error" 
            disabled={deleteLoading}
            autoFocus
          >
            {deleteLoading ? <CircularProgress size={24} color="inherit" /> : 'Confirm Delete'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default ProfilePage;
