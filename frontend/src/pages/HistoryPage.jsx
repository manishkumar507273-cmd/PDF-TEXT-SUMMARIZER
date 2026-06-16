import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { toast } from 'react-toastify';

// MUI components
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

// MUI Icons
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import HistoryIcon from '@mui/icons-material/History';
import CloseIcon from '@mui/icons-material/Close';

const HistoryPage = () => {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  // Delete modal state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSummaryId, setSelectedSummaryId] = useState(null);

  const fetchHistory = async (searchKeyword = '') => {
    try {
      setLoading(true);
      const url = searchKeyword ? `/history?keyword=${encodeURIComponent(searchKeyword)}` : '/history';
      const response = await api.get(url);
      setHistory(response.data || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory(keyword);
  };

  const handleClearSearch = () => {
    setKeyword('');
    fetchHistory('');
  };

  const openDeleteDialog = (id) => {
    setSelectedSummaryId(id);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setSelectedSummaryId(null);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedSummaryId) return;

    try {
      await api.delete(`/summary/${selectedSummaryId}`);
      toast.success('Summary deleted successfully.');
      // Refresh local list
      setHistory(history.filter(item => item.id !== selectedSummaryId));
      closeDeleteDialog();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete summary.');
    }
  };

  const handleExport = async (id, format) => {
    try {
      toast.info(`Generating ${format.toUpperCase()} download...`);
      const response = await api.get(`/export/${id}/${format}`, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], {
        type: format === 'pdf' ? 'application/pdf' : 'text/plain'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `summary_${id}.${format}`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success(`${format.toUpperCase()} downloaded!`);
    } catch (error) {
      console.error(error);
      toast.error(`Failed to export summary.`);
    }
  };

  return (
    <Box sx={{ width: '100%' }} className="animate-fade-in">
      
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: -0.5, mb: 1 }}>
          Summary History
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Browse, search, export or delete your previously generated document summaries.
        </Typography>
      </Box>

      {/* Search Bar */}
      <Card sx={{ mb: 4 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Box component="form" onSubmit={handleSearchSubmit} sx={{ display: 'flex', gap: 2 }}>
            <TextField
              placeholder="Search by keyword, document name..."
              variant="outlined"
              fullWidth
              size="medium"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: keyword && (
                  <InputAdornment position="end">
                    <IconButton onClick={handleClearSearch} size="small">
                      <CloseIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button 
              type="submit" 
              variant="contained" 
              color="primary"
              sx={{ px: 4 }}
            >
              Search
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Loading list */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : history.length === 0 ? (
        // Empty State
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <HistoryIcon sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>
            No summaries found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {keyword ? 'No results matched your search keyword.' : 'You have not created any summaries yet.'}
          </Typography>
          {keyword ? (
            <Button variant="outlined" onClick={handleClearSearch}>
              Clear Search Query
            </Button>
          ) : (
            <Button variant="contained" onClick={() => navigate('/upload')}>
              Create First Summary
            </Button>
          )}
        </Card>
      ) : (
        // History Cards Grid
        <Stack spacing={2.5}>
          {history.map((item) => (
            <Card key={item.id} sx={{ transition: 'all 0.2s ease' }}>
              <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={7}>
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {item.documentName || 'Direct Input Text'}
                      </Typography>
                      <Box 
                        sx={{ 
                          fontSize: '0.65rem', 
                          px: 1.5, 
                          py: 0.5, 
                          borderRadius: 99, 
                          bgcolor: 'rgba(124, 90, 237, 0.08)',
                          color: 'primary.main',
                          fontWeight: 700,
                          textTransform: 'uppercase'
                        }}
                      >
                        {item.summaryType}
                      </Box>
                      <Box 
                        sx={{ 
                          fontSize: '0.65rem', 
                          px: 1.5, 
                          py: 0.5, 
                          borderRadius: 99, 
                          bgcolor: 'rgba(79, 70, 229, 0.08)',
                          color: 'secondary.main',
                          fontWeight: 700,
                          textTransform: 'uppercase'
                        }}
                      >
                        {item.language}
                      </Box>
                    </Stack>
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      sx={{ 
                        mb: 2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {item.summarizedText}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Created: {new Date(item.createdAt).toLocaleDateString()} at {new Date(item.createdAt).toLocaleTimeString()}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} md={5}>
                    <Stack direction="row" spacing={1} justifyContent={{ xs: 'start', md: 'end' }} alignItems="center">
                      <Button
                        variant="outlined"
                        startIcon={<VisibilityIcon />}
                        onClick={() => navigate(`/summary/${item.id}`)}
                        size="small"
                      >
                        View
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={() => handleExport(item.id, 'pdf')}
                        size="small"
                      >
                        PDF
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={() => handleExport(item.id, 'txt')}
                        size="small"
                      >
                        TXT
                      </Button>
                      <IconButton 
                        color="error" 
                        onClick={() => openDeleteDialog(item.id)}
                        sx={{ border: '1px solid rgba(211, 47, 47, 0.2)', borderRadius: 2 }}
                        size="small"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={closeDeleteDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        PaperProps={{ sx: { borderRadius: 4, p: 1 } }}
      >
        <DialogTitle id="alert-dialog-title" sx={{ fontWeight: 700 }}>
          {"Confirm summary deletion"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this summary record? This action is permanent and cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeDeleteDialog} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HistoryPage;
