import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  colorSchemes: {
    light: {
      palette: {
        primary: {
          main: '#7C3AED', // Violet
        },
        secondary: {
          main: '#4F46E5', // Indigo
        },
        background: {
          default: '#F8FAFC',
          paper: '#FFFFFF',
        },
      },
    },
    dark: {
      palette: {
        primary: {
          main: '#A78BFA', // Light Violet
        },
        secondary: {
          main: '#818CF8', // Light Indigo
        },
        background: {
          default: '#0F172A', // Slate 900
          paper: '#1E293B', // Slate 800
        },
      },
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    body1: { fontSize: '0.975rem', lineHeight: 1.6 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 16,
          boxShadow: theme.palette.mode === 'dark' 
            ? '0 4px 30px rgba(0, 0, 0, 0.4)' 
            : '0 4px 30px rgba(0, 0, 0, 0.05)',
          border: `1px solid ${
            theme.palette.mode === 'dark' 
              ? 'rgba(255, 255, 255, 0.08)' 
              : 'rgba(0, 0, 0, 0.08)'
          }`,
          backdropFilter: 'blur(12px)',
          background: theme.palette.mode === 'dark'
            ? 'rgba(30, 41, 59, 0.7)'
            : 'rgba(255, 255, 255, 0.8)',
          transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: theme.palette.mode === 'dark' 
              ? '0 10px 40px rgba(124, 58, 237, 0.15)' 
              : '0 10px 40px rgba(124, 58, 237, 0.08)',
          },
        }),
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: '8px 20px',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)',
          color: '#ffffff',
          '&:hover': {
            background: 'linear-gradient(135deg, #6D28D9 0%, #4338CA 100%)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: 'none', // Remove the default MUI dark mode overlay gradient
          border: theme.palette.mode === 'dark' 
            ? '1px solid rgba(255, 255, 255, 0.05)' 
            : '1px solid rgba(0, 0, 0, 0.05)',
        }),
      },
    },
  },
});

export default theme;
