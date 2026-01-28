import {Box , CircularProgress} from '@mui/material';

const CircularLoader = ({ height = "60vh", color = "#23679D", size = 40 }) => {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height,
        width: "100%",
      }}
    >
      <CircularProgress sx={{ color }} size={size} />
    </Box>
  );
};

export default CircularLoader;