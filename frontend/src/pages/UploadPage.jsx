import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { toast } from 'react-toastify';
import FileDropzone from '../components/FileDropzone';

// MUI components
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Backdrop from '@mui/material/Backdrop';

// MUI Icons
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ArticleIcon from '@mui/icons-material/Article';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const UploadPage = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(0);
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Summarize options (step 2)
  const [docId, setDocId] = useState(null);
  const [hasUploaded, setHasUploaded] = useState(false);
  const [summaryType, setSummaryType] = useState('concise');

  const summaryTypes = [
    { value: 'concise', label: 'Concise Summary', desc: 'Brief, general overview' },
    { value: 'detailed', label: 'Detailed Summary', desc: 'Deep dive, comprehensive analysis' },
    { value: 'bullet_point', label: 'Bullet Points', desc: 'Key takeaways listed sequentially' },
    { value: 'executive', label: 'Executive Summary', desc: 'Professional, high-level outline' }
  ];

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    // Reset states
    setFile(null);
    setRawText('');
    setHasUploaded(false);
    setDocId(null);
  };

  const handleFileUpload = async () => {
    if (!file) {
      toast.warning('Please select a PDF file first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      setLoadingMessage('Processing PDF and extracting text...');
      const response = await api.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setDocId(response.data.id);
      setHasUploaded(true);
      toast.success('PDF uploaded and processed successfully!');
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to process PDF.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleTextUpload = async () => {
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
      const response = await api.post('/documents/upload', { text: rawText });
      
      setDocId(response.data.id);
      setHasUploaded(true);
      toast.success('Text saved successfully!');
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to save text.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!docId) return;

    try {
      setLoading(true);
      setLoadingMessage('Generating your summary...');
      const response = await api.post('/summarize', {
        documentId: docId,
        summaryType: summaryType
      });
      
      toast.success('Summary generated successfully!');
      navigate(`/summary/${response.data.id}`);
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to generate summary.';
      toast.error(msg);
    } finally {
      setLoading(false);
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
          Create New Summary
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Upload a multi-page PDF document or paste plain text to generate a smart summary.
        </Typography>
      </Box>

      <Grid container spacing={4} justifyContent="center">
        {/* Step 1: Upload/Input */}
        <Grid item xs={12} md={hasUploaded ? 6 : 8} sx={{ transition: 'all 0.3s ease' }}>
          <Card>
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Step 1: Input Document Source
              </Typography>

              <Tabs 
                value={activeTab} 
                onChange={handleTabChange} 
                sx={{ mb: 4, borderBottom: 1, borderColor: 'divider' }}
                disabled={hasUploaded}
              >
                <Tab label="PDF File" icon={<CloudUploadIcon />} iconPosition="start" />
                <Tab label="Paste Text" icon={<ArticleIcon />} iconPosition="start" />
              </Tabs>

              {activeTab === 0 ? (
                // PDF Tab
                <Stack spacing={3}>
                  <FileDropzone 
                    onFileSelected={(f) => setFile(f)} 
                    selectedFile={file} 
                    onClear={() => setFile(null)} 
                  />
                  <Button
                    onClick={handleFileUpload}
                    variant="contained"
                    disabled={!file || hasUploaded}
                    startIcon={<CloudUploadIcon />}
                    size="large"
                    sx={{ py: 1.5 }}
                  >
                    Upload and Extract Text
                  </Button>
                </Stack>
              ) : (
                // Paste Text Tab
                <Stack spacing={3}>
                  <TextField
                    label="Document Content"
                    multiline
                    rows={10}
                    placeholder="Paste your plain text here..."
                    variant="outlined"
                    fullWidth
                    disabled={hasUploaded}
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">
                      Characters: {rawText.length}
                    </Typography>
                    <Button
                      onClick={handleTextUpload}
                      variant="contained"
                      disabled={!rawText.trim() || hasUploaded}
                      startIcon={<ArticleIcon />}
                      size="large"
                      sx={{ py: 1.5, px: 4 }}
                    >
                      Process Text
                    </Button>
                  </Box>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Step 2: Summary Options (Appears after Step 1) */}
        {hasUploaded && (
          <Grid item xs={12} md={6} className="animate-slide-up">
            <Card sx={{ height: '100%', border: '1px solid', borderColor: 'primary.main', backgroundColor: 'rgba(124, 90, 237, 0.01)' }}>
              <CardContent sx={{ p: { xs: 3, sm: 4 }, display: 'flex', flexDirection: 'column', height: '100%' }}>
                
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
                  <AutoAwesomeIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Step 2: Summary Settings
                  </Typography>
                </Stack>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 3.5 }}>
                  Select the summary type. Our engine will parse the extracted text and output a custom summary based on your choice.
                </Typography>

                <Stack spacing={2} sx={{ flexGrow: 1, mb: 4 }}>
                  {summaryTypes.map((type) => {
                    const isSelected = summaryType === type.value;
                    return (
                      <Box
                        key={type.value}
                        onClick={() => setSummaryType(type.value)}
                        sx={{
                          p: 2.2,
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
                  sx={{ py: 1.8 }}
                >
                  Generate Summary
                </Button>

              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

import Grid from '@mui/material/Grid';

export default UploadPage;
