import React from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';

// Icons
import SummarizeIcon from '@mui/icons-material/Summarize';
import TranslateIcon from '@mui/icons-material/Translate';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import HistoryIcon from '@mui/icons-material/History';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ShieldIcon from '@mui/icons-material/Shield';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: 'Smart Summaries',
      description: 'Get concise, executive, bullet-point or detailed summaries of your texts and PDFs instantly.',
      icon: <SummarizeIcon sx={{ fontSize: 36, color: '#7C3AED' }} />,
    },
    {
      title: 'Multi-Language Translation',
      description: 'Translate generated summaries instantly into English, Hindi, French, German, Kannada, Tamil, or Telugu.',
      icon: <TranslateIcon sx={{ fontSize: 36, color: '#4F46E5' }} />,
    },
    {
      title: 'Text-To-Speech (TTS)',
      description: 'Listen to summaries dynamically with browser-native text-to-speech engine.',
      icon: <VolumeUpIcon sx={{ fontSize: 36, color: '#06B6D4' }} />,
    },
    {
      title: 'History & Archive',
      description: 'Access, search, and download your previous summaries in PDF and plain TXT format anytime.',
      icon: <HistoryIcon sx={{ fontSize: 36, color: '#EC4899' }} />,
    },
  ];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      
      {/* Navbar/Topbar */}
      <Box sx={{ borderBottom: '1px solid', borderColor: 'rgba(124, 90, 237, 0.08)', py: 2 }}>
        <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <AutoAwesomeIcon sx={{ fontSize: 28, color: '#7C3AED' }} />
            <Typography variant="h6" className="animated-logo" sx={{ fontWeight: 800, letterSpacing: -0.5 }}>
              Briefly
            </Typography>
          </Stack>
          <Stack direction="row" spacing={2}>
            <Button onClick={() => navigate('/login')} color="inherit" sx={{ fontWeight: 600 }}>
              Sign In
            </Button>
            <Button onClick={() => navigate('/register')} variant="contained" color="primary">
              Get Started
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Hero Section */}
      <Box 
        sx={{ 
          pt: { xs: 8, md: 12 }, 
          pb: { xs: 10, md: 16 }, 
          background: 'radial-gradient(circle at 80% 20%, rgba(124, 58, 237, 0.08) 0%, transparent 40%)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Container maxWidth="md">
          {/* Tag */}
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 0.75, borderRadius: 99, border: '1px solid rgba(124, 90, 237, 0.2)', bgcolor: 'rgba(124, 90, 237, 0.05)', mb: 3 }}>
            <AutoAwesomeIcon sx={{ fontSize: 16, color: '#7C3AED' }} />
            <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 0.5, color: '#7C3AED', textTransform: 'uppercase' }}>
              Smart Efficiency
            </Typography>
          </Box>
          
          <Typography 
            variant="h1" 
            sx={{ 
              fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4.25rem' }, 
              lineHeight: 1.1, 
              mb: 3, 
              letterSpacing: -1.5,
              fontWeight: 850
            }}
          >
            Turn Complex Documents Into <span style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Clear Knowledge</span>
          </Typography>

          <Typography 
            variant="h5" 
            color="text.secondary" 
            sx={{ 
              mb: 5, 
              fontWeight: 400, 
              lineHeight: 1.6, 
              maxWidth: 680, 
              mx: 'auto',
              fontSize: { xs: '1.05rem', sm: '1.25rem' }
            }}
          >
            Upload multi-page PDFs or paste large text. Get instant structured summaries, translate on the fly, and download as clean PDFs.
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" alignItems="center">
            <Button 
              onClick={() => navigate('/register')} 
              variant="contained" 
              color="primary" 
              size="large"
              endIcon={<ChevronRightIcon />}
              sx={{ px: 4, py: 1.75, fontSize: '1.05rem', boxShadow: '0 10px 20px rgba(124, 58, 237, 0.2)' }}
            >
              Start Summarizing Free
            </Button>
            <Button 
              onClick={() => navigate('/login')} 
              variant="outlined" 
              size="large"
              sx={{ px: 4, py: 1.75, fontSize: '1.05rem', borderColor: 'rgba(124, 90, 237, 0.3)', color: 'text.primary', '&:hover': { borderColor: '#7C3AED' } }}
            >
              Learn More
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Features Section */}
      <Box sx={{ py: 10, bgcolor: 'background.paper', borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: -0.5, mb: 2 }}>
              Everything you need in one place
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mx: 'auto' }}>
              Equipped with state-of-the-art tools to extract, summarize, translate, and speak your content.
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {features.map((feature, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <Card sx={{ height: '100%', p: 1.5, border: '1px solid', borderColor: 'divider' }}>
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 2 }}>
                    <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: 'background.default', width: 'fit-content' }}>
                      {feature.icon}
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* How it Works Section */}
      <Box sx={{ py: 12, background: 'radial-gradient(circle at 10% 80%, rgba(79, 70, 229, 0.05) 0%, transparent 40%)' }}>
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
              Three Simple Steps
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Go from document to insights in less than 30 seconds.
            </Typography>
          </Box>

          <Grid container spacing={4} sx={{ position: 'relative' }}>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center', p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: 64, height: 64, borderRadius: 99, bgcolor: 'primary.main', color: 'white', mx: 'auto', mb: 3, fontSize: '1.5rem', fontWeight: 800 }}>
                  1
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                  Upload Document
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Drag and drop your PDF or simply copy-paste plain text directly.
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center', p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: 64, height: 64, borderRadius: 99, bgcolor: 'secondary.main', color: 'white', mx: 'auto', mb: 3, fontSize: '1.5rem', fontWeight: 800 }}>
                  2
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                  Choose Summary Format
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Select concise, executive, bullet points or details as per your needs.
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center', p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: 64, height: 64, borderRadius: 99, bgcolor: '#06B6D4', color: 'white', mx: 'auto', mb: 3, fontSize: '1.5rem', fontWeight: 800 }}>
                  3
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                  Listen & Download
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Translate, play audio version, or download formatted PDF summaries.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ mt: 'auto', py: 5, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', textAlign: 'center' }}>
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary">
            &copy; {new Date().getFullYear()} Briefly. Built with Spring Boot & React.
          </Typography>
        </Container>
      </Box>

    </Box>
  );
};

export default LandingPage;
