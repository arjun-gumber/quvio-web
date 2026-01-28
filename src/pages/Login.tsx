import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  ThemeProvider,
  Typography
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../api/authService";

import { Error } from "@mui/icons-material";
import Notification from "../components/Notification";
import { componentTheme } from "../components/theme";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate()
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    let res;
    try {
      res = await loginUser(email, password);
      console.log(res)
      localStorage.setItem("user", JSON.stringify(res.user));
      navigate("/dashboard");
    } catch (err) {
      console.log(err.response?.data);
      setError(err.response?.data.error || "Login failed. Please try again.");
      setShowModal(true)
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
  }

  return (
    // <Container maxWidth="sm">
    //   <Paper elevation={3} sx={{ p: 4, mt: 10, borderRadius: 3 }}>
    //     <Typography variant="h5" align="center" gutterBottom>
    //       Login
    //     </Typography>
    //     <Box component="form" onSubmit={handleLogin}>
    //       <TextField
    //         label="User ID"

    //         fullWidth
    //         margin="normal"
    //         value={email}
    //         onChange={(e) => setEmail(e.target.value)}
    //         required
    //       />
    //       <TextField
    //         label="Password"
    //         type="password"
    //         fullWidth
    //         margin="normal"
    //         value={password}
    //         onChange={(e) => setPassword(e.target.value)}
    //         required
    //       />

    //       {error && (
    //         <Typography color="error" variant="body2" sx={{ mt: 1 }}>
    //           {error}
    //         </Typography>
    //       )}

    //       <Button
    //         type="submit"
    //         variant="contained"
    //         color="primary"
    //         fullWidth
    //         sx={{ mt: 3 }}
    //         disabled={loading}
    //       >
    //         {loading ? "Logging in..." : "Login"}
    //       </Button>
    //     </Box>
    //   </Paper>
    //   {error && <Notification message={error} title={"Error"} severity="error"  show={true} onClose={handleClose} icon={<Error/>}/>}
    // </Container>

    <ThemeProvider theme={componentTheme}>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f0f2f5',
          padding: 2
        }}
      >
        <Container maxWidth="lg">
          <Paper
            elevation={0}
            sx={{
              display: 'flex',
              borderRadius: 3,
              overflow: 'hidden',
              minHeight: '500px'
            }}
          >
            {/* Left Side - Branding */}
            <Box
              sx={{
                flex: 1,
                backgroundColor: '#fff',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: 6,
                minWidth: '400px'
              }}
            >
              {/* Logo */}
              <Box sx={{ mb: 6 }}>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 700,
                    color: '#2c3e50',
                    mb: 0.5
                  }}
                >
                  <img src="/Quivio_Logo.svg" height={90} />
                </Typography>
                <Typography
                  variant="body1">
                  Quivio Anomaly Detection
                </Typography>
              </Box>

              {/* Heading */}
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 600,
                  color: '#2c3e50',
                  mb: 1
                }}
              >
                Sign In
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: '#7f8c8d',
                  mb: 4
                }}
              >
                Enter your credentials to access your account.
              </Typography>
            </Box>

            {/* Right Side - Form */}
            <Box
              sx={{
                flex: 1,
                backgroundColor: '#fff',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: 6,
                minWidth: '400px'
              }}
            >
              <Box component="form" onSubmit={handleLogin} >
                {/* Email Field */}
                <Typography
                  variant="body2"
                  sx={{ fontWeight: "bold",  mb: 1 }}
                >
                  User ID
                </Typography>
                <TextField
                  fullWidth
                  placeholder="Enter User ID"
                  variant="outlined"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#fff',
                      borderRadius: 2,
                      '& fieldset': {
                        borderColor: '#e0e0e0'
                      },
                      '&:hover fieldset': {
                        borderColor: '#5dade2'
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#5dade2'
                      }
                    }
                  }}
                />

                {/* Password Field */}
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: "bold",
                    mb: 1
                  }}
                >
                  Password
                </Typography>
                <TextField
                  fullWidth
                  placeholder="Enter Password"
                  variant="outlined"
                  type={true ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  sx={{
                    mb: 2,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#fff',
                      borderRadius: 2,
                      '& fieldset': {
                        borderColor: '#e0e0e0'
                      },
                      '&:hover fieldset': {
                        borderColor: '#5dade2'
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#5dade2'
                      }
                    }
                  }}
                />
                {/* Login Button */}
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  disabled={!email || !password}
                  sx={{
                    backgroundColor: '#2A7BBB',
                    color: '#fff',
                    padding: '12px',
                    borderRadius: 2,
                    textTransform: 'none',
                    fontSize: '1rem',
                    fontWeight: 500,
                    boxShadow: 'none',
                    '&:hover': {
                      backgroundColor: '#B2CFE7',
                      boxShadow: 'none'
                    }
                  }}
                >
                 {loading ? "Logging in..." : "Login"}
                </Button>
              </Box>
            </Box>
          </Paper>
        </Container>
      {error && <Notification message={error} title={"Error"} severity="error"  show={true} onClose={handleClose} icon={<Error/>}/>}
      </Box>
    </ThemeProvider>
  );
}
