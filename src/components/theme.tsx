import {createTheme } from "@mui/material/styles";


export const componentTheme = createTheme({
  typography: {
    fontFamily: '"Montserrat", sans-serif',
    fontWeightRegular: 600,
    fontSize: 14,
    allVariants: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 600,
      lineHeight: 1,
      letterSpacing: '0%',
      color: '#3A4F5F',
    },
    h1: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 700,
      fontSize: '24px',
      color: '#3A4F5F',
    },
    h4: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 700,
      fontSize: '2rem',
      color: '#3A4F5F',
    },
    h6: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 600,
      fontSize: '1.125rem',
      color: '#3A4F5F',
    },
    body1: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 400,
      fontSize: '1rem',
      lineHeight: 1.4,
      color: '#3A4F5F',
    },
    body2: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 400,
      fontSize: '0.875rem',
      lineHeight: 1.4,
      color: '#3A4F5F',
    },
    caption: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 400,
      fontSize: '0.75rem',
      color: '#3A4F5F',
    },
  },
  palette: {
    primary: {
      main: '#2A7BBB',
    },
    text: {
      primary: '#3A4F5F',
      secondary: '#666',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", sans-serif',
          fontWeight: 600,
          textTransform: 'none',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-input': {
            fontFamily: '"Montserrat", sans-serif',
            fontWeight: 400,
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", sans-serif',
          fontWeight: 400,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", sans-serif',
          fontWeight: 500,
        },
      },
    },
  },
});