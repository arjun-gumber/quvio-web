'use client';
import {
  Add,
  AddAlert,
  CalendarToday,
  CloseFullscreen,
  CloseOutlined,
  DeleteOutline,
  Error as ErrorIcon,
  ExpandMore,
  Info as InfoIcon,
  LocationOnOutlined,
  Newspaper,
  Refresh,
  Schedule,
  SearchOutlined,
  Send,
  Visibility,
  Warning as WarningIcon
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
  Checkbox,
  Chip,
  createTheme,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Modal,
  Paper,
  Select,
  TextField,
  ThemeProvider,
  Typography,
  Tooltip as Tip,
  Tabs,
  Tab
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { CrosshairPlugin } from 'chartjs-plugin-crosshair';
import React, { useEffect, useRef, useState } from 'react';
import { addManualRCA, deleteAlerts, deleteRCA, getAlerts, getTrends } from '../api/alertService';
import { getPlausibleRCA } from '../api/plausibleRCAService';
import Notification from '../components/Notification';
import WeatherChart from '../components/WeatherSummary';
import CircularLoader from '../components/circularLoader';
import AppLoader from '../components/loader';
import { componentTheme } from '../components/theme';
import { SafeLineChart, SafeBarChart } from '../utils/SafeLint';
import { crosshairPlugin } from '../utils/crosshairPlugin';
import { formatDateRange } from '../utils/formatDateRange';
import DeleteAlertsDialog from './DeleteDialog';

const CustomCrosshairPlugin = function (plugin) {
  const originalAfterDraw = plugin.afterDraw;
  plugin.afterDraw = function (chart, easing) {
    if (chart && chart.crosshair) {
      originalAfterDraw.call(this, chart, easing);
    }
  };
  return plugin;
};

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, ArcElement,
  BarElement, BarController, Title, Tooltip, Legend, Filler, crosshairPlugin
);

ChartJS.register(CustomCrosshairPlugin(CrosshairPlugin))

const PRIMARY_COLOR = '#3A4F5F';

/**
 * NOTE: you are already using `componentTheme` from ../components/theme.
 * Keeping this local `theme` unused (as it was) – no change to theming logic.
 */
const theme = createTheme({
  typography: {
    fontFamily: '"Montserrat", Arial, sans-serif',
    fontWeightBold: 700,
    fontWeightMedium: 700,
    fontWeightRegular: 700,
    fontSize: 16,
    lineHeight: '24px',
    letterSpacing: '0px',
    allVariants: {
      fontFamily: '"Montserrat", Arial, sans-serif',
      fontWeight: 700,
      fontSize: '16px',
      lineHeight: '24px',
      letterSpacing: '0px',
      color: PRIMARY_COLOR,
    },
    h1: { fontWeight: 700, fontSize: '32px', lineHeight: '40px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h2: { fontWeight: 700, fontSize: '28px', lineHeight: '36px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h3: { fontWeight: 700, fontSize: '24px', lineHeight: '32px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h4: { fontWeight: 700, fontSize: '20px', lineHeight: '28px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h5: { fontWeight: 700, fontSize: '18px', lineHeight: '24px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h6: { fontWeight: 700, fontSize: '16px', lineHeight: '24px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    subtitle1: { fontWeight: 700, fontSize: '16px', lineHeight: '24px', letterSpacing: '0px', color: PRIMARY_COLOR },
    subtitle2: { fontWeight: 700, fontSize: '14px', lineHeight: '22px', letterSpacing: '0px', color: PRIMARY_COLOR },
    body1: { fontWeight: 700, fontSize: '16px', lineHeight: '24px', letterSpacing: '0px', color: PRIMARY_COLOR },
    body2: { fontWeight: 700, fontSize: '14px', lineHeight: '20px', letterSpacing: '0px', color: '#152D40' },
    caption: { fontWeight: 700, fontSize: '12px', lineHeight: '16px', letterSpacing: '0px', color: PRIMARY_COLOR },
    button: { fontFamily: '"Montserrat", Arial, sans-serif', fontWeight: 700, fontSize: '16px', lineHeight: '24px', letterSpacing: '0px', color: PRIMARY_COLOR },
    overline: { fontFamily: '"Montserrat", Arial, sans-serif', fontWeight: 700, fontSize: '12px', letterSpacing: '0px', color: PRIMARY_COLOR },
  },
  components: {
    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontWeight: 700,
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
          fontWeight: 700,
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
            fontWeight: 700,
            fontSize: '16px',
            lineHeight: '24px',
            letterSpacing: '0px',
            color: PRIMARY_COLOR,
          },
          '& .MuiInputLabel-root': {
            fontFamily: '"Montserrat", Arial, sans-serif',
            fontWeight: 700,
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
          borderRadius: 8,
          border: '1px solid #E5E7EB',
          background: "#FFF",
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
          fontWeight: 700,
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontSize: '14px',
          lineHeight: '22px',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 700,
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
  time: string; event: string;
}
interface TrendData {
  labels: string[];
  pressureData: number[];
  temperatureData: number[];
  flowRateData: number[];
}
interface PerformanceMetrics {
  availability: number; reliability: number; efficiency: number; maintenanceScore: number;
}
interface RCA {
  id: string,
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
  weather_report?: any;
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
      {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const Anomalies: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertData[]>(mockAlerts);
  const [filteredAlerts, setFilteredAlerts] = useState<AlertData[]>(mockAlerts);
  const [selectedAlert, setSelectedAlert] = useState<AlertData | null>(null);
  const [openRCADialog, setOpenRCADialog] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterSeverity, setFilterSeverity] = useState<string>('All');
  const [tabValue, setTabValue] = useState(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedSite, setSelectedSite] = useState('all');
  const [sitesOptions, setSitesOptions] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('')
  const [dailyData, setDailyData] = useState<any>(null);
  const [weeklyData, setWeeklyData] = useState<any>(null);
  const [monthlyData, setMonthlyData] = useState<any>(null);
  const [yearlyData, setYearlyData] = useState<any>(null);
  const [weeklyCountData, setWeeklyCountData] = useState<any>(null);
  const [prevWeeklyCountData, setPrevWeeklyCountData] = useState<any>(null);
  const [yesterdayData, setYesterdayData] = useState<any>(null);
  const [dayBeforeData, setDayBeforeData] = useState<any>(null);
  const [rca, setRca] = useState('');
  const [rcaType, setRcaType] = useState<string[]>([]);
  const [deleteDialog, setDeleteDialog] = useState(false)
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [rawData, setRawData] = useState<any[]>([])
  const [chartMonthlyOptions, setMonthlyChartOptions] = useState<any>(null);
  const [chartYearlyOptions, setChartYearlyOptions] = useState<any>(null)
  const [chartHourlyOptions, setChartHourlyOptions] = useState<any>(null);
  const [notification, setNotification] = useState({ show: false, severity: "info", title: "", message: "" });
  const [selectedNewsIds, setSelectedNewsIds] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackUrl, setFeedbackUrl] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [rootCauseFeedback, setRootCauseFeedback] = useState<'up' | 'down' | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [frequency, setFrequency] = useState(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setChartYearlyOptions({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        crosshairPlugin: {
          lineColor: "black",
          lineWidth: 0.5,
        },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: "#eee" }, beginAtZero: true },
        },
      }
    });
    setChartHourlyOptions({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: true },
      },
      scales: {
        x: {
          grid: { display: false },
        },
        y: {
          beginAtZero: true,
          grid: { color: "#eee" },
          ticks: {
            precision: 0,   // 🔥 no decimals
          },
        },
      },
    });
  }, [])

  const showNotification = (severity, title, message) => {
    setNotification({
      show: true,
      severity,
      title,
      message,
    });
  };

  const fetchMoreAlerts = async () => {
    if (!hasMore || isFetchingMore || !nextCursor) return;

    try {
      setIsFetchingMore(true);

      const { alerts: newAlerts, nextCursor: newCursor, hasMore: more } =
        await getAlerts("anomalies", nextCursor);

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

  const fetchAlerts = async () => {
    try {
      setIsInitialLoading(true);
      const { alerts, nextCursor, hasMore } = await getAlerts("anomalies");
      setAlerts(alerts)
      setFilteredAlerts(alerts)
      setNextCursor(nextCursor);
      setHasMore(hasMore);
    } catch (error) {
      const errMsg =
        (error && ((error.response && error.response.data && error.response.data.error) || error.message)) ||
        "Failed to fetch Plausible RCA data. Please try again.";
      showNotification("error", "Failed to Load Anomalies", errMsg);
    } finally {
      setIsInitialLoading(false);
    }
  }

  const handleViewRCA = async (alert: AlertData): Promise<void> => {
    console.log("my Alert", alert);
    setSelectedAlert(alert);
    setFrequency(alert?.triggers?.frequency || null);
    const { siteid, subdomain, createdAt } = alert as any;
    try {
      setIsLoading(true)
      const data = await getTrends(siteid, subdomain, createdAt, alert?.triggers?.frequency);
      const index7 = data.monthly.length >= 7 ? data.monthly.length - 7 : null;
      const index14 = data.monthly.length >= 14 ? data.monthly.length - 14 : null;
      console.log('trends data', data)
      setRawData(data)
      setMonthlyChartOptions({
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          annotation: {
            annotations: {
              ...(index7 !== null && {
                previous7Line: {
                  type: "line",
                  xMin: index7,
                  xMax: index7,
                  borderColor: "red",
                  borderWidth: 1,
                }
              }),

              ...(index14 !== null && {
                previous14Line: {
                  type: "line",
                  xMin: index14,
                  xMax: index14,
                  borderColor: "green",
                  borderWidth: 1,
                }
              })
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: "#eee" }, beginAtZero: true },
        }
      });
      setWeeklyData(formatChartData(data.weekly));

      if (data.frequency === 'Daily') {
        data.yesterdayCount.duration = formatDate(data.yesterdayCount.duration, data.frequency, true);
        data.dayBeforeCount.duration = formatDate(data.dayBeforeCount.duration, data.frequency, true);
        setYesterdayData(data.yesterdayCount || {});
        setDayBeforeData(data.dayBeforeCount || {});
        setDailyData(formatChartData(data.daily, data.frequency));
      } else {
        data.weeklyCount.duration = formatDate(data.weeklyCount.duration, data.frequency, true);
        data.prevWeeklyCount.duration = formatDate(data.prevWeeklyCount.duration, data.frequency, true);
        setWeeklyCountData(data.weeklyCount || {});
        setPrevWeeklyCountData(data.prevWeeklyCount || {});
        setMonthlyData(formatChartData(data.monthly, data.frequency));
        setYearlyData(formatChartData(data.yearly, data.frequency));
      }
    } catch (error) {
      console.log(error)
    } finally {
      setIsLoading(false)
    }
    setOpenRCADialog(true);
    setTabValue(0);
  };

  const formatDate = (data: any[], frequency: string = 'Weekly', val = false) => (
    val
      ? data.map((d) =>
        new Date(d).toLocaleDateString("en-US", { year: "2-digit", month: "short", day: "numeric" })
      )
      : frequency === 'Daily' ? data.map((d: any) =>
        new Date(d.hour).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric", hour: "2-digit"
        })
      )
        : data.map((d: any) =>
          new Date(d.date).toLocaleDateString("en-US", { year: "2-digit", month: "short", day: "numeric" })
        )
  )

  const formatChartData = (data: any[], frequency: string) => ({
    labels: formatDate(data, frequency),
    datasets: [
      {
        label: "Car Wash Count",
        data: data.map((d: any) => d.netcarcount),
        borderColor: "#2196f3",
        backgroundColor: "rgba(33, 150, 243, 0.1)",
        fill: true,
        tension: 0.3,
      },
    ],
  });

  useEffect(() => {
    fetchAlerts()
    const ws = new WebSocket("wss://qad-services-geb5e3fehhhncwhv.eastus2-01.azurewebsites.net:4000");

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("Received update:", data);

      if (data.operation === "INSERT") {
        setFilteredAlerts((prev) => [...prev, data.row]);
      } else if (data.operation === "UPDATE") {
        setFilteredAlerts((prev) =>
          prev.map((a) => (a.id === data.row.id ? { ...a, ...data.row } : a))
        );
      } else if (data.operation === "DELETE") {
        setFilteredAlerts((prev) => prev.filter((a) => a.id !== data.row.id));
      }
    };

    return () => ws.close();
  }, []);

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
    const addresses = [...new Set(alerts.map(alert => alert.address).filter(Boolean))] as string[];
    setSitesOptions(addresses)
  }, [filteredAlerts, alerts])


  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'Critical': return <ErrorIcon fontSize="small" sx={{ color: '#DC2626' }} />;
      case 'High': return <WarningIcon fontSize="small" sx={{ color: '#F59E0B' }} />;
      case 'Medium': return <InfoIcon fontSize="small" sx={{ color: '#10B981' }} />;
      case 'Low': return <InfoIcon fontSize="small" sx={{ color: '#3B82F6' }} />;
      case 'Info': return <InfoIcon fontSize="small" sx={{ color: '#3B82F6' }} />;
      default: return <InfoIcon fontSize="small" sx={{ color: '#3B82F6' }} />;
    }
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'Critical': return '#DC2626';
      case 'High': return '#F59E0B';
      case 'Medium': return '#10B981';
      case 'Low': return '#3B82F6';
      case 'Info': return '#3B82F6';
      default: return '#3B82F6';
    }
  };

  const formatTimestamp = (timestamp: string): string =>
    new Date(timestamp).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });


  const handleCloseDialog = (): void => {
    setOpenRCADialog(false);
    setSelectedAlert(null);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    setSearchTerm(value);
    applyFilters(value, filterSeverity);
  };

  const applyFilters = (search: string, severity: string): void => {
    let filtered = alerts;


    if (search) {
      const s = search.toString().toLowerCase();
      filtered = filtered.filter((a) => {
        const t = a.alertName?.toString().toLowerCase() || "";
        return t.includes(s);
      });
    }
    if (severity !== 'All') {
      filtered = filtered.filter((a) => a.severity === severity);
    }
    setFilteredAlerts(filtered);
  };

  const handleReset = () => {
    setSearchTerm('');
    setFilterSeverity('All');
    setNextCursor(null);
    setHasMore(true);
    fetchAlerts()
  }

  const filterAlerts = (
    site: string,
    dateFilter: string,
    customStart: string,
    customEnd: string,
  ) => {
    let filtered = [...alerts];

    // Filter by site
    if (site && site !== 'all') {
      filtered = filtered.filter(alert => alert.address === site);
    }

    // Filter by date
    if (dateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      filtered = filtered.filter(alert => {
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
            alertDate >= new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
          last30days: () =>
            alertDate >= new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000),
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
            return alertDate >= new Date(customStart) && alertDate <= end;
          }
        };
        return ranges[dateFilter]?.() ?? true;
      });
    }

    setFilteredAlerts(filtered);
  };

  const handleSiteChange = (e: any) => {
    const site = e.target.value;
    setSelectedSite(site);
    filterAlerts(site, selectedDate, startDate, endDate);
  };

  const handleDateChange = (e: any) => {
    const dateFilter = e.target.value;
    setSelectedDate(dateFilter);
    if (dateFilter !== 'custom') {
      filterAlerts(selectedSite, dateFilter, startDate, endDate);
    }
  };

  const handleStartDateChange = (e: any) => {
    const newStart = e.target.value;
    setStartDate(newStart);
    if (newStart && endDate) filterAlerts(selectedSite, 'custom', newStart, endDate);
  };

  const handleEndDateChange = (e: any) => {
    const newEnd = e.target.value;
    setEndDate(newEnd);
    if (startDate && newEnd) filterAlerts(selectedSite, 'custom', startDate, newEnd);
  };

  const handleClear = () => {
    setSelectedSite('all');
    setSelectedDate('all');
    setStartDate('');
    setEndDate('');
    setFilteredAlerts(alerts);
  };

  const handleSelectChange = (event: any) => {
    const selectedValue = event.target.value;
    if (selectedValue && !rcaType.includes(selectedValue)) {
      setRcaType((prev) => [...prev, selectedValue]);
    }
  };

  const handleRemove = (value: string) => {
    setRcaType((prev) => prev.filter((item) => item !== value));
  };

  const handleDeleteDialog = async (payload: any) => {
    await deleteAlerts({ ...payload, without_rca: true, with_rca: false })
    await fetchAlerts()
    setDeleteDialog(false)
  }

  const sortedAlerts = [...filteredAlerts].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handleSubmitFeedback = async () => {
    if (feedbackText.trim()) {
      setFeedbackSubmitted(true);
      try {
        await addManualRCA(selectedAlert.id, 'Not Provided', feedbackText, feedbackUrl)
        setNotification({ show: true, severity: "success", title: "Success", message: "Successfully Added this RCA!" })
        setFeedbackText("");
        setFeedbackUrl("");
        await fetchAlerts()
      } catch (err) {
        setNotification({ show: true, severity: "error", title: "Error", message: 'err' })
      }

    }
  };

  const toggleNewsSelection = async (newsId) => {

    try {
      await addManualRCA(selectedAlert.id, selectedAlert.relevant_news[newsId].summary, selectedAlert.relevant_news[newsId]?.title, selectedAlert.relevant_news[newsId]?.url || '', {}, newsId)
      setSelectedNewsIds((prev) =>
        prev.includes(newsId)
          ? prev.filter((id) => id !== newsId)
          : [...prev, newsId]
      );

      await fetchAlerts()
      setNotification({ show: true, severity: "success", title: "Success", message: "Successfully Added this RCA!" })
    } catch (err) {
      console.log(err.response.data.error)
      setNotification({ show: true, severity: "error", title: "Error", message: err.response.data.error })
    };
  }

  const attachedNewsIds = Array.isArray(selectedAlert?.is_news_attached)
    ? selectedAlert.is_news_attached.filter(Number.isInteger) // keep only numbers
    : [];

  return (
    <ThemeProvider theme={componentTheme}>
      <Box>
        {/* Header - similar to AlertsDashboard */}
        <Box
          sx={{ mb: 4 }} >
          <Typography variant="h1">
            Anomalies
          </Typography>
        </Box>

        {/* Search + Filters bar – styled like reference */}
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
                width: 500,
                // flex: 1,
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

        {/* Alerts list – grid layout + card design similar to reference
           NOTE: here we ONLY show alerts WITHOUT RCA (as in your original code) */}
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
                      backgroundColor: '#FFFFFF',
                      height: '100%',
                      borderRadius: 4,
                      p: 0,
                      boxShadow: '0 6px 18px rgba(15,23,42,0.06)',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                      },
                    }}
                  >
                    <CardContent
                      sx={{
                        p: 3,
                        display: 'flex',
                        flexDirection: 'column',
                        height: '100%',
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

                      {/* Location + analysis period - Fixed height */}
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
                          View Analysis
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

        {/* RCA Modal – keeping your original structure, just slight padding tweaks */}
        <Modal open={openRCADialog} keepMounted={false} onClose={handleCloseDialog}>
          <Box
            sx={{
              bgcolor: "background.paper",
              p: 4,
              mx: "auto",
              mt: 4,
              borderRadius: 3,
              boxShadow: 24,
              width: "95%",
              maxHeight: "90vh",
              overflowY: "auto",
              position: "relative",
            }}
          >
            <IconButton
              onClick={handleCloseDialog}
              sx={{
                position: "absolute",
                top: 8,
                right: 8,
              }}
            >
              <CloseOutlined />
            </IconButton>

            {/* Header */}
            <Box textAlign="center" mb={4}>
              <Typography variant="h5" fontWeight={600} gutterBottom>
                Anomaly Analysis &nbsp;
                <Chip
                  label={selectedAlert?.anomaly_id}
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    color: 'white',
                    bgcolor: '#4C90C6',
                  }}
                />
              </Typography>

              <Typography variant="body2" sx={{ color: PRIMARY_COLOR }}>
                <strong>Analysis Period:</strong>{' '}
                {selectedAlert?.analysis_dates
                  ? formatDateRange(selectedAlert.analysis_dates)
                  : '—'}
              </Typography>
            </Box>

            {/* Trigger and Anomaly Summary */}
            <Box sx={{ mb: 4, bgcolor: "#f5f5f5", p: 2.5, borderRadius: 1 }}>
              <Grid container spacing={2} direction="column">
                <Grid item xs={12}>
                  <Typography>
                    <strong>Trigger</strong>: {selectedAlert?.triggers?.triggername}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography>
                    <strong>Anomaly</strong>: {selectedAlert?.alertName}
                  </Typography>
                </Grid>
              </Grid>
            </Box>

            <Box
              sx={{
                display: "flex",
                gap: 4,
                flexWrap: { xs: "wrap", md: "nowrap" },
              }}
            >
              {/* ================= LEFT SECTION ================= */}
              <Box
                sx={{
                  flex: { xs: "1 1 100%", md: "0 0 40%" },
                  maxWidth: { xs: "100%", md: "40%" },
                }}
              >
                {/* ----- Car Wash Count Change ----- */}
                <Box sx={{ p: { xs: 2 }, mb: 3 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      textAlign: "center",
                      mb: { xs: 2, sm: 3 },
                      fontWeight: 600,
                      fontSize: { xs: "1.1rem", sm: "1.3rem" },
                    }}
                  >
                    Car Wash Count Change
                  </Typography>

                  {/* Cards Row */}
                  <Box
                    sx={{
                      display: "flex",
                      gap: { xs: 2, sm: 3 },
                      flexWrap: { sm: "wrap", md: "nowrap" },
                      justifyContent: "center",
                    }}
                  >
                    {/* Previous Period Card */}
                    <Box sx={{ flex: "1 1 260px", display: "flex" }}>
                      <Card
                        sx={{
                          width: "90%",
                          p: { xs: 2, sm: 3 },
                          textAlign: "center",
                          borderRadius: 3,
                          background: "#23679D",
                          color: "white",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <Box sx={{ color: "inherit" }}>
                          <Typography variant="subtitle2" sx={{ color: "inherit", fontWeight: 600 }}>
                            Total Cars Washed
                          </Typography>

                          <Typography
                            variant="h6"
                            color="inherit"
                            sx={{ fontSize: { xs: "1rem", sm: "1.2rem" } }}
                          >
                            {frequency === "Daily"
                              ? "Day before Yesterday"
                              : "The Week Before"}
                          </Typography>

                          <Typography
                            variant="h3"
                            color="inherit"
                            sx={{ fontWeight: 700, my: 3 }}
                          >
                            {frequency === "Daily"
                              ? dayBeforeData?.total
                              : prevWeeklyCountData?.total || 0}
                          </Typography>
                        </Box>

                        <Typography
                          variant="body2"
                          color="inherit"
                          sx={{ fontSize: { xs: "0.8rem", sm: "0.9rem" } }}
                        >
                          {frequency === "Daily"
                            ? dayBeforeData?.duration?.[0] ?? ""
                            : `${prevWeeklyCountData?.duration?.[0] ?? ""} to ${prevWeeklyCountData?.duration?.[1] ?? ""
                            }`}
                        </Typography>
                      </Card>
                    </Box>

                    {/* Current Period Card */}
                    <Box sx={{ flex: "1 1 260px", display: "flex" }}>
                      <Card
                        sx={{
                          width: "90%",
                          p: { xs: 2, sm: 3 },
                          textAlign: "center",
                          borderRadius: 3,
                          background: "#e7eef3",
                          color: "#1a1a1a",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            Total Cars Washed
                          </Typography>

                          <Typography
                            variant="h6"
                            sx={{ fontSize: { xs: "1rem", sm: "1.2rem" } }}
                          >
                            {frequency === "Daily" ? "Yesterday" : "Analysis Week"}
                          </Typography>

                          <Typography
                            variant="h3"
                            sx={{ fontWeight: 700, my: 3 }}
                          >
                            {frequency === "Daily"
                              ? yesterdayData?.total
                              : weeklyCountData?.total || 0}
                          </Typography>
                        </Box>

                        <Typography
                          variant="body2"
                          sx={{ fontSize: { xs: "0.8rem", sm: "0.9rem" } }}
                        >
                          {frequency === "Daily"
                            ? yesterdayData?.duration?.[0] ?? ""
                            : `${weeklyCountData?.duration?.[0] ?? ""} to ${weeklyCountData?.duration?.[1] ?? ""
                            }`}
                        </Typography>
                      </Card>
                    </Box>
                  </Box>
                </Box>

                {/* ----- Time Series ----- */}
                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 3 }}>
                  Time Series Analysis
                </Typography>

                {frequency === "Daily" ? (
                  <Box sx={{ height: 220, mb: 3 }}>
                    <Typography variant="body2" fontWeight={500} gutterBottom>
                      Total Car Count - Weekly Trend
                    </Typography>
                    <Box sx={{ height: 180 }}>
                      <SafeLineChart
                        key={`weekly-${selectedAlert?.id}`}
                        data={weeklyData}
                        options={chartMonthlyOptions}
                      />
                    </Box>
                  </Box>) : (<Box sx={{ height: 220, mb: 3 }}>
                    <Typography variant="body2" fontWeight={500} gutterBottom>
                      Total Car Count - Monthly Trend
                    </Typography>
                    <Box sx={{ height: 180 }}>
                      <SafeLineChart
                        key={`monthly-${selectedAlert?.id}`}
                        data={monthlyData}
                        options={chartMonthlyOptions}
                      />
                    </Box>
                  </Box>)}

                {frequency === "Daily" ? (
                  <Box sx={{ height: 220, mb: 3 }}>
                    <Typography variant="body2" fontWeight={500} gutterBottom>
                      Total Car Count - Hourly Trend
                    </Typography>
                    <Box sx={{ height: 180 }}>
                      <SafeBarChart
                        key={`Hourly-${selectedAlert?.id}`}
                        data={dailyData}
                        options={chartHourlyOptions}
                      />
                    </Box>
                  </Box>) : (<Box sx={{ height: 220, mb: 3 }}>
                    <Typography variant="body2" fontWeight={500} gutterBottom>
                      Total Car Count - Yearly Trend
                    </Typography>
                    <Box sx={{ height: 180 }}>
                      <SafeLineChart
                        key={`yearly-${selectedAlert?.id}`}
                        data={yearlyData}
                        options={chartYearlyOptions}
                      />
                    </Box>
                  </Box>)}

                <Box sx={{ mt: 3, bgcolor: "#f5f5f5", p: 2.5, borderRadius: 1 }}>
                  <Typography variant="body2" fontWeight={600} gutterBottom>
                    Forecasting Module's Response
                  </Typography>
                  <Typography variant="body2">
                    (WIP) - No Seasonality found in the given Change
                  </Typography>
                </Box>
              </Box>

              {/* ================= RIGHT SECTION ================= */}
              <Box
                sx={{
                  flex: { xs: "1 1 100%", md: "0 0 55%" },
                  maxWidth: { xs: "100%", md: "55%" },
                  overflow: "auto",
                  wordBreak: "break-word",
                }}
              >
                {weeklyData && (
                  <WeatherChart
                    data={selectedAlert?.weather_report || []}
                    trends={frequency === "Daily" ? rawData?.daily : rawData?.weekly}
                    frequency={frequency}
                  />
                )}

                {/* News and Feedback Section */}
                <Grid item xs={12} sx={{ mt: 3, p: 2, borderRadius: 1 }}>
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
                      {activeTab === 0 && selectedAlert?.relevant_news && selectedAlert?.relevant_news?.length != 0 ? selectedAlert?.relevant_news?.map((news, index) => (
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
                                <Tip title="Add this as Root Cause" arrow placement="top">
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
                                </Tip>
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
                </Grid>
              </Box>
            </Box>

            <Grid container spacing={4} sx={{ mt: 4 }}>
              {/* Reserved for future sections if needed */}
            </Grid>
          </Box>
        </Modal>

        {isLoading && <AppLoader open={true} message={"Gathering Insights for you..."} />}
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

export default Anomalies;
