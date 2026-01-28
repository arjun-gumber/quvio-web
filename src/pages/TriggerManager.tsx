import { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Stack,
  LinearProgress,
  Fade,
  ThemeProvider,
  createTheme,
  Icon,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  PlayArrow as PlayIcon,
  DisabledByDefault as PauseIcon,
  AutoAwesome as AutoAwesomeIcon,
  Analytics as AnalyticsIcon,
  Edit,
  Close,
  Delete,
  Bolt as BoltIcon,
  WarningAmber as WarningIcon,
  ShowChart as ShowChartIcon,
  CalendarToday,
  AccessTime,
} from '@mui/icons-material';
import { createTrigger, deleteTrigger, editTrigger, getTriggers } from '../api/triggerService';
import { getAlerts } from '../api/alertService';
import ConfirmationDialog from '../components/ConfirmationDialog';
import CircularLoader from '../components/circularLoader';
import Notification from '../components/Notification';
import { componentTheme } from '../components/theme';

// Theme using only Figma palette colors
const theme = createTheme({
  typography: {
    fontFamily: '"Montserrat", sans-serif',
    fontWeightRegular: 600,
    fontSize: 14,
    allVariants: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 600,
      lineHeight: 1,
      letterSpacing: '0%',
      color: '#3A4F5F', // neutral
    },
    h1: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 700,
      fontSize: '2rem',
      color: '#0E1F2C',
    },
    h4: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 700,
      fontSize: '2rem',
      color: '#0E1F2C',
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
    },
    body2: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 400,
      fontSize: '0.875rem',
      lineHeight: 1.4,
      color: '#60707D',
    },
    caption: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 400,
      fontSize: '0.75rem',
      color: '#60707D',
    },
  },
  palette: {
    primary: {
      main: '#2A7BBB',
      light: '#4C90C6',
      dark: '#23679D',
    },
    success: {
      main: '#17B26A',
      light: '#61CB9A',
      dark: '#139659',
    },
    warning: {
      main: '#F79009',
    },
    info: {
      main: '#53C3DD',
      dark: '#46A4BA',
    },
    text: {
      primary: '#0E1F2C',
      secondary: '#60707D',
    },
    background: {
      default: '#ECF3F9',
      paper: '#FFFFFF',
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

const categories = [
  'Business Performance',
  'Operations',
  'Maintenance',
  'Finance',
  'Environment',
  'Customer Retention',
];

const PROMPT_PREFIX = {
  Weekly: 'AN1:',
  Daily: 'AN2:',
};
export default function TriggerManager() {
  const [triggers, setTriggers] = useState([]);
  const [filteredTriggers, setFilteredTriggers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [openDialog, setOpenDialog] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [newTrigger, setNewTrigger] = useState({
    triggername: '',
    prompt: '',
    category: 'Business Performance',
    frequency: 'Daily',
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingTrigger, setEditingTrigger] = useState(null);
  const [editFormData, setEditFormData] = useState({ triggername: '', prompt: '' });
  const [selectedTrigger, setSelectedTrigger] = useState(null);
  const [open, setOpen] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [notification, setNotification] = useState({
    show: false,
    severity: 'info',
    title: '',
    message: '',
  });

  const addPromptPrefix = (prompt, frequency) => {
    if (!prompt) return '';
    const prefix = PROMPT_PREFIX[frequency];
    return `${prefix}${prompt}`;
  };

  const removePromptPrefix = (dbPrompt) => {
    if (!dbPrompt) return '';

    if (dbPrompt.startsWith('AN1:')) {
      return dbPrompt.replace('AN1:', '');
    }

    if (dbPrompt.startsWith('AN2:')) {
      return dbPrompt.replace('AN2:', '');
    }
    return dbPrompt;
  };


  const showNotification = (severity, title, message) => {
    setNotification({
      show: true,
      severity,
      title,
      message,
    });
  };

  const handleCancel = () => setOpen(false);

  const handleEditClick = (trigger) => {
    setEditingTrigger(trigger);
    setEditFormData({
      triggername: trigger.triggername,
      prompt: trigger.prompt,
    });
    setEditDialogOpen(true);
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
    setEditingTrigger(null);
    setEditFormData({ triggername: '', prompt: '' });
  };

  const handleEditSave = async () => {
    try {
      const response = await editTrigger(editingTrigger?.id, {...editFormData , prompt: addPromptPrefix(editFormData.prompt, editingTrigger.frequency)});
      console.log('Trigger updated:', response);
      setTriggers((prev) =>
        prev.map((t) => (t.id === editingTrigger.id ? { ...t, ...editFormData } : t))
      );
      showNotification('success', 'Updated', 'Trigger updated successfully.');
    } catch (error) {
      console.error('Error updating trigger:', error);
      const errMsg =
        (error &&
          ((error.response && error.response.data && error.response.data.error) ||
            error.message)) ||
        'Something went wrong while updating trigger.';
      showNotification('error', 'Update Failed', errMsg);
    } finally {
      handleEditClose();
    }
  };

  // Filter triggers based on search and filters
  useEffect(() => {
    let filtered = triggers;

    if (searchTerm) {
      filtered = filtered.filter(
        (trigger) =>
          trigger.triggername.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (trigger.promptoverview || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterCategory !== 'All') {
      filtered = filtered.filter((trigger) => trigger.category === filterCategory);
    }

    if (filterStatus !== 'All') {
      filtered = filtered.filter((trigger) => trigger.status === filterStatus);
    }

    setFilteredTriggers(filtered);
  }, [triggers, searchTerm, filterCategory, filterStatus]);

  const handleCreateTrigger = async () => {
    if (!newTrigger.triggername || !newTrigger.prompt) return;
    setIsGenerating(true);
    try {
      const response = await createTrigger({...newTrigger, prompt: addPromptPrefix(newTrigger.prompt, newTrigger.frequency) });
      console.log('Trigger created:', response);
      setTriggers((prev) => [...prev, { ...response, prompt: newTrigger.prompt }]);
      setNewTrigger({ triggername: '', prompt: '' });
      showNotification('success', 'Trigger Created', 'Your trigger has been created successfully.');
    } catch (error) {
      console.error('Error creating trigger:', error);
      const errMsg =
        (error &&
          ((error.response && error.response.data && error.response.data.error) ||
            error.message)) ||
        'Something went wrong while creating trigger.';
      showNotification('error', 'Creation Failed', errMsg);
    } finally {
      setOpenDialog(false);
      setIsGenerating(false);
    }
  };

  const fetchTriggers = async () => {
    try {
      setIsInitialLoading(true);
      const response = await getTriggers();
      let res = response.map((trig) => ({ ...trig, prompt: removePromptPrefix(trig.prompt) }));
      setTriggers(res);
    } catch (error) {
      const errMsg =
        (error && ((error.response && error.response.data && error.response.data.error) || error.message)) ||
        "Failed to fetch Plausible RCA data. Please try again.";
      showNotification(
        'error',
        'Failed to Load Triggers',
        errMsg
      );
    } finally {
      setIsInitialLoading(false);
    }
  };

  const fetchAlerts = async () => {
    try {
      const { alerts } = await getAlerts();
      setAlerts(alerts);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTriggers();
    fetchAlerts();
  }, []);

  const formatTimestamp = (timestamp) =>
    new Date(timestamp).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

  const toggleTrigger = async (id) => {
    const trigger = triggers.find((t) => t.id === id);
    if (!trigger) return;

    const newStatus = trigger.status === 'Enable' ? 'Disable' : 'Enable';

    await editTrigger(id, { status: newStatus });

    setTriggers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
  };

  const handleDelete = (trigger) => {
    setOpen(true);
    setSelectedTrigger(trigger);
  };

  const handleConfirm = async () => {
    try {
      await deleteTrigger(selectedTrigger.id);
      setTriggers((prev) => prev.filter((t) => t.id !== selectedTrigger.id));
      showNotification('success', 'Trigger Deleted', 'Trigger removed successfully.');
    } catch (error) {
      console.error('Error deleting trigger:', error);
      const errMsg =
        (error &&
          ((error.response && error.response.data && error.response.data.error) ||
            error.message)) ||
        'Failed to delete trigger. Please try again.';
      showNotification('error', 'Delete Failed', errMsg);
    } finally {
      setOpen(false);
      setSelectedTrigger(null);
    }
  };

  const activeCount = triggers.filter((t) => t.status === 'Enable').length;
  const alertsWithRca = alerts.filter((a) => a.alert_rca && a.alert_rca[0]).length || 0;
  const anomaliesCount = alerts.filter((a) => !(a.alert_rca && a.alert_rca[0])).length || 0;

  return (
    <ThemeProvider theme={componentTheme}>
      {/* <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');
      `}</style> */}

      {/* HEADER + STATS */}
      {/* <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 4 },
          mb: 3,
          borderRadius: 3,
          position: 'relative',
          background: 'radial-gradient(circle at top left, #C3DAEC 0%, #ECF3F9 100%)',
          overflow: 'hidden',
          border: '1px solid #DDE0E3',
        }}
      > */}
      {/* <Box
          sx={{
            position: 'absolute',
            top: -80,
            right: -80,
            width: 260,
            height: 260,
            borderRadius: '50%',
            pointerEvents: 'none',
          }}
        /> */}
      {/* 
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'center' },
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>

              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: '1.4rem', md: '1.7rem' },
                  color: '#0E1F2C',
                }}
              >
                AI Trigger <span style={{ color: '#2A7BBB' }}>Intelligence</span>
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{
                color: '#60707D',
                fontWeight: 400,
              }}
            >
              Monitor and manage your automated detection triggers.
            </Typography>
          </Box>
        </Box> */}

      {/* STAT CARDS*/}
      {/* <Grid
          container
          spacing={{ xs: 2, md: 3 }}
          sx={{
            mt: 1,
          }}
        >
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                minHeight: 110,
                borderRadius: 3,
                bgcolor: '#FFFFFF',
                border: '1px solid #C3DAEC',
                boxShadow: '0 18px 40px rgba(11,23,33,0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 4,               // 👈 makes the card feel wide / spread
                py: 2.5,
              }}
            >
              <Box>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 500, color: '#60707D', margin: '0 2rem 1rem 0 ', display: 'block' }}
                >
                  Total Triggers
                </Typography>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700, color: '#0E1F2C', fontSize: '1.6rem' }}
                >
                  {triggers.length}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  bgcolor: '#ECF3F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BoltIcon sx={{ fontSize: 24, color: '#2A7BBB' }} />
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                minHeight: 110,
                borderRadius: 3,
                bgcolor: '#FFFFFF',
                border: '1px solid #BEE9D5',
                boxShadow: '0 18px 40px rgba(11,23,33,0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 4,
                py: 2.5,
              }}
            >
              <Box>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 500, color: '#60707D', margin: '0 2rem 1rem 0', display: 'block' }}
                >
                  Active Triggers
                </Typography>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700, color: '#0E1F2C', fontSize: '1.6rem' }}
                >
                  {activeCount}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  bgcolor: '#BEE9D5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShowChartIcon sx={{ fontSize: 24, color: '#17B26A' }} />
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                minHeight: 110,
                borderRadius: 3,
                bgcolor: '#FFFFFF',
                border: '1px solid #FDE0BA',
                boxShadow: '0 18px 40px rgba(11,23,33,0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 4,
                py: 2.5,
              }}
            >
              <Box>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 500, color: '#60707D', margin: '0 2rem 1rem 0', display: 'block' }}
                >
                  Alerts Generated
                </Typography>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700, color: '#0E1F2C', fontSize: '1.6rem' }}
                >
                  {alertsWithRca}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  bgcolor: '#FDE0BA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <WarningIcon sx={{ fontSize: 24, color: '#F79009' }} />
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                minHeight: 110,
                borderRadius: 3,
                bgcolor: '#FFFFFF',
                border: '1px solid #C3DAEC',
                boxShadow: '0 18px 40px rgba(11,23,33,0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 4,
                py: 2.5,
              }}
            >
              <Box>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 500, color: '#60707D', margin: '0 2rem 1rem 0', display: 'block' }}
                >
                  Anomalies Found
                </Typography>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700, color: '#0E1F2C', fontSize: '1.6rem' }}
                >
                  {anomaliesCount}
                </Typography>

              </Box>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  bgcolor: '#CFEEF5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AnalyticsIcon sx={{ fontSize: 24, color: '#2A7BBB' }} />
              </Box>
            </Paper>
          </Grid>
        </Grid> */}

      {/* </Paper> */}
      <Box
        sx={{ mb: 4 }}>
        <Typography variant="h1">
          Triggers
        </Typography>
      </Box>
      {/* FILTER BAR */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 3,
          bgcolor: '#FFFFFF',
          boxShadow: '0 10px 30px rgba(11,23,33,0.06)',
          border: '1px solid #DDE0E3',
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
        >
          <TextField
            placeholder="Search triggers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            fullWidth
            sx={{
              maxWidth: { md: 360 },
              '& .MuiOutlinedInput-root': {
                borderRadius: 999,
                bgcolor: '#ECF3F9',
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#85929C' }} />
                </InputAdornment>
              ),
            }}
          />

          <FormControl size="small" sx={{ minWidth: 170 }}>
            <InputLabel
              sx={{
                fontFamily: '"Montserrat", sans-serif',
                fontWeight: 500,
              }}
            >
              Category
            </InputLabel>
            <Select
              value={filterCategory}
              label="Category"
              onChange={(e) => setFilterCategory(e.target.value)}
              sx={{
                borderRadius: 999,
                bgcolor: '#ECF3F9',
              }}
            >
              <MenuItem value="All">All Categories</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel
              sx={{
                fontFamily: '"Montserrat", sans-serif',
                fontWeight: 500,
              }}
            >
              Status
            </InputLabel>
            <Select
              value={filterStatus}
              label="Status"
              onChange={(e) => setFilterStatus(e.target.value)}
              sx={{
                borderRadius: 999,
                bgcolor: '#ECF3F9',
              }}
            >
              <MenuItem value="All">All Status</MenuItem>
              <MenuItem value="Enable">Enable</MenuItem>
              <MenuItem value="Disable">Disable</MenuItem>
            </Select>
          </FormControl>

          <Box sx={{ flexGrow: 1 }} />

          <IconButton
            onClick={fetchTriggers}
            sx={{
              width: 40,
              height: 40,
              borderRadius: '999px',
              border: '1px solid #BDC4CA',
              bgcolor: '#EDEEF0',
              '&:hover': {
                bgcolor: '#C3DAEC',
                transform: 'rotate(180deg)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            <RefreshIcon sx={{ color: '#2A7BBB', fontSize: 20 }} />
          </IconButton>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
            sx={{
              borderRadius: 999,
              px: 3,
              height: 40,
              bgcolor: '#4C90C6',
              // bgcolor: '#2A7BBB',
              // boxShadow: '0 14px 28px rgba(83,195,221,0.4)',
              '&:hover': {
                bgcolor: '#2A7BBB',
                boxShadow: '0 10px 18px rgba(83,195,221,0.55)',
              },
            }}
          >
            Create Trigger
          </Button>
        </Stack>
      </Paper>

      {/* TRIGGERS GRID */}
      <Grid container spacing={2} >
        {isInitialLoading ? (
          <CircularLoader />
        ) : filteredTriggers.length === 0 ? (
          <Paper
            sx={{
              p: 6,
              textAlign: 'center',
              mt: 3,
              borderRadius: 3,
              bgcolor: '#FFFFFF',
              boxShadow: '0 10px 32px rgba(11,23,33,0.06)',
              width: '100%',
            }}
          >
            <AnalyticsIcon sx={{ fontSize: 60, color: '#C3DAEC', mb: 2 }} />
            <Typography
              variant="h6"
              sx={{ mb: 1, color: '#0E1F2C', fontWeight: 600 }}
            >
              No triggers found
            </Typography>
            <Typography
              variant="body2"
              sx={{ mb: 3, color: '#60707D', fontWeight: 400 }}
            >
              {searchTerm || filterCategory !== 'All' || filterStatus !== 'All'
                ? 'Try adjusting your search or filters.'
                : 'Create your first trigger to get started.'}
            </Typography>
            {!searchTerm && filterCategory === 'All' && filterStatus === 'All' && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
                sx={{
                  borderRadius: 999,
                  px: 3,
                  bgcolor: '#4C90C6',
                  '&:hover': { bgcolor: '#2A7BBB' },
                }}
              >
                Create Your First Trigger
              </Button>
            )}
          </Paper>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',          // 1 per row on mobile
                md: 'repeat(2, 1fr)' // 2 per row on desktop
              },
              gap: 3,
              width: '100%',
            }}
          >{
              filteredTriggers.map((trigger, index) => (
                <Grid width={"100%"} item xs={12} sm={12} md={12} lg={12} xl={12} key={trigger.id}>
                  <Fade in key={trigger.id} timeout={300 + index * 80}>
                    <Card
                      elevation={0}
                      sx={{
                        width: "100%",
                        height: '100%',
                        borderRadius: 4,
                        border: '1px solid #CFEEF5',
                        background: '#FFFFFF',
                        boxShadow: '0 18px 40px rgba(11, 23, 33, 0.06)',
                      }}
                    >
                      <CardContent sx={{ p: 3.5, display: 'flex', flexDirection: 'column', height: '100%' }}>
                        {/* Top row: icon + status on left, category + actions on right */}
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mb: 2.5,
                            gap: 2,
                          }}
                        >
                          {/* Left side: icon + status pill */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            {/* status pill */}
                            <IconButton
                              onClick={() => toggleTrigger(trigger.id)}
                              size="small"
                              sx={{
                                borderRadius: 999,
                                px: 1.8,
                                bgcolor: trigger.status === 'Enable' ? '#BEE9D5' : '#EDEEF0',
                                color: trigger.status === 'Enable' ? '#107948' : '#60707D',
                                '&:hover': {
                                  bgcolor: trigger.status === 'Enable' ? '#A6E3C8' : '#E2E3E5',
                                },
                              }}
                            >
                              {trigger.status === 'Enable' ? (
                                <PlayIcon sx={{ fontSize: 16 }} />
                              ) : (
                                <PauseIcon sx={{ fontSize: 16 }} />
                              )}
                              <span style={{ fontSize: 12, fontWeight: 600, marginLeft: "4px" }}>
                                {trigger.status === 'Enable' ? 'Enabled' : 'Disabled'}
                              </span>
                            </IconButton>
                          </Box>

                          {/* right side: category + edit/delete */}
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            <Chip
                              label={trigger.category}
                              size="small"
                              sx={{
                                borderRadius: 999,
                                padding: 0.9,
                                bgcolor: '#ECF3F9',
                                color: '#2A7BBB',
                                fontWeight: 500,
                              }}
                            />
                            <IconButton
                              size="medium"
                              onClick={() => handleEditClick(trigger)}
                              sx={{
                                color: '#85929C',
                                '&:hover': {
                                  color: '#2A7BBB',
                                  bgcolor: '#ECF3F9',
                                },
                              }}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="medium"
                              onClick={() => handleDelete(trigger)}
                              sx={{
                                color: '#85929C',
                                '&:hover': {
                                  color: '#F79009',
                                  bgcolor: '#FDE0BA',
                                },
                              }}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>

                        {/* Title */}
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 700,
                            color: '#0E1F2C',
                            mb: 2,
                            fontSize: '1.05rem',
                          }}
                        >
                          {trigger.triggername}
                        </Typography>

                        {/* Prompt box */}
                        <Box
                          sx={{
                            p: 2,
                            bgcolor: '#ECF3F9',
                            border: '1px solid #C3DAEC',
                            borderRadius: 2,
                            mb: 2,
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              lineHeight: 1.4,
                              color: '#0E1F2C',
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              fontWeight: 400,
                            }}
                          >
                            {trigger.prompt}
                          </Typography>
                        </Box>

                        <Divider sx={{ mb: 2.5, borderColor: '#DDE0E3' }} />

                        {/* footer meta row with space-between */}
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 2,
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CalendarToday sx={{ fontSize: 16, color: '#85929C' }} />
                            <Typography
                              variant="caption"
                              sx={{ color: '#60707D', fontWeight: 500 }}
                            >
                              Created:{' '}
                              {trigger.createdAt ? formatTimestamp(trigger.createdAt) : '—'}
                            </Typography>
                          </Box>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AccessTime sx={{ fontSize: 16, color: '#85929C' }} />
                            <Typography
                              variant="caption"
                              sx={{ color: '#60707D', fontWeight: 500 }}
                            >
                              Last Triggered:{' '}
                              {trigger.lasttriggered
                                ? formatTimestamp(trigger.lasttriggered)
                                : 'Never'}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Fade>
                </Grid>
              ))
            }</Box>
        )}
      </Grid>

      {/* Edit Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={handleEditClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 2,
            fontFamily: '"Montserrat", sans-serif',
            fontWeight: 600,
            color: '#3A4F5F',
          }}
        >
          Edit Trigger
          <IconButton
            size="small"
            onClick={handleEditClose}
            sx={{
              color: '#60707D',
              '&:hover': {
                color: '#0E1F2C',
              },
            }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: '#DDE0E3' }}>
          <Stack spacing={3}>
            <TextField
              label="Trigger Name"
              fullWidth
              value={editFormData.triggername}
              onChange={(e) =>
                setEditFormData({ ...editFormData, triggername: e.target.value })
              }
            />
            <TextField
              label="Prompt"
              fullWidth
              multiline
              rows={6}
              value={editFormData.prompt}
              onChange={(e) =>
                setEditFormData({ ...editFormData, prompt: e.target.value })
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={handleEditClose}
            variant="outlined"
            sx={{
              textTransform: 'none',
              borderRadius: '8px',
              color: '#60707D',
              borderColor: '#DDE0E3',
              '&:hover': {
                borderColor: '#3A4F5F',
                bgcolor: '#EDEEF0',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleEditSave}
            variant="contained"
            disabled={
              !editFormData.triggername.trim() || !editFormData.prompt.trim()
            }
            sx={{
              textTransform: 'none',
              borderRadius: '8px',
              bgcolor: '#2A7BBB',
              '&:hover': {
                bgcolor: '#23679D',
              },
              '&:disabled': {
                bgcolor: '#DDE0E3',
              },
            }}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmationDialog
        open={open}
        onCancel={handleCancel}
        onConfirm={handleConfirm}
        message="Are you sure you want to delete this trigger?"
        title="Delete Trigger"
      />

      {/* Create Trigger Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        disableScrollLock
        PaperProps={{
          sx: {
            borderRadius: 2,
            bgcolor: '#FFFFFF',
          },
        }}
      >
        <DialogTitle>
          <Typography
            variant="h6"
            sx={{ fontWeight: 600, color: '#3A4F5F', fontSize: '1.25rem' }}
          >
            Create New AI Trigger
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: '#60707D', fontWeight: 400 }}
          >
            Define intelligent monitoring conditions.
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {isGenerating && (
            <Box sx={{ mb: 2 }}>
              <LinearProgress
                sx={{ '& .MuiLinearProgress-bar': { bgcolor: '#2A7BBB' } }}
              />
              <Typography
                variant="body2"
                sx={{ mt: 1, textAlign: 'center', color: '#60707D', fontWeight: 400 }}
              >
                AI is analyzing your prompt and generating insights...
              </Typography>
            </Box>
          )}

          <Stack spacing={3} mt={2}>
            <TextField
              label="Trigger Name"
              fullWidth
              value={newTrigger.triggername}
              onChange={(e) =>
                setNewTrigger({ ...newTrigger, triggername: e.target.value })
              }
              placeholder="e.g., Check 20% weekly drop in car wash count"
            />

            <TextField
              label="Category"
              placeholder="Customer Retention, Business Performance, etc."
              fullWidth
              value={newTrigger.category}
              onChange={(e) =>
                setNewTrigger({ ...newTrigger, category: e.target.value })
              }
            />

            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Frequency</InputLabel>
              <Select
                label="Frequency"
                fullWidth
                value={newTrigger.frequency}
                onChange={(e) =>
                  setNewTrigger({ ...newTrigger, frequency: e.target.value })
                }
              >
                {['Daily', 'Weekly', 'Monthly'].map((f) => (
                  <MenuItem key={f} value={f}>
                    {f}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="AI Prompt"
              fullWidth
              multiline
              rows={4}
              value={newTrigger.prompt}
              onChange={(e) =>
                setNewTrigger({ ...newTrigger, prompt: e.target.value })
              }
              placeholder="Describe what you want to detect. Be specific about conditions, thresholds, and patterns..."
              helperText="AI will analyze your prompt and create an intelligent detection system."
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={() => setOpenDialog(false)}
            sx={{
              color: '#60707D',
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreateTrigger}
            variant="contained"
            disabled={!newTrigger.triggername || !newTrigger.prompt || isGenerating}
            startIcon={<AddIcon />}
            sx={{
              bgcolor: '#2A7BBB',
              '&:hover': { bgcolor: '#46A4BA' },
            }}
          >
            {isGenerating ? 'Generating...' : 'Create Trigger'}
          </Button>
        </DialogActions>
      </Dialog>

      <Notification
        severity={notification.severity}
        title={notification.title}
        message={notification.message}
        show={notification.show}
        autoHideDuration={2500}
        onClose={() => setNotification({ ...notification, show: false })}
      />

    </ThemeProvider>
  );
}
