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
  Menu,
  Divider,
  Stack,
  LinearProgress,
  Fade,
  ThemeProvider,
  createTheme,
  Icon,
  Breadcrumbs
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
  FilterList as FilterListIcon,
  InfoOutline as InfoOutlineIcon,
  MoreVert as MoreVertIcon,
  AccessTime as AccessTimeIcon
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
  const [filterFrequency, setFilterFrequency] = useState('All');
  const [showCreatePage, setShowCreatePage] = useState(false);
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

  const [anchorEl, setAnchorEl] = useState(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);

    
    const openFilterMenu = Boolean(filterAnchorEl);
    const openMenu = Boolean(anchorEl);


    const handleFilterClick = (event) => {
      setFilterAnchorEl(event.currentTarget);
    };

    const handleFilterClose = () => {
      setFilterAnchorEl(null);
    };

    const handleMenuOpen = (event, trigger) => {
      setAnchorEl(event.currentTarget);
      setSelectedTrigger(trigger);
    };

    const handleMenuClose = () => {
      setAnchorEl(null);
    };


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
  };setShowCreatePage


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
          (trigger.triggername || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (trigger.promptoverview || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'All') {
      filtered = filtered.filter((trigger) => trigger.status === filterStatus);
    }
    if (filterFrequency !== 'All') {
      filtered = filtered.filter((trigger) => trigger.frequency === filterFrequency);
    }

    setFilteredTriggers(filtered);
  }, [triggers, searchTerm, filterCategory, filterStatus, filterFrequency]);

  const handleCreateTrigger = async () => {
    if (!newTrigger.triggername || !newTrigger.prompt) return;
    setIsGenerating(true);
    try {
      const response = await createTrigger({...newTrigger, prompt: addPromptPrefix(newTrigger.prompt, newTrigger.frequency) });
      console.log('Trigger created:', response);
      setTriggers((prev) => [...prev, { ...response, prompt: newTrigger.prompt }]);
      setNewTrigger({
        triggername: "",
        prompt: "",
        category: "Business Performance",
        frequency: "Daily",
      });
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
      setShowCreatePage(false);
      setIsGenerating(false);
    }
  };

  const fetchTriggers = async () => {
    try {
      setIsInitialLoading(true);
      const response = await getTriggers();
      let res = response.map((trig) => ({ ...trig, prompt: removePromptPrefix(trig.prompt) }));
      setTriggers(res);
      console.log("triggers", res);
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

      <Box sx={{ py: 3 }}>
      
      {showCreatePage ? (
        <>
          <Breadcrumbs separator="/" sx={{ mb: 4, fontSize: "14px" }}>
          <Typography sx={{ color: "#98A2B3", fontWeight: 500 }}>
            QAD
          </Typography>

          <Typography sx={{ color: "#98A2B3", fontWeight: 500 }}>
            Alert Triggers
          </Typography>

          <Typography sx={{ color: "#344054", fontWeight: 600 }}>
            Create Alert Triggers
          </Typography>
        </Breadcrumbs>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h1">
            Create Alert Triggers
          </Typography>

          {/* Buttons */}
          <Box sx={{ display: "flex", gap: 2 }}>
            {/* Cancel */}
            <Button
              variant="outlined"
              onClick={() => {
                setShowCreatePage(false);
                setNewTrigger({
                  triggername: "",
                  prompt: "",
                  category: "Business Performance",
                  frequency: "Daily",
                });
              }}
              sx={{
                borderRadius: "8px",
                px: 4,
                fontWeight: 600,
                textTransform: "none",
                height:"40px"
              }}
            >
              Cancel
            </Button>

            {/* Save */}
            <Button
              variant="contained"
              disabled={
                !newTrigger.triggername.trim() ||
                !newTrigger.prompt.trim() ||
                isGenerating
              }
              
              onClick={handleCreateTrigger}
              sx={{
                borderRadius: "8px",
                px: 4,
                fontWeight: 600,
                height:"40px",
                textTransform: "none",
                bgcolor: theme.palette.primary.light,
                "&:hover": { bgcolor: theme.palette.primary.main },
                "&.Mui-disabled": {
                  bgcolor: "#A9CBE6",
                  color: "#FFFFFF",    
                  opacity: 1,        
                },
              }}
            >
              {isGenerating ? "Saving..." : "Save"}
            </Button>

          </Box>
        </Box>

        <Card
          sx={{
            borderRadius: "18px",
            p: 4,
            boxShadow: "0px 8px 30px rgba(0,0,0,0.06)",
          }}
        >
          <Stack spacing={3}>

            <Box>
              <Typography sx={{ fontWeight: 600, mb: 1 }}>
                Title
              </Typography>

              <TextField
                fullWidth
                placeholder="Enter Title"
                  slotProps={{
                    htmlInput: {
                      maxLength: 100,
                    },
                  }}
                value={newTrigger.triggername}
                onChange={(e) =>
                  setNewTrigger({
                    ...newTrigger,
                    triggername: e.target.value,
                  })
                }
                  sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px",
                    height: "50px",
                  },
                }}
              />
              <Typography sx={{ fontSize: "16px", color: theme.typography.body2.color, textAlign: "right", mt: 0.5 }}>
                {newTrigger.triggername.length}/100
              </Typography>

            </Box>

            {/* Category + Frequency */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "450px 450px", 
                gap: "12px",
                justifyContent: "start", 
              }}
            >
              {/* Category */}
              <Box>
                <Typography sx={{ fontWeight: 600, mb: 1 }}>
                  Category
                </Typography>

                <FormControl sx={{ width: "450px" }}>
                  <Select
                    value={newTrigger.category}
                    onChange={(e) =>
                      setNewTrigger({
                        ...newTrigger,
                        category: e.target.value,
                      })
                    }
                    renderValue={(selected) => selected}
                    sx={{borderRadius: "12px", height: "50px"}}
                    MenuProps={{
                      PaperProps: {
                        sx: {
                          borderRadius: "12px", 
                          mt: 1,
                        },
                      },
                    }}
                  >
                    {categories.map((cat) => (
                      <MenuItem key={cat} value={cat}
                        sx={{
                            "&.Mui-selected": {
                              backgroundColor: "transparent !important",
                            },
                            "&.Mui-selected:hover": {
                              backgroundColor: "transparent !important",
                            },
                            "&:hover": {
                              backgroundColor: "transparent",
                            },
                          }}>

                        <Box
                        sx={{
                          px: 2,
                          py: 1,
                          borderRadius: "8px",
                          backgroundColor:
                            newTrigger.category === cat ? "#C3DAEC" : "transparent",
                          color:
                            newTrigger.category === cat ? theme.palette.primary.main : "#232425ff",
                          fontWeight:
                            newTrigger.category === cat ? 600 : 400,
                        }}
                      >
                        {cat}
                      </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              {/* Frequency */}
              <Box>
                <Typography sx={{ fontWeight: 600, mb: 1 }}>
                  Frequency
                </Typography>

                <FormControl sx={{ width: "450px" }}>
                  <Select
                    value={newTrigger.frequency}
                    onChange={(e) =>
                      setNewTrigger({
                        ...newTrigger,
                        frequency: e.target.value,
                      })
                    }
                    sx={{borderRadius: "12px", height: "50px"}}
                    MenuProps={{
                      PaperProps: {
                        sx: {
                          borderRadius: "12px", 
                          mt: 1,
                        },
                      },
                    }}
                    renderValue={(selected) => selected}
                  >
                    {["Daily", "Weekly", "Monthly"].map((f) => (
                      <MenuItem key={f}
                          value={f}
                          disableRipple
                          sx={{
                            "&.Mui-selected": {
                              backgroundColor: "transparent !important",
                            },
                            "&.Mui-selected:hover": {
                              backgroundColor: "transparent !important",
                            },
                            "&:hover": {
                              backgroundColor: "transparent",
                            },
                          }} >
                        <Box
                        sx={{
                          px: 2,
                          py: 1,
                          borderRadius: "8px",
                          backgroundColor:
                            newTrigger.frequency === f ? "#C3DAEC" : "transparent",
                          color:
                            newTrigger.frequency === f ? theme.palette.primary.main : "#232425ff",
                          fontWeight:
                            newTrigger.frequency === f ? 600 : 400,
                        }}
                      >
                        {f}
                      </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Box>

            {/* AI Prompt */}
            <Box>
              <Typography sx={{ fontWeight: 600, mb: 1 }}>
                AI Prompt
              </Typography>

              <TextField
                fullWidth
                multiline
                rows={5}
                placeholder="Describe what the AI should detect..."
                value={newTrigger.prompt}
                onChange={(e) =>
                  setNewTrigger({
                    ...newTrigger,
                    prompt: e.target.value,
                  })
                }
                slotProps={{
                    htmlInput: {
                      maxLength: 2500,
                    },
                  }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px",
                  },
                }}
              />
              <Typography sx={{ fontSize: "16px", color: theme.palette.text.secondary, textAlign: "right", mt: 0.5 }}>
                {newTrigger.prompt.length}/2500
              </Typography>
            </Box>
          </Stack>
        </Card>
        </>
      ) : (
        <>
          <Box
        sx={{ mb: 4, }}>
        {/* BREADCRUMB NAVIGATION */}
          <Breadcrumbs
            separator="/"
            sx={{
              mb: 4,
              fontSize: "14px",
            }}
          >
              {/* Level 1 */}
              <Typography sx={{ color: "#98A2B3", fontWeight: 500 }}>
                QAD
              </Typography>

              {/* Level 2 */}
              <Typography
                sx={{
                  color: showCreatePage? "#98A2B3" : "#344054",
                  fontWeight: showCreatePage ? 500 : 600,
                }}
              >
                Alert Triggers
              </Typography>

              {/* Level 3 (Only when dialog open) */}
              {showCreatePage&& (
                <Typography
                  sx={{
                    color: "#344054",
                    fontWeight: 600,
                  }}
                >
                  Create Alert Trigger
                </Typography>
              )}
          </Breadcrumbs>

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h1">
              Alert Triggers
            </Typography>
            <InfoOutlineIcon sx={{ color: theme.palette.text.secondary, ml: 1, }} />
          </Box>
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
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', md: 'center' }}
          sx={{ mb: 2 }}
        >
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Alert Triggers ({filteredTriggers.length})
            </Typography>
          <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            fullWidth
            sx={{
              maxWidth: { md: 220 },
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#000' }} />
                </InputAdornment>
              ),
            }}
          />

          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={handleFilterClick}
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 500,
              px: 2,
              height: 40,
              borderColor: "#bebfc0ff",
              color: theme.typography.allVariants.color,
              backgroundColor: "#FFFFFF",

              "&:hover": {
                backgroundColor: "#F5F9FC",
                borderColor: "#BDC4CA",
              },
            }}
          >
            Filters
          </Button>
          <Menu
                  anchorEl={filterAnchorEl}
                  open={openFilterMenu}
                  onClose={handleFilterClose}
                  PaperProps={{
                    sx: {
                      borderRadius: "14px",
                      p: 2,
                      width: 250,
                      mt:1
                    },
                  }}
                >
                  {/* STATUS */}
                  <Typography sx={{ fontWeight: 600, mb: 1 }}>
                    Status
                  </Typography>

                  {["All", "Enable", "Disable"].map((val) => (
                    <MenuItem
                      key={val}
                      selected={filterStatus === val}
                      onClick={() => {
                        setFilterStatus(val);
                        handleFilterClose();
                      }}
                      sx={{
                        borderRadius: "8px",

                        "&.Mui-selected": {
                          backgroundColor: theme.palette.primary.light,
                          color:"#fff"
                        },

                        "&.Mui-selected:hover": {
                          backgroundColor: theme.palette.primary.dark,
                        },
                      }}
                    >
                      {val === "All"
                        ? "All"
                        : val === "Enable"
                        ? "Active"
                        : "Deactivated"}
                    </MenuItem>
                  ))}

                  <Divider sx={{ my: 1 }} />

                  {/* FREQUENCY */}
                  <Typography sx={{ fontWeight: 600, mb: 1 }}>
                    Frequency
                  </Typography>

                  {["All", "Daily", "Weekly", "Monthly"].map((val) => (
                    <MenuItem
                      key={val}
                      onClick={() => {
                        setFilterFrequency(val);
                        handleFilterClose();
                      }}
                      selected={filterFrequency === val}
                      sx={{
                        borderRadius: "8px",

                        "&.Mui-selected": {
                          backgroundColor: theme.palette.primary.light,
                          color:"#fff"
                        },

                        "&.Mui-selected:hover": {
                          backgroundColor: theme.palette.primary.dark,
                        },
                      }}
                    >
                      {val === "All" ? "All" : val}
                    </MenuItem>
                  ))}
                </Menu> 

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowCreatePage(true)}
            sx={{
              borderRadius: 2,
              px: 3,
              height: 40,
              bgcolor: theme.palette.primary.light,
              '&:hover': {
                bgcolor: theme.palette.primary.main,
                boxShadow: '0 10px 18px rgba(83,195,221,0.55)',
              },
            }}
          >
            Create Trigger
          </Button>

          </Stack>
        </Stack>
      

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
              sx={{ mb: 3, color: theme.palette.text.secondary, fontWeight: 400 }}
            >
              {searchTerm || filterCategory !== 'All' || filterStatus !== 'All'
                ? 'Try adjusting your search or filters.'
                : 'Create your first trigger to get started.'}
            </Typography>
            {!searchTerm && filterCategory === 'All' && filterStatus === 'All' && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setShowCreatePage(true)}
                sx={{
                  borderRadius: 999,
                  px: 3,
                  bgcolor: theme.palette.primary.light,
                  '&:hover': { bgcolor: theme.palette.primary.main },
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
                          height: "100%",
                          borderRadius: "20px",
                          border: "1px solid #a2a8adff",
                          backgroundColor: "#fff",
                          boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
                          '&:hover': {
                            border: `1px solid ${theme.palette.primary.main}`,
                          }
                        }}
                      >
                        <CardContent
                          sx={{
                            p: 3,
                            display: "flex",
                            flex: 1,   
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          {/* 🔥 TOP ROW: Chips + Menu */}
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            {/* Chips */}
                            <Box sx={{ display: "flex", gap: 1 }}>
                              <Chip
                                label={trigger.category}
                                variant="outlined"
                                sx={{
                                  borderRadius: "10px",
                                  fontWeight: 500,
                                  fontSize: "14px",
                                  px: 1,
                                  color: theme.palette.primary.main,
                                  height: "40px"
                                }}
                              />

                              <Chip
                                label={trigger.frequency}
                                variant="outlined"
                                sx={{
                                  borderRadius: "10px",
                                  fontWeight: 500,
                                  fontSize: "14px",
                                  px: 1,
                                  color: theme.palette.primary.main,
                                  height: "40px"
                                }}
                              />
                            </Box>

                            {/* 3-dot menu */}
                            <IconButton
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMenuOpen(e, trigger)
                              }}
                              sx={{
                                borderRadius: "10px",
                                border: "1px solid #E0E0E0",
                              }}
                            >
                              <MoreVertIcon />

                            </IconButton>
                              <Menu
                                anchorEl={anchorEl}
                                open={openMenu}
                                onClose={handleMenuClose}
                                PaperProps={{
                                  sx: {
                                    borderRadius: "14px",
                                    boxShadow: "0px 10px 30px rgba(0,0,0,0.12)",
                                    minWidth: 180,
                                    p: 1,
                                    ml: -16,
                                    mt:1
                                  },
                                }}
                              >
                                {/* Edit */}
                                <MenuItem
                                  autoFocus
                                  onClick={() => {
                                    handleEditClick(selectedTrigger);
                                    handleMenuClose();
                                  }}
                                  sx={{
                                    borderRadius: "8px",
                                    marginBottom: "4px",
                                    height:"40px",
                                    fontWeight: 600,
                                      "&:focus": {
                                        backgroundColor: "#C3DAEC",
                                        color: theme.palette.primary.main,
                                      },
                                        "&:hover": {
                                      backgroundColor: "#C3DAEC",
                                      color: theme.palette.primary.main,
                                    },
                                  }}
                                >
                                  Edit
                                </MenuItem>

                                {/* Activate/Deactivate */}
                                <MenuItem
                                  onClick={() => {
                                    toggleTrigger(selectedTrigger.id);
                                    handleMenuClose();
                                  }}
                                  sx={{
                                    borderRadius: "10px",
                                    fontWeight: 600,
                                    height:"40px",
                                    "&:hover": {
                                      backgroundColor: "#C3DAEC",
                                      color: theme.palette.primary.main,
                                    },
                                  }}
                                >
                                  {selectedTrigger?.status === "Enable"
                                    ? "Deactivate"
                                    : "Activate"}
                                </MenuItem>

                                {/* Delete */}
                                <MenuItem
                                  onClick={() => {
                                    handleDelete(selectedTrigger);
                                    handleMenuClose();
                                  }}
                                  sx={{
                                    borderRadius: "10px",
                                    fontWeight: 600,
                                    height:"40px",
                                    "&:hover": {
                                      backgroundColor: "#C3DAEC",
                                      color: theme.palette.primary.main,
                                    },
                                  }}
                                >
                                  Delete
                                </MenuItem>
                              </Menu>
                          </Box>

                          <Typography
                            sx={{
                              fontSize: "16px",
                              fontWeight: 600,
                              color: "#344054",
                            }}
                          >
                            {trigger.triggername}
                          </Typography>

                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 2,
                              p: 2,
                              borderRadius: "14px",
                              border: `1px solid ${theme.palette.primary.main}`,
                              backgroundColor: "#F2F8FD",
                            }}
                          >

                            <BoltIcon sx={{ color: theme.palette.primary.main, width:20, height:20, mt: 0.5 }} />

                            <Typography
                              sx={{
                                fontSize: "14px",
                                fontWeight: 400,
                                color: "#475467",
                                lineHeight: 1.4,
                              }}
                            >
                              {trigger.prompt}
                            </Typography>
                          </Box>

                          <Box
                            sx={{height:"40px",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              mt: "auto",
                              flexWrap: "wrap",
                              gap: 2,
                            }}
                          >
                            {/* Status pill */}
                            <Chip
                                icon={
                                  <Box
                                    sx={{
                                      width: 8,
                                      height: 8,
                                      borderRadius: "50%",
                                      backgroundColor:
                                        trigger.status === "Enable" ? "#12B76A" : "#F04438",
                                    }}
                                  />
                                }
                                label={trigger.status === "Enable" ? "Active" : "Deactivated"}
                                variant="outlined"
                                sx={{
                                  borderRadius: "10px",
                                  px: 1,
                                  "& .MuiChip-label": {
                                    fontWeight: 500,
                                    fontSize: "12px",
                                    color:theme.typography.h6.color
                                  },
                                    "& .MuiChip-icon": {
                                      marginLeft: "6px",
                                      marginRight: "-2px",
                                    },
                                }}
                              />


                            {/* Last Triggered */}
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <AccessTimeIcon sx={{ height:16, width:16, color: theme.palette.text.secondary }} />
                              <Typography
                                sx={{
                                  fontSize: "14px",
                                  color: "text.secondary",
                                  fontWeight: 400,
                                }}
                              >
                                Last Triggered:{" "}
                                {trigger.lasttriggered
                                  ? formatTimestamp(trigger.lasttriggered)
                                  : "Never"}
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
      </Paper>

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
              color: theme.typography.caption.color,
              '&:hover': {
                color: theme.typography.h1.color,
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
              color: theme.typography.caption.color,
              borderColor: '#DDE0E3',
              '&:hover': {
                borderColor: theme.typography.allVariants.color,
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
              bgcolor: theme.palette.primary.main,
              '&:hover': {
                bgcolor: theme.palette.primary.dark,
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

      <Notification
        severity={notification.severity}
        title={notification.title}
        message={notification.message}
        show={notification.show}
        autoHideDuration={2500}
        onClose={() => setNotification({ ...notification, show: false })}
      />
        </>
      )}
    </Box>
    </ThemeProvider>
  );
}
