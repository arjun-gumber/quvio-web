import {
    Add as AddIcon,
    BlockFlipped,
    BoltOutlined,
    Close,
    CloudCircleOutlined,
    Delete,
    Edit,
    NewspaperOutlined,
    WarningOutlined
} from '@mui/icons-material';
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Dialog,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    MenuItem,
    Paper,
    TextField,
    ThemeProvider,
    Typography
} from '@mui/material';
import { CalendarIcon } from '@mui/x-date-pickers';
import { useEffect, useState } from 'react';
import { addPlauisbleRCA, deletePlausibleRCA, editPlausibleRCA, getPlausibleRCA } from '../api/plausibleRCAService';
import { ButtonLoader } from '../components/ButtonLoader';
import CircularLoader from '../components/circularLoader';
import ConfirmationDialog from '../components/ConfirmationDialog';
import Notification from '../components/Notification';
import { componentTheme } from '../components/theme';
import { getRelevantIcon } from '../utils/getRelevantIcons';

const getSeverityColor = (severity) => {
    switch (severity) {
        case 'Low': return '#4caf50';
        case 'Medium': return '#ff9800';
        case 'High': return '#f44336';
        case 'Critical': return '#d32f2f';
        default: return '#757575';
    }
};


const getIconComponent = (iconKey) => {
    const iconMap = {
        weather: <CloudCircleOutlined />,
        holiday: <CalendarIcon />,
        road: <BlockFlipped />,
        news: <NewspaperOutlined />,
        warning: <WarningOutlined />,
        BubbleChart: <BoltOutlined />
    };

    return iconMap[iconKey] || <WarningOutlined />;
};

const getStatusColor = (status) => {
    switch (status) {
        case 'Data Source Found': return '#F8A230';
        case 'In Progress': return '#ff9800';
        case 'TBD': return '#2196f3';
        case 'Done': return '#3CBE82';
        default: return '#757575';
    }
};


export default function Plausible() {
    const [rows, setRows] = useState([]);
    const [open, setOpen] = useState(false);
    const [detailDialogOpen, setDetailDialogOpen] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [formData, setFormData] = useState({
        id: '',
        rootCause: '',
        description: '',
        severity: '',
        status: '',
    });
    const [isEditMode, setIsEditMode] = useState(false);
    const [editId, setEditId] = useState(null);
    const [selectedRCA, setSelectedRCA] = useState(null);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [loading, setLoading] = useState(false)
    const [notification, setNotification] = useState({ show: false, severity: "info", title: "", message: "" });
    const [touched, setTouched] = useState({
        rootCause: false,
        description: false,
        severity: false,
        status: false
    });

    const handleBlur = (field) => () => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };

    const showNotification = (severity, title, message) => {
        setNotification({
            show: true,
            severity,
            title,
            message,
        });
    };

    const fetchPlausibleRCA = async () => {
        try {
            setIsInitialLoading(true);
            const data = await getPlausibleRCA();
            setRows(data);
        } catch (error) {
            console.error("Error fetching Plausible RCA data:", error);
            const errMsg =
                (error && ((error.response && error.response.data && error.response.data.error) || error.message)) ||
                "Failed to fetch Plausible RCA data. Please try again.";
            showNotification("error", "Fetch Failed", errMsg);
        } finally {
            setIsInitialLoading(false);
        }
    };

    useEffect(() => {
        fetchPlausibleRCA();
    }, []);

    const handleClose = () => {
        setOpen(false);
    };

    const handleDetailDialogClose = () => {
        setDetailDialogOpen(false);
        setSelectedRCA(null);
    };

    const handleChange = (field) => (event) => {
        setFormData({
            ...formData,
            [field]: event.target.value
        });
    };

    const handleSave = async () => {
        setLoading(true)
        try {
            if (isEditMode && editId) {
                await editPlausibleRCA(editId, formData);
            } else {
                await addPlauisbleRCA(formData);
            }
            await fetchPlausibleRCA();
            setFormData({
                id: '',
                rootCause: '',
                description: '',
                severity: '',
                status: '',
            });
            setIsEditMode(false);
            showNotification("success", "Success", `Plausible RCA ${isEditMode ? 'updated' : 'added'} successfully.`);
            setEditId(null);
            handleClose();
            setLoading(false)
        } catch (error) {
            console.error("Error saving Plausible RCA data:", error);
            const errMsg =
                (error && ((error.response && error.response.data && error.response.data.error) || error.message)) ||
                "Failed to save Plausible RCA. Please try again.";
            showNotification("error", "Save Failed", errMsg);
            setLoading(false)
        }
    };

    const handleEdit = (row) => {
        console.log('Editing row:', row);
        const { rootCause, description, severity, status, id, icon } = row;
        setFormData({ id, rootCause, description, severity, status });
        setIsEditMode(true);
        setEditId(id);
        setDetailDialogOpen(false);
        setOpen(true);
    };

    const handleDelete = (row) => {
        setDialogOpen(true);
        setSelectedRCA(row);
        setDetailDialogOpen(false);
    };

    const handleConfirm = async () => {
        try {
            await deletePlausibleRCA(selectedRCA?.id);
            setRows(rows.filter(t => t.id !== selectedRCA.id));
            showNotification("success", "Plausible Deleted", "Plausible RCA deleted successfully.");
        } catch (error) {
            const errMsg =
                (error && ((error.response && error.response.data && error.response.data.error) || error.message)) ||
                "Failed to delete Plausible RCA. Please try again.";
            showNotification("error", "Delete Failed", errMsg);
        } finally {
            setDialogOpen(false);
            setSelectedRCA(null);
        }
    };

    const handleAdd = () => {
        setFormData({ rootCause: '', description: '', severity: '', status: '', icon: 'BubbleChart' });
        setTouched({
            rootCause: false,
            description: false,
            severity: false,
            status: false
        });
        setIsEditMode(false);
        setEditId(null);
        setOpen(true);
    };

    const handleCardClick = (row) => {
        setSelectedRCA(row);
        setDetailDialogOpen(true);
    };

    return (
        <ThemeProvider theme={componentTheme}>
            <Box>
                <Box
                    sx={{ mb: 4 }}>
                    <Typography variant="h1">
                        Plausible Root Causes
                    </Typography>
                </Box>

                {/* Header */}
                <Paper
                    elevation={0}
                    sx={{
                        borderRadius: 4,
                        p: 4,
                        mb: 4,
                        color: 'white',
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 2,
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box>
                                <Typography variant="h6" >
                                    Plausible Root Causes
                                </Typography>
                                <Typography variant="body1" sx={{ mt: 0.5 }}>
                                    Identify and manage potential factors affecting operations
                                </Typography>
                            </Box>
                        </Box>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={handleAdd}
                            sx={{
                                borderRadius: 999,
                                px: 3,
                                height: 40,
                                bgcolor: '#4C90C6',
                                '&:hover': {
                                    bgcolor: '#2A7BBB',
                                    boxShadow: '0 10px 18px rgba(83,195,221,0.55)',
                                },
                            }}
                        >
                            Add Root Cause
                        </Button>

                    </Box>
                </Paper>

                {/* Stats */}
                <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
                    <Paper
                        sx={{
                            px: 3,
                            py: 2,
                            borderRadius: 2,
                            flex: 1,
                            minWidth: 150,
                            borderLeft: '4px solid #0D9488',
                        }}
                    >
                        <Typography variant="h4" fontWeight={700} color="#0D9488">
                            {rows.length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Total Root Causes
                        </Typography>
                    </Paper>
                    <Paper
                        sx={{
                            px: 3,
                            py: 2,
                            borderRadius: 2,
                            flex: 1,
                            minWidth: 150,
                            borderLeft: '4px solid #4caf50',
                        }}
                    >
                        <Typography variant="h4" fontWeight={700} color="#4caf50">
                            {rows.filter((rc) => rc.status === 'Done').length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Done
                        </Typography>
                    </Paper>
                    <Paper
                        sx={{
                            px: 3,
                            py: 2,
                            borderRadius: 2,
                            flex: 1,
                            minWidth: 150,
                            borderLeft: '4px solid #f44336',
                        }}
                    >
                        <Typography variant="h4" fontWeight={700} color="#f44336">
                            {rows.filter((rc) => rc.severity === 'Critical' || rc.severity === 'High').length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            High/Critical Severity
                        </Typography>
                    </Paper>
                </Box>


                {/* Loading State */}
                {isInitialLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                        <CircularLoader />
                    </Box>
                ) : (
                    <>
                        {/* Grid of Root Cause Cards */}
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: {
                                    xs: '1fr',
                                    sm: 'repeat(2, 1fr)',
                                    md: 'repeat(3, 1fr)',
                                },
                                gap: 3,
                            }}
                        >
                            {rows.map((row) => {
                                const isDone = row.status === 'Done';
                                return (
                                    <Card
                                        key={row.id}
                                        onClick={() => handleCardClick(row)}
                                        sx={{
                                            borderRadius: 3,
                                            boxShadow: isDone
                                                ? 'inset 0 0 0 1px #3CBE82'
                                                : '0 1px 3px rgba(0,0,0,0.08)',

                                            backgroundColor: isDone ? '#F0FDF4' : '#FFFFFF',

                                            opacity: isDone ? 0.9 : 1,

                                            transition: 'all 0.3s ease',
                                            cursor: 'pointer',

                                            '&:hover': {
                                                boxShadow: isDone
                                                    ? 'inset 0 0 0 1px #3CBE82'
                                                    : '0 8px 16px rgba(0,0,0,0.12)',
                                                transform: isDone ? 'none' : 'translateY(-4px)',
                                            },

                                            display: 'flex',
                                            flexDirection: 'column',
                                            height: '100%',
                                        }}
                                    >
                                        <CardContent sx={{ flexGrow: 1 }}>
                                            {/* Icon and Title */}
                                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                                                <Box
                                                    sx={{
                                                        width: 56,
                                                        height: 56,
                                                        borderRadius: 2,
                                                        bgcolor: '#ECF3F9',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: '#2A7BBB',
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    {getIconComponent(getRelevantIcon(row?.rootCause))}
                                                </Box>
                                                <Box sx={{ flex: 1 }}>
                                                    <Typography
                                                        variant="h6"
                                                        sx={{
                                                            fontWeight: 700,
                                                            color: '#1e293b',
                                                            mb: 1,
                                                            fontSize: '1.1rem',
                                                        }}
                                                    >
                                                        {row.rootCause}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                                        <Chip
                                                            label={row.severity}
                                                            size="small"
                                                            sx={{
                                                                bgcolor: getSeverityColor(row.severity) + '20',
                                                                color: getSeverityColor(row.severity),
                                                                fontWeight: 600,
                                                                fontSize: '0.7rem',
                                                                height: 22,
                                                            }}
                                                        />
                                                        <Chip
                                                            label={row.status}
                                                            size="small"
                                                            sx={{
                                                                bgcolor: getStatusColor(row.status) + '20',
                                                                color: getStatusColor(row.status),
                                                                fontWeight: 600,
                                                                fontSize: '0.7rem',
                                                                height: 22,
                                                            }}
                                                        />
                                                    </Box>
                                                </Box>
                                            </Box>

                                            {/* Description Preview */}
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    color: '#64748b',
                                                    lineHeight: 1.6,
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 3,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                }}
                                            >
                                                {row.description}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                )
                            })}
                        </Box>

                        {/* Empty State */}
                        {rows.length === 0 && (
                            <Paper
                                sx={{
                                    p: 6,
                                    textAlign: 'center',
                                    borderRadius: 3,
                                    bgcolor: 'background.paper',
                                }}
                            >
                                <Typography variant="h6" color="text.secondary" gutterBottom>
                                    No root causes found
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                    Get started by adding your first plausible root cause
                                </Typography>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={handleAdd}
                                    sx={{
                                        bgcolor: '#0D9488',
                                        '&:hover': { bgcolor: '#0D9488dd' },
                                        textTransform: 'none',
                                    }}
                                >
                                    Add Root Cause
                                </Button>
                            </Paper>
                        )}
                    </>
                )}


                {/* Detail Dialog */}
                <Dialog
                    open={detailDialogOpen}
                    onClose={handleDetailDialogClose}
                    maxWidth="sm"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: 3,
                        }
                    }}
                >
                    <DialogTitle sx={{ pb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                                <Box
                                    sx={{
                                        width: 56,
                                        height: 56,
                                        borderRadius: 2,
                                        bgcolor: '#ECF3F9',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#2A7BBB',
                                        flexShrink: 0,
                                    }}
                                >
                                    {getIconComponent(getRelevantIcon(selectedRCA?.rootCause))}
                                </Box>
                                <Box>
                                    <Typography variant="h6" fontWeight={700} color="#1e293b">
                                        {selectedRCA?.rootCause}
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                                        <Chip
                                            label={selectedRCA?.severity}
                                            size="small"
                                            sx={{
                                                bgcolor: getSeverityColor(selectedRCA?.severity) + '20',
                                                color: getSeverityColor(selectedRCA?.severity),
                                                fontWeight: 600,
                                            }}
                                        />
                                        <Chip
                                            label={selectedRCA?.status}
                                            size="small"
                                            sx={{
                                                bgcolor: getStatusColor(selectedRCA?.status) + '20',
                                                color: getStatusColor(selectedRCA?.status),
                                                fontWeight: 600,
                                            }}
                                        />
                                    </Box>
                                </Box>
                            </Box>
                            <IconButton
                                onClick={handleDetailDialogClose}
                                sx={{ color: '#64748b' }}
                            >
                                <Close />
                            </IconButton>
                        </Box>
                    </DialogTitle>

                    <Divider />

                    <DialogContent sx={{ pt: 3 }}>
                        <Typography variant="subtitle2" color="#64748b" sx={{ mb: 1, fontWeight: 600 }}>
                            Description
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{
                                color: '#475569',
                                lineHeight: 1.7,
                                mb: 3,
                                whiteSpace: 'pre-line'
                            }}
                        >
                            {selectedRCA?.description}
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                            <Button
                                variant="outlined"
                                startIcon={<Edit />}
                                onClick={() => handleEdit(selectedRCA)}
                                sx={{
                                    borderColor: '#2A7BBB',
                                    color: '#2A7BBB',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    '&:hover': {
                                        borderColor: '#2A7BBB',
                                        bgcolor: '#ECF3F9',
                                    }
                                }}
                            >
                                Edit
                            </Button>
                            <Button
                                variant="outlined"
                                startIcon={<Delete />}
                                onClick={() => handleDelete(selectedRCA)}
                                sx={{
                                    borderColor: '#F04438',
                                    color: '#F04438',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    '&:hover': {
                                        borderColor: '#F04438',
                                        bgcolor: '#ef444410',
                                    }
                                }}
                            >
                                Delete
                            </Button>
                        </Box>
                    </DialogContent>
                </Dialog>

                {/* Form Dialog */}
                <Dialog
                    open={open}
                    onClose={handleClose}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: 3,
                            minHeight: '400px',
                        }
                    }}
                >
                    <IconButton
                        onClick={handleClose}
                        sx={{
                            position: 'absolute',
                            right: 8,
                            top: 8,
                            color: '#64748b',
                        }}
                    >
                        <Close />
                    </IconButton>

                    <DialogContent sx={{ pt: 6, pb: 4, px: 4 }}>
                        <Typography
                            variant="h5"
                            component="h2"
                            align="center"
                            sx={{
                                fontWeight: 700,
                                mb: 4,
                                color: '#1e293b'
                            }}
                        >
                            {isEditMode ? 'Edit' : 'Add'} Plausible Root Cause
                        </Typography>
                        <Box sx={{
                            maxWidth: 800,
                            mx: 'auto',
                            p: 4,
                            backgroundColor: '#fff',
                            borderRadius: 3,
                            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
                        }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                                {/* Root Cause Field */}
                                <Box>
                                    <Typography
                                        variant="body1"
                                        sx={{
                                            mb: 1.5,
                                            fontWeight: 600,
                                            color: '#0f172a',
                                            fontSize: '15px',
                                            letterSpacing: '-0.01em'
                                        }}
                                    >
                                        Root Cause
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        placeholder="Enter root cause"
                                        value={formData.rootCause}
                                        onBlur={handleBlur('rootCause')}
                                        error={touched.rootCause && formData.rootCause === ''}
                                        helperText={touched.rootCause && formData.rootCause === '' ? 'Root Cause is required' : ''}
                                        onChange={handleChange('rootCause')}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#f8fafc',
                                                borderRadius: 2,
                                                transition: 'all 0.2s ease',
                                                '& fieldset': {
                                                    borderColor: '#e2e8f0',
                                                    borderWidth: '1.5px'
                                                },
                                                '&:hover': {
                                                    backgroundColor: '#f1f5f9',
                                                    '& fieldset': {
                                                        borderColor: '#cbd5e1',
                                                    }
                                                },
                                                '&.Mui-focused': {
                                                    backgroundColor: '#fff',
                                                    '& fieldset': {
                                                        borderColor: '#2A7BBB',
                                                        borderWidth: '2px'
                                                    }
                                                }
                                            },
                                            '& .MuiInputBase-input': {
                                                fontSize: '15px',
                                                padding: '13px 16px'
                                            }
                                        }}
                                    />
                                </Box>

                                {/* Description Field */}
                                <Box>
                                    <Typography
                                        variant="body1"
                                        sx={{
                                            mb: 1.5,
                                            fontWeight: 600,
                                            color: '#0f172a',
                                            fontSize: '15px',
                                            letterSpacing: '-0.01em'
                                        }}
                                    >
                                        Description
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        multiline
                                        rows={4}
                                        placeholder="Provide a detailed description of the root cause"
                                        onBlur={handleBlur('description')}
                                        error={touched.description && formData.description === ''}
                                        helperText={touched.description && formData.description === '' ? 'Description is required' : ''}
                                        value={formData.description}
                                        onChange={handleChange('description')}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#f8fafc',
                                                borderRadius: 2,
                                                transition: 'all 0.2s ease',
                                                '& fieldset': {
                                                    borderColor: '#e2e8f0',
                                                    borderWidth: '1.5px'
                                                },
                                                '&:hover': {
                                                    backgroundColor: '#f1f5f9',
                                                    '& fieldset': {
                                                        borderColor: '#cbd5e1',
                                                    }
                                                },
                                                '&.Mui-focused': {
                                                    backgroundColor: '#fff',
                                                    '& fieldset': {
                                                        borderColor: '#2A7BBB',
                                                        borderWidth: '2px'
                                                    }
                                                }
                                            },
                                            '& .MuiInputBase-input': {
                                                fontSize: '15px',
                                                lineHeight: 1.6
                                            }
                                        }}
                                    />
                                </Box>

                                {/* Severity and Status Fields */}
                                <Box sx={{ display: 'flex', gap: 3 }}>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography
                                            variant="body1"
                                            sx={{
                                                mb: 1.5,
                                                fontWeight: 600,
                                                color: '#0f172a',
                                                fontSize: '15px',
                                                letterSpacing: '-0.01em'
                                            }}
                                        >
                                            Severity
                                        </Typography>
                                        <TextField
                                            fullWidth
                                            select
                                            value={formData.severity}
                                            onBlur={handleBlur('severity')}
                                            error={touched.severity && formData.severity === ''}
                                            helperText={touched.severity && formData.severity === '' ? 'Severity is required' : ''}
                                            onChange={handleChange('severity')}
                                            placeholder="Select Severity Level"
                                            variant="outlined"
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    backgroundColor: '#f8fafc',
                                                    borderRadius: 2,
                                                    transition: 'all 0.2s ease',
                                                    '& fieldset': {
                                                        borderColor: '#e2e8f0',
                                                        borderWidth: '1.5px'
                                                    },
                                                    '&:hover': {
                                                        backgroundColor: '#f1f5f9',
                                                        '& fieldset': {
                                                            borderColor: '#cbd5e1',
                                                        }
                                                    },
                                                    '&.Mui-focused': {
                                                        backgroundColor: '#fff',
                                                        '& fieldset': {
                                                            borderColor: '#2A7BBB',
                                                            borderWidth: '2px'
                                                        }
                                                    }
                                                },
                                                '& .MuiInputBase-input': {
                                                    fontSize: '15px',
                                                    padding: '13px 16px'
                                                }
                                            }}
                                            SelectProps={{
                                                displayEmpty: true,
                                                renderValue: (value) => {
                                                    if (!value) {
                                                        return <span style={{ color: '#94a3b8' }}>Select severity</span>;
                                                    }
                                                    return value;
                                                }
                                            }}
                                        >
                                            <MenuItem value="Low">Low</MenuItem>
                                            <MenuItem value="Medium">Medium</MenuItem>
                                            <MenuItem value="High">High</MenuItem>
                                            <MenuItem value="Critical">Critical</MenuItem>
                                        </TextField>
                                    </Box>

                                    <Box sx={{ flex: 1 }}>
                                        <Typography
                                            variant="body1"
                                            sx={{
                                                mb: 1.5,
                                                fontWeight: 600,
                                                color: '#0f172a',
                                                fontSize: '15px',
                                                letterSpacing: '-0.01em'
                                            }}
                                        >
                                            Status
                                        </Typography>
                                        <TextField
                                            fullWidth
                                            select
                                            value={formData.status}
                                            onBlur={handleBlur('status')}
                                            error={touched.status && formData.status === ''}
                                            helperText={touched.status && formData.status === '' ? 'Status is required' : ''}
                                            onChange={handleChange('status')}
                                            placeholder="Status of the required data source"
                                            variant="outlined"
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    backgroundColor: '#f8fafc',
                                                    borderRadius: 2,
                                                    transition: 'all 0.2s ease',
                                                    '& fieldset': {
                                                        borderColor: '#e2e8f0',
                                                        borderWidth: '1.5px'
                                                    },
                                                    '&:hover': {
                                                        backgroundColor: '#f1f5f9',
                                                        '& fieldset': {
                                                            borderColor: '#cbd5e1',
                                                        }
                                                    },
                                                    '&.Mui-focused': {
                                                        backgroundColor: '#fff',
                                                        '& fieldset': {
                                                            borderColor: '#2A7BBB',
                                                            borderWidth: '2px'
                                                        }
                                                    }
                                                },
                                                '& .MuiInputBase-input': {
                                                    fontSize: '15px',
                                                    padding: '13px 16px'
                                                }
                                            }}
                                            SelectProps={{
                                                displayEmpty: true,
                                                renderValue: (value) => {
                                                    if (!value) {
                                                        return <span style={{ color: '#94a3b8' }}>Select status</span>;
                                                    }
                                                    return value;
                                                }
                                            }}
                                        >
                                            <MenuItem value="Data Source Found">Data Source Found</MenuItem>
                                            <MenuItem value="In Progress">In Progress</MenuItem>
                                            <MenuItem value="TBD">TBD</MenuItem>
                                            <MenuItem value="Done">Done</MenuItem>
                                            <MenuItem value="Not Available">Not Available</MenuItem>
                                        </TextField>
                                    </Box>
                                </Box>

                                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                                    <Button
                                        variant="contained"
                                        onClick={handleSave}
                                        //   loading={loading}       // <-- your state
                                        disabled={['rootCause', 'description', 'severity', 'status'].some(
                                            (field) => formData[field] === ''
                                        )}
                                        sx={{
                                            backgroundColor: '#2A7BBB',
                                            color: '#fff',
                                            textTransform: 'none',
                                            px: 5,
                                            py: 1.5,
                                            fontSize: '15px',
                                            fontWeight: 600,
                                            borderRadius: 2.5,
                                            letterSpacing: '-0.01em',
                                            boxShadow: '0 4px 12px rgba(42, 123, 187, 0.2)',
                                            transition: 'all 0.2s ease',
                                            '&:hover': {
                                                backgroundColor: '#1D547F',
                                                boxShadow: '0 6px 16px rgba(42, 123, 187, 0.3)',
                                                transform: 'translateY(-1px)'
                                            },
                                            '&:active': {
                                                transform: 'translateY(0)'
                                            },
                                            '&.Mui-disabled': {
                                                backgroundColor: '#cbd5e1',
                                                color: '#94a3b8',
                                                boxShadow: 'none'
                                            }
                                        }}
                                    >
                                        {loading ? <ButtonLoader /> : "Save"}
                                    </Button>

                                </Box>
                            </Box>
                        </Box>
                    </DialogContent>
                </Dialog>

                <ConfirmationDialog
                    open={dialogOpen}
                    onCancel={() => setDialogOpen(false)}
                    onConfirm={handleConfirm}
                    message="Are you sure you want to delete this Plausible Root Cause?"
                    title="Delete Root Cause"
                />

                <Notification
                    message={notification.message}
                    title={notification.title}
                    severity={notification.severity}
                    show={notification.show}
                    onClose={() => setNotification({ ...notification, show: false })}
                />
            </Box>
        </ThemeProvider>
    )
}