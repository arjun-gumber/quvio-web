'use client';
import {
    ThumbDown,
    ThumbUp
} from '@mui/icons-material';
import {
    Box,
    Button,
    Card,
    Chip,
    createTheme,
    Grid,
    IconButton,
    MenuItem,
    Tooltip as MuiToolTip,
    Stack,
    TextField,
    ThemeProvider,
    Typography
} from '@mui/material';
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
    Title, Tooltip,
} from 'chart.js';
import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { deleteRCA, getAlerts, getTrends } from '../../api/alertService';
import { getPlausibleRCA } from '../../api/plausibleRCAService';
// import AppLoader from '../../components/loader';
import annotationPlugin from "chartjs-plugin-annotation";
import ConfirmationDialog from '../../components/ConfirmationDialog';
import WeatherChart from '../../components/WeatherSummary';
import { crosshairPlugin } from '../../utils/crosshairPlugin';
import { SafeLineChart, SafeBarChart } from '../../utils/SafeLint';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement, ArcElement,
    BarElement, BarController, Title, Tooltip, Legend, Filler, crosshairPlugin, annotationPlugin
);

const PRIMARY_COLOR = '#3A4F5F';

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
    triggerLink: string; // <-- ADDED
    severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
    timestamp: string;
    status: 'Open' | 'Investigating' | 'Resolved' | 'Acknowledged';
    affectedSystems: string[];
    alert_rca: RCA;
    triggers: {},
    createdAt: string;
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

const Provenance: React.FC = ({ alert }) => {
    const [alerts, setAlerts] = useState<AlertData[]>(mockAlerts);
    const [filteredAlerts, setFilteredAlerts] = useState<AlertData[]>(mockAlerts);
    const [selectedAlert, setSelectedAlert] = useState<AlertData | null>(alert);
    const [openRCADialog, setOpenRCADialog] = useState<boolean>(false);
    const [tabValue, setTabValue] = useState(0);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [dialogOpen, setDialogOpen] = useState(false)
    const [dailyData, setDailyData] = useState<any>(null);
    const [weeklyData, setWeeklyData] = useState<any>(null);
    const [monthlyData, setMonthlyData] = useState<any>(null);
    const [yearlyData, setYearlyData] = useState<any>(null);
    const [weeklyCountData, setWeeklyCountData] = useState<any>(null);
    const [prevWeeklyCountData, setPrevWeeklyCountData] = useState<any>(null);
    const [yesterdayData, setYesterdayData] = useState<any>(null);
    const [dayBeforeData, setDayBeforeData] = useState<any>(null);
    const [rca, setRca] = useState('');
    const [rcaType, setRcaType] = useState([]);
    const [plausibleRCAData, setPlausibleRCAData] = useState<any>(null);
    const [feedback, setFeedback] = useState({});
    const [rawData, setRawData] = useState([]);
    const [chartHourlyOptions, setChartHourlyOptions] = useState<any>(null);
    const [chartMonthlyOptions, setMonthlyChartOptions] = useState(null);
    const [chartYearlyOptions, setChartYearlyOptions] = useState(null)
    const [frequency, setFrequency] = useState(null);

    const handleFeedback = (id, value) => {
        setFeedback(prev => ({ ...prev, [id]: value }));
        // Optional: send feedback to backend
        // await axios.post('/api/rca-feedback', { id, feedback: value });
    };
    useEffect(() => {
        setChartYearlyOptions({
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                crosshairPlugin: {
                    lineColor: "black",      // 👈 Change color
                    lineWidth: 0.5,        // Optional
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

    const fetchAlerts = async () => {
        try {
            const { alerts } = await getAlerts()
            setAlerts(alerts)
            setFilteredAlerts(alerts)
        } catch (error) {
            console.log(error)
        }
    }

    const fetchPlausibleRCA = async () => {
        try {
            const data = await getPlausibleRCA();
            setPlausibleRCAData(data);
        } catch (error) {
            console.log(error)
        }
    }

    const initialProcess = async () => {
        setSelectedAlert(alert);
        setFrequency(alert?.triggers?.frequency || null);
        const { siteid, subdomain, createdAt } = alert as any;
        try {
            setIsLoading(true)
            const data = await getTrends(siteid, subdomain, createdAt, alert?.triggers?.frequency);
            setRawData(data)
            console.log("Trend Data:", data);
            const index7 = data.monthly.length >= 7 ? data.monthly.length - 7 : null;
            const index14 = data.monthly.length >= 14 ? data.monthly.length - 14 : null;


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
    }


    useEffect(() => {
        initialProcess()
    }, [])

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

    const handleDelete = () => {
        setDialogOpen(true)
    }


    useEffect(() => {
        fetchAlerts()
        fetchPlausibleRCA()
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



    const handleCloseDialog = (): void => {
        setDialogOpen(false);
        setSelectedAlert(null);
    };



    const applyFilters = (search: string, severity: string): void => {
        let filtered = alerts;

        if (search) {
            filtered = filtered.map((t) => t).filter((a) => a.triggers.triggername.toLowerCase().includes(search.toLowerCase()));
        }
        if (severity !== 'All') {
            filtered = filtered.filter((a) => a.severity === severity);
        }
        setFilteredAlerts(filtered);
    };


    const handleConfirm = async () => {
        try {
            const clean = rcaType?.map(v => v?.replace(/\s*\(.*?\)/g, '')?.trim())?.join(', ');
            await deleteRCA(selectedAlert.id, rca, clean, selectedAlert?.alert_rca);
        } catch (error) {
            console.log(error)
        } finally {
            handleCloseDialog()
        }
    }

    const handleSelectChange = (event) => {
        const selectedValue = event.target.value;
        // Add new value if not already selected
        if (selectedValue && !rcaType.includes(selectedValue)) {
            setRcaType((prev) => [...prev, selectedValue]);
        }
    };

    const handleRemove = (value) => {
        setRcaType((prev) => prev.filter((item) => item !== value));
    };

    // Filter out selected items so they don’t show again
    const availableOptions = plausibleRCAData?.filter(
        (item) => !rcaType.includes(item.rootCause)
    );

    return (
        <ThemeProvider theme={theme}>
            {!isLoading ?
                <Box sx={{ p: 2, backgroundColor: '#FAFBFC', minHeight: '100vh', width: '100%' }}>
                    <Box>
                        {/* Charts and News */}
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
                                            alignItems: "stretch",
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

                                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 3 }}>
                                    Time Series Analysis
                                </Typography>

                                {/* Monthly Trend */}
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

                                {/* Yearly Trend */}
                                {/* <Box sx={{ height: 200, width: "100%", mb: 3 }}>
                                    <Typography variant="body2" fontWeight={500} gutterBottom>
                                        Total Car Count - Yearly Trend
                                    </Typography>
                                    <Box sx={{ height: 180 }}>
                                        <Line data={yearlyData} options={chartYearlyOptions} />
                                    </Box>

                                    <div id="yearly" style={{ display: "none" }}>
                                        {JSON.stringify(yearlyData)}
                                    </div>
                                </Box> */}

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

                                {/* Forecasting Module Response */}
                                <Box sx={{ mt: 3, bgcolor: "#f5f5f5", p: 2.5, borderRadius: 1 }}>
                                    <Typography variant="body2" fontWeight={600} gutterBottom>
                                        Forecasting Module's Response
                                    </Typography>
                                    <Typography variant="body2">
                                        (WIP) - No Seasonality found in the given Change
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Local News + Feedback - RIGHT (55%) */}
                            <Box
                                sx={{
                                    flex: { xs: "1 1 100%", md: "0 0 55%" },
                                    maxWidth: { xs: "100%", md: "55%" },
                                    overflow: "auto",
                                    wordBreak: "break-word",
                                }}
                            >
                                <WeatherChart
                                    data={selectedAlert?.weather_report || []}
                                    trends={frequency === "Daily" ? rawData?.daily : rawData?.weekly}
                                    frequency={frequency}
                                />

                                {/* User Feedback */}
                                {feedback[selectedAlert?.id] == "No" &&
                                    <Box sx={{ mt: 6, bgcolor: "#f5f5f5", p: 2.5, borderRadius: 1 }}>
                                        {/* User Feedback Section */}
                                        <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 2 }}>
                                            User Feedback
                                        </Typography>

                                        {/* Severity and Root Causes */}
                                        <Grid container spacing={2} sx={{ mb: 2 }}>
                                            <Grid item xs={12}>
                                                <Typography
                                                    variant="body2"
                                                    sx={{ mb: 1, color: "#666", fontSize: "0.875rem" }}
                                                >
                                                    Possible Root Causes
                                                </Typography>

                                                {/* Fixed-width select box */}
                                                <Box sx={{ width: "100%", maxWidth: 400 }}>
                                                    <TextField
                                                        select
                                                        fullWidth
                                                        variant="outlined"
                                                        size="small"
                                                        value=""
                                                        onChange={handleSelectChange}
                                                        SelectProps={{
                                                            renderValue: () => rcaType.join(',') || "Select root cause",
                                                            displayEmpty: true,
                                                        }}
                                                        placeholder="Select Root Cause"
                                                    >
                                                        <MenuItem value="" disabled>
                                                            Select Root Cause
                                                        </MenuItem>
                                                        {availableOptions?.map((item, index) => (
                                                            <MenuItem key={index} value={item.rootCause + ' (' + item.severity + ')'}>
                                                                {item.rootCause}
                                                            </MenuItem>
                                                        ))}
                                                    </TextField>
                                                </Box>

                                                {/* Selected chips below */}
                                                <Box
                                                    sx={{
                                                        mt: 1,
                                                        display: "flex",
                                                        flexWrap: "wrap",
                                                        gap: 1,
                                                        maxWidth: 400,
                                                    }}
                                                >
                                                    {rcaType.map((value, index) => (
                                                        <Chip
                                                            key={index}
                                                            label={value}
                                                            onDelete={() => handleRemove(value)}
                                                            color="#152D40"
                                                            variant="outlined"
                                                            sx={{ fontSize: "0.8rem" }}
                                                        />
                                                    ))}
                                                </Box>
                                            </Grid>
                                        </Grid>

                                        {/* User Input */}
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" sx={{ mb: 1, color: "#666", fontSize: "0.875rem" }}>
                                                User Input
                                            </Typography>
                                            <TextField
                                                fullWidth
                                                placeholder="What according to you is the Root Cause?"
                                                variant="outlined"
                                                size="small"
                                                onChange={(e) => setRca(e.target.value)}
                                                value={rca}
                                            />
                                        </Box>

                                        {/* Submit Button */}
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            onClick={handleDelete}
                                            sx={{
                                                bgcolor: "#2196f3",
                                                color: "#fff",
                                                textTransform: "none",
                                                py: 1,
                                                "&:hover": { bgcolor: "#1976d2" }
                                            }}
                                        >
                                            Reject This RCA
                                        </Button>
                                    </Box>
                                }
                            </Box>
                        </Box>

                        <Grid container spacing={4} sx={{ mt: 4 }}>
                        </Grid>
                    </Box>

                    <ConfirmationDialog
                        open={dialogOpen}
                        onCancel={() => setDialogOpen(false)}
                        onConfirm={handleConfirm}
                        message={!rca || !rcaType
                            ? "Please provide a root cause while rejecting. It helps the AI learn to generate better RCAs. Delete Anyways?"
                            : "Are you sure you want to delete this root cause?"}
                        title="Delete Root Cause Analysis"
                    />
                </Box>
                :
                <Box sx={{ height: '500px' }} className="loader-wrapper">
                    <Box className="ripple-wrapper">
                        <Box className="ripple-ring ring1" />
                        <Box className="ripple-ring ring2" />
                        <img src="/loaderLogo.svg" color='blue' alt="Sonny's Logo" className="loader-logo" />
                    </Box>
                    <Typography variant="h6" className="loader-text" color='black'>
                        Gathering Root Cause Analysis from recent insights...
                    </Typography>
                </Box>
            }
        </ThemeProvider>

    );
}

export default Provenance;
