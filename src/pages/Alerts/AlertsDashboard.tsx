'use client';
import {
  Assessment,
  CalendarToday,
  CheckCircle,
  Close,
  CloseOutlined,
  DeleteOutline,
  Error as ErrorIcon,
  Info as InfoIcon,
  LocationOnOutlined,
  Refresh,
  Schedule,
  SearchOutlined,
  Visibility,
  Warning as WarningIcon,
  ThumbUpOutlined,
  ThumbDownOutlined,
  Add,
  Remove,
  ExpandMore,
  AddAPhotoOutlined,
  CloseFullscreen,
  Send,
  Newspaper,
  AddAlert,
  Hub,
  Search,
  AccountTree,
  Analytics,
  Launch,
} from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  createTheme,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  Link,
  List,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  TextField,
  ThemeProvider,
  Tooltip,
  Typography
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Tooltip as ChartTooltip,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
} from 'chart.js';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import React, { useEffect, useRef, useState } from 'react';
import { addFedback, addManualRCA, deleteAlerts, deleteRCA, getAlerts, getAlertsByID } from '../../api/alertService';
import Notification from '../../components/Notification';
import CircularLoader from '../../components/circularLoader';
import AppLoader from '../../components/loader';
import { componentTheme } from '../../components/theme';
import { formatDateRange } from '../../utils/formatDateRange';
import DeleteAlertsDialog from '../DeleteDialog';
import Provenance from './Provenance';
import RCAWithSource from './RootCauseNews';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

const PRIMARY_COLOR = '#3A4F5F';

// ----------------- THEME (unchanged) -----------------
const theme = createTheme({
  typography: {
    fontFamily: '"Montserrat", Arial, sans-serif',
    fontWeightBold: 400,
    fontWeightMedium: 400,
    fontWeightRegular: 400,
    fontSize: 16,
    lineHeight: '24px',
    letterSpacing: '0px',
    allVariants: {
      fontFamily: '"Montserrat", Arial, sans-serif',
      fontWeight: 400,
      fontSize: '16px',
      lineHeight: '24px',
      letterSpacing: '0px',
      color: PRIMARY_COLOR,
    },
    h1: { fontWeight: 400, fontSize: '32px', lineHeight: '40px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h2: { fontWeight: 400, fontSize: '28px', lineHeight: '36px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h3: { fontWeight: 400, fontSize: '24px', lineHeight: '32px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h4: { fontWeight: 400, fontSize: '20px', lineHeight: '28px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h5: { fontWeight: 400, fontSize: '18px', lineHeight: '24px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h6: { fontWeight: 400, fontSize: '16px', lineHeight: '24px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    subtitle1: { fontWeight: 400, fontSize: '16px', lineHeight: '24px', letterSpacing: '0px', color: PRIMARY_COLOR },
    subtitle2: { fontWeight: 400, fontSize: '14px', lineHeight: '22px', letterSpacing: '0px', color: PRIMARY_COLOR },
    body1: { fontWeight: 400, fontSize: '16px', lineHeight: '24px', letterSpacing: '0px', color: PRIMARY_COLOR },
    body2: { fontWeight: 400, fontSize: '14px', lineHeight: '20px', letterSpacing: '0px', color: PRIMARY_COLOR },
    caption: { fontWeight: 400, fontSize: '12px', lineHeight: '16px', letterSpacing: '0px', color: PRIMARY_COLOR },
    button: { fontFamily: '"Montserrat", Arial, sans-serif', fontWeight: 400, fontSize: '16px', lineHeight: '24px', letterSpacing: '0px', color: PRIMARY_COLOR },
    overline: { fontFamily: '"Montserrat", Arial, sans-serif', fontWeight: 400, fontSize: '12px', letterSpacing: '0px', color: PRIMARY_COLOR },
  },
  components: {
    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontWeight: 400,
          fontSize: '16px',
          lineHeight: '24px',
          letterSpacing: '0px',
          color: PRIMARY_COLOR,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontWeight: 400,
          fontSize: '16px',
          lineHeight: '24px',
          letterSpacing: '0px',
          textTransform: 'none',
          color: PRIMARY_COLOR,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-input': {
            fontFamily: '"Montserrat", Arial, sans-serif',
            fontWeight: 400,
            fontSize: '16px',
            lineHeight: '24px',
            letterSpacing: '0px',
            color: PRIMARY_COLOR,
          },
          '& .MuiInputLabel-root': {
            fontFamily: '"Montserrat", Arial, sans-serif',
            fontWeight: 400,
            fontSize: '16px',
            color: PRIMARY_COLOR,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(58, 79, 95, 0.08)',
          borderRadius: 16,
          border: '1px solid #F3F4F6',
          background: '#FFF',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: '14px',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 400,
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontSize: '14px',
          lineHeight: '22px',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 400,
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontSize: '16px',
          lineHeight: '24px',
          letterSpacing: '0px',
          textTransform: 'none',
          color: PRIMARY_COLOR,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: '#3B82F6',
        },
      },
    },
  },
});

// ----------- DATA INTERFACES -----------
interface TimelineEvent {
  time: string;
  event: string;
}
interface TrendData {
  labels: string[];
  pressureData: number[];
  temperatureData: number[];
  flowRateData: number[];
}
interface PerformanceMetrics {
  availability: number;
  reliability: number;
  efficiency: number;
  maintenanceScore: number;
}
interface RCA {
  id: string;
  summary: string;
  rootCause: string;
  timeline: TimelineEvent[];
  impactedServices: string[];
  recommendedActions: string[];
  trends: TrendData;
  performanceMetrics: PerformanceMetrics;
  severity: string;
  estimatedDowntime: string;
  businessImpact: string;
}
interface AlertData {
  id: string;
  triggername: string;
  alert_id: string;
  triggerLink: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  timestamp: string;
  status: 'Open' | 'Investigating' | 'Resolved' | 'Acknowledged';
  affectedSystems: string[];
  alert_rca: any;
  triggers: any;
  createdAt: string;
  address?: string;
  analysis_dates?: any;
  alertName?: string;
}

// --------------- MOCK ALERTS WITH TRIGGER LINKS ---------------
const mockAlerts: AlertData[] = [];

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`alert_rca-tabpanel-${index}`}
      aria-labelledby={`alert_rca-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// --------- HELPERS (severity, status, bg) ----------
const getSeverityIcon = (severity: string) => {
  switch (severity) {
    case 'Critical':
      return <ErrorIcon fontSize="small" sx={{ color: '#DC2626' }} />;
    case 'High':
      return <WarningIcon fontSize="small" sx={{ color: '#F59E0B' }} />;
    case 'Medium':
      return <InfoIcon fontSize="small" sx={{ color: '#10B981' }} />;
    case 'Low':
      return <InfoIcon fontSize="small" sx={{ color: '#3B82F6' }} />;
    case 'Info':
      return <InfoIcon fontSize="small" sx={{ color: '#3B82F6' }} />;
    default:
      return <InfoIcon fontSize="small" sx={{ color: '#3B82F6' }} />;
  }
};

const getSeverityColor = (severity: string): string => {
  switch (severity) {
    case 'Critical':
      return '#DC2626';
    case 'High':
      return '#F59E0B';
    case 'Medium':
      return '#10B981';
    case 'Low':
      return '#3B82F6';
    case 'Info':
      return '#3B82F6';
    default:
      return '#3B82F6';
  }
};

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'Open':
      return '#3B82F6';
    case 'Investigating':
      return '#F59E0B';
    case 'Resolved':
      return '#10B981';
    case 'Acknowledged':
      return '#F59E0B';
    default:
      return '#6B7280';
  }
};

const getCardBackground = (severity: string): string => {
  switch (severity) {
    case 'Critical':
      return '#FFF1F2';
    case 'High':
      return '#FEF3C7';
    case 'Medium':
      return '#ECFDF5';
    case 'Low':
    case 'Info':
    default:
      return '#EEF2FF';
  }
};

const formatTimestamp = (timestamp: string): string =>
  new Date(timestamp).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

const newsData = [
  {
    "id": "1",
    "title": "San Antonio police: major crash and road rage shooting shuts down I-35 for two hours",
    "summary": "A road rage shooting incident on northbound I-35 resulted in a two-hour closure of the main lanes on January 6, 2025. The incident involved a crash between a Ford SUV and a semitruck, followed by a shooting. The closure lasted until approximately 6 p.m., causing significant traffic disruptions. While the exact location on I-35 is not specified, this major highway connects to areas near SW Military Dr, and such closures can divert traffic and impact customer access to businesses in the vicinity.",
    "date": "2025-01-06",
    "location": "Northbound I-35, San Antonio",
    "impact_type": "road_block",
    "citations": [
      {
        "source_name": "San Antonio Express-News",
        "article_url": "https://www.expressnews.com"
      }
    ],
    "relevant": "yes"
  },
  {
    "id": "2",
    "title": "Winter weather causes hazardous road conditions and closures across San Antonio area",
    "summary": "On January 21, 2025, a winter storm brought snow and sleet to San Antonio, creating hazardous driving conditions. The Texas Department of Transportation advised drivers to use extra caution, particularly on ramps and direct connectors. While specific road closures were not detailed, the wintry mix affected major highways throughout the city, including areas near SW Military Dr. Such weather events can significantly reduce customer traffic to car wash operations due to dangerous driving conditions and road accessibility issues.",
    "date": "2025-01-21",
    "location": "San Antonio area highways and roads, including areas near SW Military Dr",
    "impact_type": "road_block",
    "citations": [
      {
        "source_name": "KSAT",
        "article_url": "https://www.ksat.com"
      }
    ],
    "relevant": "yes"
  }
]

// ----------------- MAIN COMPONENT -----------------
const AlertsDashboard: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertData[]>(mockAlerts);
  const [filteredAlerts, setFilteredAlerts] = useState<AlertData[]>(mockAlerts);
  const [selectedAlert, setSelectedAlert] = useState<AlertData | null>(null);
  const [openRCADialog, setOpenRCADialog] = useState<boolean>(false);
  const [openNews, setOpenNews] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [feedbackUrl, setFeedbackUrl] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [filterSeverity, setFilterSeverity] = useState<string>('All');
  const [tabValue, setTabValue] = useState(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedSite, setSelectedSite] = useState('all');
  const [sitesOptions, setSitesOptions] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [triggerOptions, setTriggerOptions] = useState<string[]>([]);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [notification, setNotification] = useState({ show: false, severity: "info", title: "", message: "" });
  const dialogContentRef = useRef<HTMLDivElement | null>(null);
  const [rootCauseFeedback, setRootCauseFeedback] = useState<'up' | 'down' | null>(null);
  const [selectedNewsIds, setSelectedNewsIds] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const handleSubmitFeedback = async () => {
    if (feedbackText.trim()) {
      setFeedbackSubmitted(true);
      try {
        const newRCA = await addManualRCA(selectedAlert.id, 'Not Provided', feedbackText, feedbackUrl)
        setSelectedAlert({
          ...selectedAlert,
          alert_rca: [...(selectedAlert.alert_rca || []), newRCA]
        });
        setNotification({ show: true, severity: "success", title: "Success", message: "Successfully Added this RCA!" })
        setShowFeedbackForm(false);
        setFeedbackText("");
        setFeedbackUrl("");
        await fetchAlerts()
      } catch (err) {
        setNotification({ show: true, severity: "error", title: "Error", message: 'err' })
      }

    }
  };

  const toggleNewsSelection = async (newsId) => {
    setSelectedNewsIds((prev) =>
      prev.includes(newsId)
        ? prev.filter((id) => id !== newsId)
        : [...prev, newsId]
    );

    try {
      const newRCA = await addManualRCA(selectedAlert.id, selectedAlert.relevant_news[newsId].summary, selectedAlert.relevant_news[newsId]?.title, selectedAlert.relevant_news[newsId]?.url || '', {}, newsId)
      setSelectedAlert({
        ...selectedAlert,
        alert_rca: [...(selectedAlert.alert_rca || []), newRCA]
      });
      await fetchAlerts()
      setNotification({ show: true, severity: "success", title: "Success", message: "Successfully Added this RCA!" })
    } catch (err) {

      setNotification({ show: true, severity: "error", title: "Error", message: err.response.data.error })
    };
  }

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const fetchMoreAlerts = async () => {
    if (!hasMore || isFetchingMore || !nextCursor) return;

    try {
      setIsFetchingMore(true);

      const { alerts: newAlerts, nextCursor: newCursor, hasMore: more } =
        await getAlerts("alerts", nextCursor);

      setAlerts(prev => [...prev, ...newAlerts]);
      setFilteredAlerts(prev => [...prev, ...newAlerts]);
      setNextCursor(newCursor);
      setHasMore(more);
    } catch (error) {
      console.error(error);
    } finally {
      setIsFetchingMore(false);
    }
  };


  const fetchAlerts = async (onSuccess?: () => void) => {
    try {
      setIsInitialLoading(true);
      const { alerts, nextCursor, hasMore } = await getAlerts("alerts");
      setAlerts(alerts);
      setFilteredAlerts(alerts);
      setNextCursor(nextCursor);
      setHasMore(hasMore);
      setFeedbackSubmitted(false);
      onSuccess?.();
    } catch (error) {
      const errMsg =
        (error && ((error.response && error.response.data && error.response.data.error) || error.message)) ||
        "Failed to fetch Plausible RCA data. Please try again.";
      showNotification("error", "Failed to Load Alerts", errMsg);
    } finally {
      setIsInitialLoading(false);
    }
  };

  const showNotification = (severity, title, message) => {
    setNotification({
      show: true,
      severity,
      title,
      message,
    });
  };

  useEffect(() => {
    if (!loadMoreRef.current || !hasMore) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          fetchMoreAlerts();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [hasMore, nextCursor]);

  useEffect(() => {
    fetchAlerts();
    const ws = new WebSocket(
      'wss://qad-services-geb5e3fehhhncwhv.eastus2-01.azurewebsites.net:4000'
    );

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log('Received update:', data);

      if (data.operation === 'INSERT') {
        setFilteredAlerts((prev) => [...prev, data.row]);
      } else if (data.operation === 'UPDATE') {
        setFilteredAlerts((prev) =>
          prev.map((a) => (a.id === data.row.id ? { ...a, ...data.row } : a))
        );
      } else if (data.operation === 'DELETE') {
        setFilteredAlerts((prev) => prev.filter((a) => a.id !== data.row.id));
      }
    };


    return () => ws.close();
  }, []);

  useEffect(() => {
    const addresses = [...new Set(alerts.map((alert) => alert.address).filter(Boolean))] as string[];
    const uniqueTriggers = [
      ...new Set(alerts.map((a) => a.triggers?.triggername).filter(Boolean)),
    ] as string[];
    setTriggerOptions(uniqueTriggers);
    setSitesOptions(addresses);
  }, [filteredAlerts, alerts]);

  const handleViewRCA = async (alert: AlertData): void => {
    const res = await getAlertsByID(alert.id)
    res.address = alert.address;
    setSelectedAlert(res);
    setTabValue(0);
    setOpenRCADialog(true);
  };


  const resetRCADialogState = () => {
    setTabValue(0);
    setExpanded(false);
    setSelectedNewsIds([]);
    setShowFeedbackForm(false);
    setFeedbackUrl("");
    setFeedbackText("");
    setFeedbackSubmitted(false);
    setRootCauseFeedback(null);
  };

  const handleCloseDialog = (): void => {
    setOpenRCADialog(false);
    setSelectedAlert(null);
    resetRCADialogState()

  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    setSearchTerm(value);
    filterAlerts(selectedSite, selectedDate, startDate, endDate, value);
  };

  const handleReset = () => {
    setNextCursor(null);
    setHasMore(true);
    fetchAlerts(() => {
      filterAlerts(selectedSite, selectedDate, startDate, endDate, searchTerm);
    });
  };

  const filterAlerts = (
    site: string,
    dateFilter: string,
    customStart: string,
    customEnd: string,
    searchTerm: string
  ) => {
    let filtered = [...alerts];

    if (searchTerm && searchTerm !== '') {
      const s = searchTerm.toString().toLowerCase();
      filtered = filtered.filter((a) => {
        const t = a.alertName?.toString().toLowerCase() || "";
        const anomalyId = a.anomaly_id?.toString().toLowerCase() || "";
        return t.includes(s) || anomalyId.includes(s);
      });
    }

    if (site && site !== 'all') {
      filtered = filtered.filter((alert) => alert.address === site);
    }

    if (dateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      filtered = filtered.filter((alert) => {
        if (!alert.createdAt) return false;
        const alertDate = new Date(alert.createdAt);
        if (isNaN(alertDate.getTime())) return false;

        const ranges: Record<string, () => boolean> = {
          today: () => alertDate >= today,
          yesterday: () => {
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            return alertDate >= yesterday && alertDate < today;
          },
          last7days: () =>
            alertDate >=
            new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
          last30days: () =>
            alertDate >=
            new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000),
          thisMonth: () =>
            alertDate >= new Date(now.getFullYear(), now.getMonth(), 1),
          lastMonth: () => {
            const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const end = new Date(now.getFullYear(), now.getMonth(), 0);
            return alertDate >= start && alertDate <= end;
          },
          custom: () => {
            if (!customStart || !customEnd) return true;
            const end = new Date(customEnd);
            end.setHours(23, 59, 59, 999);
            return (
              alertDate >= new Date(customStart) &&
              alertDate <= end
            );
          },
        };

        return ranges[dateFilter]?.() ?? true;
      });
    }

    setFilteredAlerts(filtered);
  };

  const handleSiteChange = (e: any) => {
    const site = e.target.value;
    setSelectedSite(site);
    filterAlerts(site, selectedDate, startDate, endDate, searchTerm);
  };

  const handleDateChange = (e: any) => {
    const dateFilter = e.target.value;
    setSelectedDate(dateFilter);
    if (dateFilter !== 'custom') {
      filterAlerts(selectedSite, dateFilter, startDate, endDate, searchTerm);
    }
  };

  const handleStartDateChange = (e: any) => {
    const newStart = e.target.value;
    setStartDate(newStart);
    if (newStart && endDate) filterAlerts(selectedSite, 'custom', newStart, endDate, searchTerm);
  };

  const handleEndDateChange = (e: any) => {
    const newEnd = e.target.value;
    setEndDate(newEnd);
    if (startDate && newEnd) filterAlerts(selectedSite, 'custom', startDate, newEnd, searchTerm);
  };

  const handleClear = () => {
    setSelectedSite('all');
    setSelectedDate('all');
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
    setFilteredAlerts(alerts);
  };

  const handleDeleteDialog = async (payload: any) => {
    await deleteAlerts({ ...payload, with_rca: true, without_rca: false });
    await fetchAlerts();
    setDeleteDialog(false);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const sortedAlerts = [...filteredAlerts].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleFeedback = async (rca, value) => {

    console.log(rca)
    if (value === "down") {
      const confirmed = window.confirm(
        "This will permanently delete the RCA. Do you want to continue?"
      );
      if (confirmed) {
        try {
          await deleteRCA(
            selectedAlert.id,
            rca.id,
            null,
            null,
            rca,
          );
          setSelectedAlert({
            ...selectedAlert,
            alert_rca: selectedAlert.alert_rca.filter((item) => item.id !== rca.id)
          });
          setSelectedNewsIds(selectedNewsIds.filter((id) => id !== rca.is_news_attached))
          setRootCauseFeedback(value)
          setNotification({ show: true, severity: "success", title: "Success", message: "RCA Deleted Successfully!" })
          await fetchAlerts()
        } catch (err) {
          setNotification({ show: true, severity: "info", title: "Error", message: err.response.data.error })
        }
      }
    } else {
      const { data } = await addFedback(rca.id, true);
      setNotification({ show: true, severity: "success", title: "Success", message: "Thank you for your feedback!" })
      setRootCauseFeedback(value)
    }
  }

  const handleOpen = (e) => {
    e.preventDefault();
    setOpenNews(true);
  };

  const handleClose = () => setOpenNews(false);

  const attachedNewsIds = Array.isArray(selectedAlert?.is_news_attached)
    ? selectedAlert.is_news_attached.filter(Number.isInteger) // keep only numbers
    : [];

  console.log(selectedNewsIds, attachedNewsIds)
  return (
    <ThemeProvider theme={componentTheme}>
      <Box
      >
        {/* Header like reference */}
        <Box
          sx={{ mb: 4 }}>
          <Typography
            variant="h1"
          >
            Alerts
          </Typography>
        </Box>

        {/* Search + Filters bar  */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            mb: 4,
            borderRadius: 4,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', lg: 'row' },
              gap: 2,
              alignItems: { xs: 'stretch', lg: 'center' },
            }}
          >
            {/* Search */}
            <TextField
              placeholder="Search by alert name or heading..."
              fullWidth
              value={searchTerm}
              onChange={handleSearch}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlined sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                // flex: 1,
                width: 500,
                backgroundColor: '#F9FAFB',
                borderRadius: 3,
                '& .MuiOutlinedInput-root': {
                  height: 44,
                  borderRadius: 3,
                },
              }}
            />

            {/* Site Filter */}
            <Select
              value={selectedSite}
              onChange={handleSiteChange}
              displayEmpty
              sx={{
                minWidth: 300,
                height: 44,
                backgroundColor: '#F9FAFB',
                borderRadius: 3,
              }}
            >
              <MenuItem value="all">All Locations</MenuItem>
              {sitesOptions.map((site) => (
                <MenuItem key={site} value={site}>
                  {site}
                </MenuItem>
              ))}
            </Select>

            {/* Date Filter */}
            <FormControl size="small" sx={{ minWidth: 300 }}>
              <Select
                value={selectedDate}
                onChange={handleDateChange}
                displayEmpty
                sx={{
                  height: 44,
                  backgroundColor: '#F9FAFB',
                  borderRadius: 3,
                }}
              >
                <MenuItem value="all">All Dates</MenuItem>
                <MenuItem value="today">Today</MenuItem>
                <MenuItem value="yesterday">Yesterday</MenuItem>
                <MenuItem value="last7days">Last 7 Days</MenuItem>
                <MenuItem value="last30days">Last 30 Days</MenuItem>
                <MenuItem value="thisMonth">This Month</MenuItem>
                <MenuItem value="lastMonth">Last Month</MenuItem>
                <MenuItem value="custom">Custom Range</MenuItem>
              </Select>
            </FormControl>

            {selectedDate === 'custom' && (
              <>
                <TextField
                  label="Start Date"
                  type="date"
                  size="small"
                  value={startDate}
                  onChange={handleStartDateChange}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    minWidth: 180,
                    backgroundColor: '#F9FAFB',
                    '& .MuiInputLabel-root': {
                      fontWeight: 400,
                      fontSize: '14px',
                    },
                    '& .MuiOutlinedInput-root': {
                      height: 44,
                      borderRadius: 3,
                    },
                  }}
                />
                <TextField
                  label="End Date"
                  type="date"
                  size="small"
                  value={endDate}
                  onChange={handleEndDateChange}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    minWidth: 180,
                    backgroundColor: '#F9FAFB',
                    '& .MuiInputLabel-root': {
                      fontWeight: 400,
                      fontSize: '14px',
                    },
                    '& .MuiOutlinedInput-root': {
                      height: 44,
                      borderRadius: 3,
                    },
                  }}
                />
              </>
            )}
          </Box>
          <Box sx={{
            mt: 3,
            display: "flex",
            alignItems: "center",
            gap: 2   // <-- spacing between items
          }}>
            {/* Refresh */}
            <Button
              variant="outlined"
              onClick={handleReset}
              startIcon={<Refresh sx={{ fontSize: '18px !important' }} />}
              sx={{
                height: 40,
                px: 2,
                borderRadius: 2.5,
                textTransform: 'none',
                fontSize: '14px',
                fontWeight: 500,
                color: '#475569',
                borderColor: '#CBD5E1',
                backgroundColor: '#F8FAFC',
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: '#E2E8F0',
                  borderColor: '#94A3B8',
                },
              }}
            >
              Refresh
            </Button>

            <Button
              variant="outlined"
              onClick={handleClear}
              startIcon={<CloseOutlined sx={{ fontSize: '18px !important' }} />}
              sx={{
                height: 40,
                px: 2,
                borderRadius: 2.5,
                textTransform: 'none',
                fontSize: '14px',
                fontWeight: 500,
                color: '#475569',
                borderColor: '#CBD5E1',
                backgroundColor: '#F8FAFC',
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: '#E2E8F0',
                  borderColor: '#94A3B8',
                },
              }}
            >
              Clear Filters
            </Button>
            {/* Delete */}

            <Button
              variant="outlined"
              onClick={() => setDeleteDialog(true)}
              startIcon={<DeleteOutline sx={{ fontSize: '18px !important' }} />}
              sx={{
                height: 40,
                px: 2,
                borderRadius: 2.5,
                textTransform: 'none',
                fontSize: '14px',
                fontWeight: 500,
                color: 'white',
                borderColor: '#F5867E',
                backgroundColor: '#F04438',
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: '#CA392F',
                  borderColor: '#CA392F',
                },
              }}
            >
              Delete
            </Button>



          </Box>
        </Paper>

        {/* Alerts list as grid of cards */}
        {isInitialLoading ? (
          <CircularLoader />
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: 'repeat(2, 1fr)',
              },

              gap: 3,
            }}
          >
            {sortedAlerts.map(
              (alert) => (
                <Box key={alert.id}>
                  <Card
                    sx={{
                      backgroundColor: 'white',
                      height: "100%",
                      borderRadius: 4,
                      p: 0,
                      boxShadow: '0 6px 18px rgba(15,23,42,0.06)',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <CardContent
                      className="card-content-hover"
                      sx={{
                        p: 3,
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        height: '100%',
                        '&:hover': {
                          transform: 'translateY(-3px)',
                        },
                        '&:hover .card-title': {
                          color: 'primary.main',
                        },
                        '&:hover .view-details-btn': {
                          backgroundColor: 'primary.main',
                          color: '#FFFFFF',
                          borderColor: 'primary.main',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 0,
                          minHeight: '45px', // Fixed height for header section

                        }}
                      >
                        <Chip
                          label={alert.anomaly_id}
                          sx={{
                            marginRight: 1,
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            color: 'white',
                            bgcolor: '#4C90C6',
                          }}
                        />
                        <Chip
                          label={alert.triggers.frequency}
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            color: 'white',
                            bgcolor: '#4C90C6',
                          }}
                        />
                      </Box>
                      {/* Header - Fixed height */}
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          mb: 2,
                          gap: 2,
                          minHeight: '80px', // Fixed height for header section
                        }}
                      >

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="subtitle1"
                            className="card-title"
                            sx={{
                              fontWeight: 700,
                              color: '#111827',
                              mb: 0.5,
                              transition: 'color 0.3s ease',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 2, // Limit to 2 lines
                              WebkitBoxOrient: 'vertical',
                            }}
                          >
                            {alert.alertName}
                          </Typography>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              color: '#6B7280',
                              pt: 1.5,
                            }}
                          >
                            <Schedule sx={{ fontSize: 18 }} />
                            <Typography variant="body2">
                              Incident: {formatTimestamp(alert.createdAt)}
                            </Typography>
                          </Box>
                        </Box>

                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-end',
                            gap: 0.5,
                            flexShrink: 0,
                          }}
                        >
                          <Chip
                            label={alert.severity}
                            size="small"
                            sx={{
                              backgroundColor:
                                getSeverityColor(alert.severity) + '1A',
                              color: getSeverityColor(alert.severity),
                              fontWeight: 600,
                              fontSize: '12px',
                            }}
                          />
                        </Box>
                      </Box>

                      {/* Root cause box - Fixed height */}
                      <Tooltip
                        title={alert.alert_rca[0]?.root_cause || ''}
                        arrow
                        placement="top-end"
                        slotProps={{
                          tooltip: {
                            sx: {
                              bgcolor: '#0F2C43',
                              color: '#FFFFFF',
                              fontSize: '14px',
                              fontWeight: 400,
                              padding: '12px 16px',
                              borderRadius: '8px',
                              maxWidth: '309px',
                              boxShadow: `
          0px 4px 6px rgba(15, 44, 67, 0.03),
          0px 12px 16px rgba(15, 44, 67, 0.08)
        `,
                              border: 'none',
                              lineHeight: 1.6,
                            }
                          },
                          arrow: {
                            sx: {
                              color: '#0F2C43',
                            }
                          }
                        }}
                      >
                        <Box
                          sx={{
                            mt: 0,
                            mb: 3,
                            p: 3,
                            borderRadius: 2,
                            background: 'linear-gradient(135deg, #ECF3F9 0%, #EDEEF0 100%)',
                            border: '1px solid #C3DAEC',
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'relative',
                            overflow: 'hidden',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer',
                            '&:hover': {
                              borderColor: '#90BADC',
                              transform: 'translateY(-2px)',
                              boxShadow: '0 8px 24px rgba(42, 123, 187, 0.15)',
                            },
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              height: '3px',
                              background: 'linear-gradient(90deg, #4C90C6 0%, #6FCDE2 100%)',
                              opacity: 1,
                            }
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #2A7BBB 0%, #4C90C6 100%)',
                                boxShadow: '0 0 12px rgba(42, 123, 187, 0.4)',
                              }}
                            />
                            <Typography
                              variant="caption"
                              sx={{
                                textTransform: 'uppercase',
                                letterSpacing: 1.2,
                                color: '#2A7BBB',
                                fontWeight: 700,
                                fontSize: '0.7rem',
                              }}
                            >
                              Root Cause
                            </Typography>
                          </Box>

                          <Typography
                            variant="body2"
                            sx={{
                              color: '#1f2937',
                              lineHeight: 1.6,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 1,
                              WebkitBoxOrient: 'vertical',
                              fontSize: '0.875rem',
                            }}
                          >
                            {alert.alert_rca[0]?.root_cause}
                          </Typography>
                        </Box>
                      </Tooltip>

                      {/* Location + date range - Fixed height */}
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'column', sm: 'row' },
                          justifyContent: 'space-between',
                          gap: 1.5,
                          mb: 2.5,
                          minHeight: '40px', // Fixed height for location/date section
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            color: '#6B7280',
                            width: "55%"
                          }}
                        >
                          <LocationOnOutlined sx={{ fontSize: 18 }} />
                          <Typography
                            variant="body2"
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'wrap',
                            }}
                          >
                            {alert.address || '—'}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            color: '#6B7280',
                          }}
                        >
                          <CalendarToday sx={{ fontSize: 18 }} />
                          <Typography variant="body2">
                            {alert.analysis_dates
                              ? formatDateRange(alert.analysis_dates)
                              : '—'}
                          </Typography>
                        </Box>
                      </Box>

                      {/* View button - Pushed to bottom */}
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          mt: 'auto', // Pushes button to bottom
                        }}
                      >
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<Visibility />}
                          onClick={() => handleViewRCA(alert)}
                          className="view-details-btn"
                          sx={{
                            borderRadius: 999,
                            textTransform: 'none',
                            fontWeight: 600,
                            fontSize: '14px',
                            borderColor: '#D1D5DB',
                            color: '#111827',
                            backgroundColor: '#FFFFFF',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              borderColor: '#9CA3AF',
                              backgroundColor: '#F9FAFB',
                            },
                          }}
                        >
                          View Details
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              )
            )}
          </Box>
        )}

        <Box sx={{ mt: 4 }}>
          <div ref={loadMoreRef} />
          {isFetchingMore && <CircularLoader />}
        </Box>

        {/* ----------------- DIALOGS (unchanged logic) ----------------- */}
        {selectedAlert?.alert_rca?.[0]?.summary && (
          <Dialog
            open={openRCADialog}
            onClose={handleCloseDialog}

            ref={dialogContentRef}
            disableScrollLock
            maxWidth="xl"
            slotProps={{
              paper: {
                sx: { borderRadius: 4, maxHeight: '94vh', padding: '20px', width: '95%', zIndex: 9999 },
              }
            }}
          >
            <DialogTitle sx={{ pb: 2, borderBottom: '1px solid #E5E7EB' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Assessment sx={{ color: '#3B82F6', fontSize: 30 }} />
                  <Box>
                    <Typography variant="h6" >
                      <Chip
                        label={selectedAlert.anomaly_id}
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.875rem',
                          color: 'white',
                          bgcolor: '#4C90C6',
                          my: '10px',
                        }}
                      /> <br />
                      Root Cause Analysis
                    </Typography>
                    <Typography variant="body2" sx={{ mt: "5px" }} >
                      {selectedAlert?.alertName}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: "3px" }}>
                      Address: {selectedAlert?.address}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="h6">
                    <span>{formatDateRange(selectedAlert?.analysis_dates)}</span>
                  </Typography>
                  <Chip
                    label={selectedAlert?.severity}
                    size="small"
                    sx={{
                      backgroundColor: getSeverityColor(selectedAlert?.severity || ''),
                      color: '#fff',
                      fontWeight: 400,
                      fontSize: '14px',
                    }}
                  />
                  <IconButton onClick={handleCloseDialog} size="small">
                    <Close />
                  </IconButton>
                </Box>
              </Box>
            </DialogTitle>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={tabValue}
                onChange={handleTabChange}
                aria-label="RCA tabs"
                sx={{ fontWeight: 400, fontFamily: 'Montserrat, Arial, sans-serif' }}
              >
                <Tab icon={<InfoIcon />} label="Overview" iconPosition="start" sx={{ minHeight: 48 }} />
                <Tab icon={<InfoIcon />} label="Provenance" iconPosition="start" sx={{ minHeight: 48 }} />
              </Tabs>
            </Box>
            <DialogContent sx={{ p: 0, overflowY: 'auto' }}>
              {selectedAlert && (
                <>
                  <TabPanel value={tabValue} index={0}>
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 3,
                        px: 3,
                        py: 2,
                        alignItems: 'flex-start',
                        flexDirection: { xs: 'column', md: 'row' },
                      }}
                    >
                      {/* LEFT — ROOT CAUSE */}
                      <Box
                        sx={{
                          flex: { md: '0 0 60%' },
                          width: { xs: '100%', md: '60%' },
                        }}
                      >
                        {/* ROOT CAUSE – SINGLE HEADING */}
                        <Box sx={{ mb: 3 }}>
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 700,
                              color: '#CA392F',
                              mb: 2,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            Root Cause
                          </Typography>

                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 1.5,
                            }}
                          >
                            {selectedAlert?.alert_rca?.map((rca, index) => (
                              <Box
                                key={rca.id}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: 2,
                                  p: 2,
                                  borderRadius: 2,
                                  border: '1px solid #FECACA',
                                  backgroundColor: '#FFF5F5',
                                  transition: 'all 0.2s ease',
                                  '&:hover': {
                                    backgroundColor: '#FFE4E6',
                                    transform: 'translateX(4px)',
                                  },
                                }}
                              >
                                {/* INDEX */}
                                <Typography
                                  sx={{
                                    fontWeight: 700,
                                    color: '#CA392F',
                                    minWidth: 24,
                                  }}
                                >
                                  {index + 1}.
                                </Typography>

                                {/* ROOT CAUSE TEXT */}
                                <Typography
                                  variant="body1"
                                  sx={{
                                    flex: 1,
                                    lineHeight: 1.6,
                                    color: '#0B1721',
                                  }}
                                >
                                  {rca.root_cause}{"  "}

                                  <Link
                                    component="button"
                                    onClick={() => setOpenNews(rca.id)}
                                    underline="hover"
                                    sx={{
                                      fontSize: "0.85rem",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 0.5
                                    }}
                                  >
                                    View sources <Launch fontSize="inherit" />
                                  </Link>
                                </Typography>


                                {/* Reference URL */}
                                {rca.reference_url && (
                                  <Box
                                    sx={{
                                      mt: 0.5,
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 0.5,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <Link sx={{ fontSize: 17, color: '#2563EB' }} />
                                    <Typography
                                      component="a"
                                      href={rca.reference_url}
                                      target="_blank"                // ✅ opens new tab
                                      rel="noopener noreferrer"      // ✅ security best practice
                                      sx={{
                                        fontSize: '0.75rem',
                                        color: '#2563EB',
                                        textDecoration: 'none',
                                        wordBreak: 'break-all',
                                        '&:hover': {
                                          textDecoration: 'underline',
                                        },
                                      }}
                                    >
                                      Open reference link
                                    </Typography>
                                  </Box>
                                )}

                                {<RCAWithSource key={rca.id} open={openNews === rca.id} handleClose={handleClose} rca={rca} alert={selectedAlert} />}
                                {/* FEEDBACK */}
                                <Box sx={{ display: 'flex', gap: 0.5 }}>
                                  <IconButton
                                    size="small"
                                    onClick={() => handleFeedback(rca, 'up')}
                                    sx={{
                                      color: rca?.is_accurate ? '#16A34A' : '#9CA3AF',
                                      '&:hover': {
                                        backgroundColor: 'rgba(22,163,74,0.15)',
                                        color: '#16A34A',

                                      },
                                    }}
                                  >
                                    <ThumbUpOutlined fontSize="small" />
                                  </IconButton>

                                  <IconButton
                                    size="small"
                                    onClick={() => handleFeedback(rca, 'down')}
                                    sx={{
                                      color: '#9CA3AF',
                                      '&:hover': {
                                        backgroundColor: 'rgba(239,68,68,0.15)',
                                        color: '#CA392F',
                                      },
                                    }}
                                  >
                                    <ThumbDownOutlined fontSize="small" />
                                  </IconButton>
                                </Box>
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      </Box>

                      {/* RIGHT — RELATED NEWS */}
                      <Box
                        sx={{
                          flex: { md: '0 0 40%' },
                          width: { xs: '100%', md: '40%' },
                        }}
                      >
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            height: '100%',
                            borderRadius: 3,
                            background: '#FFFFFF',
                            border: '1px solid #E0EDEF',
                          }}
                        >
                          {/* Header */}
                          <Box sx={{ mb: 2 }}>
                            <Tabs
                              value={activeTab}
                              onChange={(_, v) => setActiveTab(v)}
                              variant="fullWidth"
                              sx={{
                                background: '#C3DAEC',
                                borderRadius: 3,
                                p: 0.6,
                                minHeight: 44,
                                '& .MuiTabs-indicator': { display: 'none' },
                              }}
                            >
                              {/* News Tab */}
                              <Tab
                                label={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography fontWeight={600}>News & Events</Typography>
                                    <Box
                                      sx={{
                                        background: activeTab === 0 ? '#2A78BB' : 'white',
                                        color: activeTab === 0 ? '#fff' : '#475569',
                                        fontSize: 12,
                                        px: 1.2,
                                        borderRadius: 10,
                                        transition: 'all 0.25s ease',
                                      }}
                                    >
                                      {selectedAlert?.relevant_news?.length || 0}
                                    </Box>
                                  </Box>
                                }
                                sx={{
                                  textTransform: 'none',
                                  borderRadius: 2.5,
                                  minHeight: 40,
                                  color: '#475569',
                                  transition: 'all 0.25s ease',
                                  '&:hover': {
                                    background: '#E0EBF6',
                                  },
                                  '&.Mui-selected': {
                                    background: '#FFFFFF',
                                    color: '#1E3A8A',
                                    boxShadow: '0 6px 16px rgba(42,120,187,0.2)',
                                  },
                                }}
                              />

                              {/* RCA Tab */}
                              <Tab
                                label={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <AddAlert fontSize="small" sx={{ color: "#2A7BBB" }} />
                                    <Typography fontWeight={600}>Suggest Root Cause</Typography>
                                  </Box>
                                }
                                sx={{
                                  textTransform: 'none',
                                  borderRadius: 2.5,
                                  minHeight: 40,
                                  color: '#475569',
                                  transition: 'all 0.25s ease',
                                  '&:hover': {
                                    background: '#E0EBF6',
                                  },
                                  '&.Mui-selected': {
                                    background: '#FFFFFF',
                                    color: '#1E3A8A',
                                    boxShadow: '0 6px 16px rgba(42,120,187,0.2)',
                                  },
                                }}
                              />
                            </Tabs>
                          </Box>

                          {/* News list with inline summaries */}
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 2,
                              overflowY: 'auto',
                              maxHeight: 'calc(100vh - 100px)',
                              p: 3,
                            }}
                          >

                            {activeTab === 0 && selectedAlert?.relevant_news && selectedAlert?.relevant_news?.length != 0 ? selectedAlert.relevant_news?.map((news, index) => (
                              <Accordion
                                key={index}
                                expanded={expanded === index}
                                onChange={handleAccordionChange(index)}
                                elevation={0}
                                sx={{
                                  borderRadius: '12px !important',
                                  background: selectedNewsIds.includes(index) ? '#E0F2FE' : '#FFFFFF',
                                  border: '2px solid',
                                  borderColor: selectedNewsIds.includes(index) ? '#4C9ACB' : '#E0EDEF',
                                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                  position: 'relative',
                                  overflow: 'hidden',
                                  '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: '0 8px 24px rgba(76, 154, 203, 0.15)',
                                    borderColor: '#4C9ACB',
                                    background: selectedNewsIds.includes(index) ? '#E0F2FE' : '#EDEEF0',
                                  },
                                  '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '4px',
                                    height: '100%',
                                    background: '#4C9ACB',
                                    opacity: selectedNewsIds.includes(index) ? 1 : 0,
                                    transition: 'opacity 0.3s',
                                  },
                                  '&:before': {
                                    display: 'none',
                                  },
                                  '&.Mui-expanded': {
                                    margin: 0,
                                    marginBottom: '16px',
                                  },
                                }}
                              >
                                <AccordionSummary
                                  expandIcon={<ExpandMore sx={{ color: '#4C9ACB' }} />}
                                  sx={{
                                    padding: '16px 20px',
                                    '& .MuiAccordionSummary-content': {
                                      margin: 0,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: 2,
                                    },
                                    '&.Mui-expanded': {
                                      minHeight: 'auto',
                                    },
                                  }}
                                >
                                  <Box sx={{ flex: 1 }}>
                                    <Typography
                                      variant="subtitle2"
                                      sx={{
                                        fontWeight: 600,
                                        color: '#0F2C43',
                                        mb: 1,
                                      }}
                                    >
                                      {news.title}
                                    </Typography>

                                    <Typography variant="caption" sx={{ color: '#607070' }}>
                                      {news.date} • {news.location}
                                    </Typography>
                                  </Box>

                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    {!selectedNewsIds.includes(index) &&
                                      !attachedNewsIds.includes(index) ? (
                                      <Tooltip title="Add this as Root Cause" arrow placement="top">
                                        <Box
                                          role="button"
                                          tabIndex={0}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            toggleNewsSelection(index);
                                          }}
                                          sx={{
                                            width: 36,
                                            height: 36,
                                            borderRadius: '50%',
                                            background: '#E0F2FE',
                                            color: '#2A78BB',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            border: '2px solid #4C9ACB',
                                            '&:hover': {
                                              background: '#4C9ACB',
                                              color: '#fff',
                                            },
                                          }}
                                        >
                                          <Add fontSize="small" />
                                        </Box>
                                      </Tooltip>
                                    ) : (
                                      <Chip
                                        label="Added"
                                        size="small"
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: '#E5F3FF',
                                          color: '#2A78BB',
                                        }}
                                      />
                                    )}
                                  </Box>
                                </AccordionSummary>

                                <AccordionDetails
                                  sx={{
                                    padding: '0 20px 20px 20px',
                                    borderTop: '1px solid #E0EDEF',
                                    maxHeight: 220,        // 👈 control visible height
                                    overflowY: 'auto',     // 👈 scrollbar
                                    scrollbarWidth: 'thin', // Firefox
                                    '&::-webkit-scrollbar': {
                                      width: 6,
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                      backgroundColor: '#4C9ACB',
                                      borderRadius: 8,
                                    },
                                    '&::-webkit-scrollbar-track': {
                                      backgroundColor: '#E0F2FE',
                                    },
                                  }}
                                >
                                  <Paper
                                    elevation={0}
                                    sx={{
                                      p: 2,
                                      borderRadius: 2,
                                      background: '#FFFFFF',
                                      border: '1px solid #4C9ACB',
                                      borderLeft: '4px solid #4C9ACB',
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                                      <Box
                                        sx={{
                                          width: 24,
                                          height: 24,
                                          borderRadius: '50%',
                                          background: '#E0F2FE',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          flexShrink: 0,
                                        }}
                                      >
                                        <Typography
                                          sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#4C9ACB' }}
                                        >
                                          ✓
                                        </Typography>
                                      </Box>
                                      <Box sx={{ minHeight: 100 }}>
                                        <Typography
                                          variant="caption"
                                          sx={{
                                            color: '#4C9ACB',
                                            fontWeight: 600,
                                            display: 'block',
                                            mb: 0.5,
                                            fontSize: '1rem',
                                          }}
                                        >
                                          SUMMARY PREVIEW
                                        </Typography>
                                        <Typography variant="body2">
                                          {news.summary}
                                        </Typography>
                                      </Box>
                                    </Box>
                                  </Paper>
                                </AccordionDetails>



                              </Accordion>
                            )) : activeTab === 0 ?
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  minHeight: '200px',
                                  p: 3
                                }}
                              >
                                <Box sx={{ textAlign: 'center', maxWidth: '400px' }}>
                                  <Box sx={{ mb: 1, display: 'flex', justifyContent: 'center' }}>
                                    <Box
                                      sx={{
                                        position: 'relative',
                                        background: 'linear-gradient(135deg, #e3f2fd 0%, #e8eaf6 100%)',
                                        p: 3,
                                        borderRadius: 3,
                                        border: '1px solid',
                                        borderColor: 'primary.light',
                                        boxShadow: '0 4px 20px rgba(25, 118, 210, 0.08)',
                                        '&::before': {
                                          content: '""',
                                          position: 'absolute',
                                          inset: 0,
                                          background: 'radial-gradient(circle, rgba(25, 118, 210, 0.15) 0%, transparent 70%)',
                                          borderRadius: 3,
                                          zIndex: -1,
                                          filter: 'blur(20px)'
                                        }
                                      }}
                                    >
                                      <Newspaper
                                        sx={{
                                          fontSize: 20,
                                          color: 'primary.main',
                                          opacity: 0.9
                                        }}
                                      />
                                    </Box>
                                  </Box>

                                  <Typography
                                    variant="h6"
                                    sx={{
                                      fontWeight: 600,
                                      color: 'text.primary',
                                      mb: 1
                                    }}
                                  >
                                    No News Found
                                  </Typography>

                                  <Typography
                                    variant="body1"
                                    sx={{
                                      color: 'text.secondary',
                                      mb: 0,
                                      lineHeight: 1.7
                                    }}
                                  >
                                    There are no news articles available.
                                  </Typography>

                                </Box>
                              </Box> : <></>}


                            {activeTab === 1 &&
                              (
                                <Box>
                                  <Paper
                                    elevation={0}
                                    sx={{
                                      p: 2.5,
                                      borderRadius: 3,
                                      background: 'linear-gradient(180deg, #F8FBFF 0%, #FFFFFF 100%)',
                                      border: '1px solid #E0EDEF',
                                    }}
                                  >
                                    {/* Header */}
                                    <Box
                                      display="flex"
                                      alignItems="center"
                                      justifyContent="space-between"
                                      mb={1.5}
                                    >
                                      <Box>
                                        <Typography variant="subtitle1" fontWeight={700} color="#2A7BBB">
                                          Add Your Root Cause
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                          Do you know what caused this alert? Your feedback helps us improve detection accuracy.
                                        </Typography>
                                      </Box>
                                    </Box>

                                    {/* Root Cause Text */}
                                    <TextField
                                      multiline
                                      rows={4}
                                      fullWidth
                                      value={feedbackText}
                                      onChange={(e) => setFeedbackText(e.target.value)}
                                      placeholder="Describe the root cause you observed (e.g., local event, construction, power outage, etc.)"
                                      size="small"
                                      sx={{
                                        mt: 1,
                                        '& .MuiOutlinedInput-root': {
                                          borderRadius: 2,
                                          background: '#F8FAFC',
                                          '&.Mui-focused fieldset': {
                                            borderColor: '#2A78BB',
                                            borderWidth: 2,
                                          },
                                        },
                                      }}
                                    />

                                    {/* URL Input */}
                                    <TextField
                                      fullWidth
                                      size="small"
                                      placeholder="Add reference URL (optional)"
                                      value={feedbackUrl}
                                      onChange={(e) => setFeedbackUrl(e.target.value)}
                                      sx={{
                                        mt: 1.5,
                                        '& .MuiOutlinedInput-root': {
                                          borderRadius: 2,
                                          background: '#F8FAFC',
                                        },
                                      }}
                                    />

                                    {/* Success / Submit */}
                                    {feedbackSubmitted ? (
                                      <Alert
                                        severity="success"
                                        sx={{
                                          mt: 2,
                                          borderRadius: 2,
                                          background: '#ECFDF5',
                                          color: '#065F46',
                                        }}
                                      >
                                        Thank you! Your feedback has been submitted.
                                      </Alert>
                                    ) : (
                                      <Button
                                        fullWidth
                                        variant="contained"   // ✅ SAME AS BEFORE
                                        startIcon={<Send />}
                                        onClick={handleSubmitFeedback}
                                        disabled={!feedbackText.trim()}
                                        sx={{
                                          mt: 2,
                                          py: 1.1,
                                          borderRadius: 2,
                                          fontWeight: 600,
                                          textTransform: 'none',
                                        }}
                                      >
                                        Submit Feedback
                                      </Button>
                                    )}
                                  </Paper>
                                </Box>
                              )}
                          </Box>
                        </Paper>
                      </Box>
                    </Box>

                  </TabPanel>
                  <TabPanel value={tabValue} index={1}>
                    <Provenance alert={selectedAlert} />
                  </TabPanel>
                </>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 3, borderTop: '1px solid #E5E7EB', backgroundColor: '#F8FAFC' }}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                {/* <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    onClick={handleExportDialog}
                    sx={{
                      backgroundColor: '#3B82F6',
                      fontWeight: 400,
                      fontFamily: 'Montserrat, Arial, sans-serif',
                      fontSize: '16px',
                      color: '#fff',
                      '&:hover': { backgroundColor: '#2563EB' },
                    }}
                  >
                    Export Report
                  </Button>
                </Box> */}

                <Button
                  onClick={handleCloseDialog}
                  variant="outlined"
                  sx={{
                    borderColor: '#6B7280',
                    color: '#6B7280',
                    fontWeight: 400,
                    fontFamily: 'Montserrat, Arial, sans-serif',
                    fontSize: '16px',
                    '&:hover': {
                      borderColor: '#4B5563',
                      backgroundColor: 'rgba(107, 114, 128, 0.04)',
                    },
                  }}
                >
                  Close
                </Button>
              </Box>
            </DialogActions>
          </Dialog>
        )}

        {isLoading && <AppLoader open={true} />}
      </Box>



      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DeleteAlertsDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onSubmit={handleDeleteDialog}
        />
      </LocalizationProvider>

      <Notification
        message={notification.message}
        title={notification.title}
        severity={notification.severity}
        show={notification.show}
        onClose={() => setNotification({ ...notification, show: false })}
      />
    </ThemeProvider>
  );
};

export default AlertsDashboard;


