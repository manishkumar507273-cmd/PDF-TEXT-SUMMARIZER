import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { toast } from 'react-toastify';

import { useRef } from 'react';

// MUI components
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';

// MUI Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import StopIcon from '@mui/icons-material/Stop';
import DownloadIcon from '@mui/icons-material/Download';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import ChatIcon from '@mui/icons-material/Chat';
import SendIcon from '@mui/icons-material/Send';

const SummaryPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [displayedSummaryText, setDisplayedSummaryText] = useState('');
  const [loading, setLoading] = useState(true);

  // TTS states
  const [isPlaying, setIsPlaying] = useState(false);
  const [synth, setSynth] = useState(null);
  const [currentUtterance, setCurrentUtterance] = useState(null);

  // Chat states
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Clear chat session on backend when switching/closing
  useEffect(() => {
    return () => {
      api.delete(`/summary/${id}/chat`).catch((err) => {
        console.error('Failed to clear chat session on backend', err);
      });
    };
  }, [id]);

  useEffect(() => {
    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
      setSynth(window.speechSynthesis);
    }

    const fetchSummary = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/summary/${id}`);
        setSummary(response.data);
        setDisplayedSummaryText(response.data.summarizedText);
      } catch (error) {
        console.error(error);
        toast.error('Failed to load summary details.');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();

    // Cleanup speech on unmount
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [id, navigate]);

  // Scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const handleSendMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await api.post(`/summary/${id}/chat`, { message: userMsg });
      setChatMessages(prev => [...prev, { sender: 'ai', text: response.data.response }]);
    } catch (error) {
      console.error(error);
      toast.error('Failed to send message.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleClearChat = async () => {
    try {
      await api.delete(`/summary/${id}/chat`);
      setChatMessages([]);
      toast.info('Chat session reset.');
    } catch (error) {
      console.error(error);
      toast.error('Failed to reset chat.');
    }
  };

  const handleSpeech = () => {
    if (!synth) {
      toast.error('Text-to-speech is not supported in your browser.');
      return;
    }

    if (isPlaying) {
      synth.cancel();
      setIsPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(displayedSummaryText);
    
    // Choose appropriate voice/lang
    const voiceLangMap = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'fr': 'fr-FR',
      'de': 'de-DE',
      'ta': 'ta-IN',
      'te': 'te-IN',
      'kn': 'kn-IN',
    };
    
    utterance.lang = voiceLangMap[summary?.language] || 'en-US';
    
    utterance.onend = () => {
      setIsPlaying(false);
    };

    utterance.onerror = (e) => {
      console.error('Speech synthesis error', e);
      setIsPlaying(false);
    };

    setCurrentUtterance(utterance);
    setIsPlaying(true);
    synth.speak(utterance);
  };

  const handleExport = async (format) => {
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
      toast.success(`${format.toUpperCase()} downloaded successfully!`);
    } catch (error) {
      console.error(error);
      toast.error(`Failed to export summary as ${format.toUpperCase()}.`);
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
      {/* Action Bar / Back button */}
      <Stack direction="row" spacing={2} sx={{ mb: 4 }} alignItems="center">
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate('/dashboard')}
          variant="outlined"
          sx={{ borderColor: 'divider', color: 'text.secondary', '&:hover': { borderColor: 'primary.main' } }}
        >
          Back to Dashboard
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        
        {/* Export triggers */}
        <Button 
          variant="outlined" 
          onClick={() => handleExport('txt')}
          startIcon={<DownloadIcon />}
        >
          Download TXT
        </Button>
        <Button 
          variant="contained" 
          onClick={() => handleExport('pdf')}
          startIcon={<DownloadIcon />}
        >
          Download PDF
        </Button>
      </Stack>

      {/* Info Header */}
      <Box sx={{ mb: 4, p: 3, borderRadius: 4, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justify-content="space-between" align-items={{ xs: 'start', sm: 'center' }} gap={2}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
              {summary.documentName || 'Direct Input Text'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Generated on {new Date(summary.createdAt).toLocaleDateString()} at {new Date(summary.createdAt).toLocaleTimeString()}
            </Typography>
          </Box>
          <Box sx={{ ml: { sm: 'auto' } }}>
            <Box sx={{ display: 'inline-flex', px: 2, py: 0.75, borderRadius: 99, bgcolor: 'rgba(124, 90, 237, 0.08)', color: 'primary.main', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
              {summary.summaryType} Summary
            </Box>
          </Box>
        </Stack>
      </Box>

      {/* Main content panel */}
      <Grid container spacing={4} sx={{ width: '100%', m: 0 }}>
        {/* Panel: AI Summary */}
        <Grid item xs={12}>
          <Card sx={{ height: '70vh', display: 'flex', flexDirection: 'column', border: '1px solid', borderColor: 'primary.main', position: 'relative' }}>
            {/* Header / Tools */}
            <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'rgba(124, 90, 237, 0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <AutoAwesomeIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Summary Output
                </Typography>
              </Stack>
              
              <Stack direction="row" spacing={1} alignItems="center">
                {/* Speech Synthesis trigger */}
                <Button 
                  size="small" 
                  variant="outlined" 
                  color={isPlaying ? 'error' : 'primary'}
                  onClick={handleSpeech}
                  startIcon={isPlaying ? <StopIcon /> : <VolumeUpIcon />}
                >
                  {isPlaying ? 'Stop' : 'Listen'}
                </Button>
              </Stack>
            </Box>

            {/* Content box */}
            <Box 
              sx={{ 
                p: 3, 
                overflowY: 'auto', 
                flexGrow: 1, 
                whiteSpace: 'pre-line',
                lineHeight: 1.8,
                fontSize: '0.98rem',
                position: 'relative'
              }}
            >
              {displayedSummaryText}
            </Box>
          </Card>
        </Grid>

        {/* Panel: Chat with PDF */}
        <Grid item xs={12}>
          <Card sx={{ height: '70vh', display: 'flex', flexDirection: 'column', border: '1px solid', borderColor: 'divider', position: 'relative' }}>
            {/* Header */}
            <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'rgba(124, 90, 237, 0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <QuestionAnswerIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Chat with your PDF
                </Typography>
              </Stack>
              <Button 
                size="small" 
                variant="outlined" 
                color="error" 
                onClick={handleClearChat} 
                disabled={chatMessages.length === 0}
              >
                Reset
              </Button>
            </Box>

            {/* Message Area */}
            <Box 
              sx={{ 
                p: 3, 
                overflowY: 'auto', 
                flexGrow: 1, 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 2,
                bgcolor: (theme) => theme.palette.mode === 'dark' ? '#111827' : '#f9fafb'
              }}
            >
              {chatMessages.length === 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.6, textAlign: 'center', p: 3 }}>
                  <ChatIcon sx={{ fontSize: 48, mb: 1.5, color: 'primary.main' }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Start a conversation
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 280, mt: 0.5 }}>
                    Ask specific questions about the document, e.g., "What are the main findings?" or "Summarize section 3".
                  </Typography>
                </Box>
              ) : (
                chatMessages.map((msg, idx) => (
                  <Box 
                    key={idx} 
                    sx={{ 
                      alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '85%',
                      p: 2,
                      borderRadius: 3,
                      bgcolor: msg.sender === 'user' ? 'primary.main' : 'background.paper',
                      color: msg.sender === 'user' ? 'primary.contrastText' : 'text.primary',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                      border: msg.sender === 'user' ? 'none' : '1px solid',
                      borderColor: 'divider',
                      whiteSpace: 'pre-line'
                    }}
                  >
                    <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                      {msg.text}
                    </Typography>
                  </Box>
                ))
              )}

              {chatLoading && (
                <Box sx={{ alignSelf: 'flex-start', maxWidth: '85%', p: 2, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <CircularProgress size={16} />
                  <Typography variant="body2" color="text.secondary">
                    System is thinking...
                  </Typography>
                </Box>
              )}
              <div ref={messagesEndRef} />
            </Box>

            {/* Input Form */}
            <Box 
              component="form" 
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} 
              sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 1 }}
            >
              <TextField
                placeholder="Ask about this document..."
                size="small"
                fullWidth
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={chatLoading}
                autoComplete="off"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                  }
                }}
              />
              <IconButton 
                type="submit" 
                color="primary" 
                disabled={!chatInput.trim() || chatLoading}
                sx={{ 
                  bgcolor: 'rgba(124, 90, 237, 0.08)',
                  '&:hover': { bgcolor: 'primary.main', color: 'primary.contrastText' }
                }}
              >
                <SendIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SummaryPage;
