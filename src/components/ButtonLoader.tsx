import { Box } from "@mui/material";

export const ButtonLoader = () => (
  <Box
    sx={{
      width: 20,
      height: 20,
      border: '3px solid rgba(255,255,255,0.3)',
      borderTop: '3px solid #fff',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
      '@keyframes spin': {
        '0%': { transform: 'rotate(0deg)' },
        '100%': { transform: 'rotate(360deg)' }
      }
    }}
  />
);