import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../AuthContext';
import { toast } from 'react-toastify';
import FileDropzone from '../components/FileDropzone';

// MUI components
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import Backdrop from '@mui/material/Backdrop';

// MUI Icons
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ArticleIcon from '@mui/icons-material/Article';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const DashboardPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(0);
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [summaryType, setSummaryType] = useState('concise');

  const summaryTypes = [
    { value: 'concise', label: 'Concise Summary', desc: 'Brief, general overview' },
    { value: 'detailed', label: 'Detailed Summary', desc: 'Deep dive, comprehensive analysis' },
    { value: 'bullet_point', label: 'Bullet Points', desc: 'Key takeaways listed sequentially' },
    { value: 'executive', label: 'Executive Summary', desc: 'Professional, high-level outline' }
  ];

  // Listen for sidebar "+ New Summary" reset event
  useEffect(() => {
    const handleReset = () => {
      setFile(null);
      setRawText('');
      setSummaryType('concise');
      setActiveTab(0);
    };
    window.addEventListener('reset-dashboard', handleReset);
    return () => {
      window.removeEventListener('reset-dashboard', handleReset);
    };
  }, []);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleGenerateSummary = async () => {
    if (activeTab === 0) {
      if (!file) {
        toast.warning('Please select a PDF file first.');
        return;
      }
      const formData = new FormData();
      formData.append('file', file);

      try {
        setLoading(true);
        setLoadingMessage('Uploading PDF and extracting text...');
        
        // 1. Upload PDF
        const uploadRes = await api.post('/documents/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        const docId = uploadRes.data.id;

        // 2. Generate Summary
        setLoadingMessage('Generating your summary...');
        const summaryRes = await api.post('/summarize', {
          documentId: docId,
          summaryType: summaryType
        });
        
        toast.success('Summary generated successfully!');
        navigate(`/summary/${summaryRes.data.id}`);
      } catch (error) {
        console.error(error);
        const msg = error.response?.data?.message || 'Failed to generate summary.';
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    } else {
      if (!rawText.trim()) {
        toast.warning('Please enter some text first.');
        return;
      }
      if (rawText.length < 50) {
        toast.warning('Text is too short. Please enter at least 50 characters.');
        return;
      }

      try {
        setLoading(true);
        setLoadingMessage('Saving text document...');

        // 1. Upload Text
        const uploadRes = await api.post('/documents/upload', { text: rawText });
        const docId = uploadRes.data.id;

        // 2. Generate Summary
        setLoadingMessage('Generating your summary...');
        const summaryRes = await api.post('/summarize', {
          documentId: docId,
          summaryType: summaryType
        });

        toast.success('Summary generated successfully!');
        navigate(`/summary/${summaryRes.data.id}`);
      } catch (error) {
        console.error(error);
        const msg = error.response?.data?.message || 'Failed to generate summary.';
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Box sx={{ width: '100%' }} className="animate-fade-in">
      {/* Backdrop loader */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1, flexDirection: 'column', gap: 2 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {loadingMessage}
        </Typography>
      </Backdrop>

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: -0.5, mb: 1 }}>
          Welcome to Briefly, {user?.username || 'User'}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Generate high-quality summaries from PDF documents or pasted text instantly.
        </Typography>
      </Box>

      {/* Interactive Workspace */}
      <Grid container spacing={4}>
        {/* Left: Input Panel */}
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: { xs: 3, sm: 4 }, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                1. Input Document
              </Typography>

              <Tabs 
                value={activeTab} 
                onChange={handleTabChange} 
                sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
              >
                <Tab label="PDF File" icon={<CloudUploadIcon />} iconPosition="start" />
                <Tab label="Paste Text" icon={<ArticleIcon />} iconPosition="start" />
              </Tabs>

              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                {activeTab === 0 ? (
                  <FileDropzone 
                    onFileSelected={(f) => setFile(f)} 
                    selectedFile={file} 
                    onClear={() => setFile(null)} 
                  />
                ) : (
                  <Stack spacing={1} sx={{ width: '100%', flexGrow: 1 }}>
                    <TextField
                      label="Document Content"
                      multiline
                      rows={12}
                      placeholder="Paste your plain text here (minimum 50 characters)..."
                      variant="outlined"
                      fullWidth
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      sx={{ flexGrow: 1 }}
                    />
                    <Typography variant="caption" color="text.secondary" align="right">
                      Characters: {rawText.length}
                    </Typography>
                  </Stack>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right: Settings & Generate Panel */}
        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%', border: '1px solid', borderColor: 'primary.main', backgroundColor: 'rgba(124, 90, 237, 0.01)' }}>
            <CardContent sx={{ p: { xs: 3, sm: 4 }, display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
                <AutoAwesomeIcon color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  2. Summary Settings
                </Typography>
              </Stack>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Choose the desired format for the generated summary output:
              </Typography>

              <Stack spacing={2} sx={{ flexGrow: 1, mb: 4 }}>
                {summaryTypes.map((type) => {
                  const isSelected = summaryType === type.value;
                  return (
                    <Box
                      key={type.value}
                      onClick={() => setSummaryType(type.value)}
                      sx={{
                        p: 2,
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: isSelected ? 'primary.main' : 'divider',
                        cursor: 'pointer',
                        backgroundColor: isSelected ? 'rgba(124, 90, 237, 0.04)' : 'transparent',
                        '&:hover': {
                          borderColor: 'primary.main',
                          backgroundColor: 'rgba(124, 90, 237, 0.02)',
                        },
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: isSelected ? 'primary.main' : 'text.primary', mb: 0.5 }}>
                        {type.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {type.desc}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>

              <Button
                onClick={handleGenerateSummary}
                variant="contained"
                color="primary"
                size="large"
                startIcon={<AutoAwesomeIcon />}
                sx={{ py: 1.8, fontWeight: 700, fontSize: '1rem', textTransform: 'none' }}
              >
                Generate Summary
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
