// App.jsx
import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Avatar,
    ThemeProvider,
    MenuItem,
    Select
} from '@mui/material';
import {
    Cloud,
    Umbrella,
    InsertDriveFile,
    LocalShipping,
    Storefront,
    TrendingDown,
    HelpOutline,
    Dashboard as DashboardIcon,
    HelpOutlineOutlined as HelpOutlineOutlinedIcon,
    WbSunnyOutlined as WbSunnyOutlinedIcon,
    UmbrellaOutlined as UmbrellaOutlinedIcon,
    LocationOnOutlined as LocationOnOutlinedIcon,
    InsightsOutlined as InsightsOutlinedIcon,
    BlockOutlined,
    EventOutlined
} from '@mui/icons-material';
import UserFeedbackSummary from '../../components/dashboard/UserFeedback';
import AIPerformanceMetrics from '../../components/dashboard/AImetrics';
import { componentTheme } from '../../components/theme';
import { getTriggers } from '../../api/triggerService';
import { getAlerts } from '../../api/alertService';
import TopSites from '../../components/dashboard/TopSites';
import TriggerPerformance from '../../components/dashboard/TriggerPerformance';
import RootCauseOfAlerts from '../../components/dashboard/RootCauseOfAlert';
import OverviewSection from '../../components/dashboard/OverviewSection';
import { getAlertMetrics } from '../../api/dashboardService';
import { DatePicker } from "antd";
import dayjs from "dayjs";
// ==================== MOCK DATA ====================
const mockData = {
    userFeedback: {
        total: 178,
        agreed: 142,
        disagreed: 36,
        recentFeedback: [
            // {
            //     user: 'John D.',
            //     status: 'Disagreed',
            //     message: '25% drop in wash count',
            //     link: 'Road closure on I-35',
            //     time: '2 hours ago',
            // },
            // {
            //     user: 'Sarah M.',
            //     status: 'Agreed',
            //     message: 'Revenue drop detected',
            //     time: '5 hours ago',
            // },
        ],
    },
    // aiPerformance: {
    //     weeklyChange: '+5.2% this week',
    //     alertsScanned: 2847,
    //     llmRequests: 156,
    //     tokensGenerated: '1.2M',
    //     avgResponseTime: '1.8s',
    //     modelPerformance: {
    //         overallAccuracy: 87.5,
    //         precision: 92.3,
    //         recall: 84.1,
    //         f1Score: 88,
    //     },
    //     usageBySite: [
    //         { site: 'Downtown Express', requests: 42, accuracy: 91 },
    //         { site: 'Highway 35 North', requests: 38, accuracy: 85 },
    //         { site: 'Westside Plaza', requests: 35, accuracy: 89 },
    //     ],
    // },
};

const CreateHeader = ({ title, IconName, sx }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
        <IconName sx={{ color: '#2196F3', fontSize: 24, ...sx }} />
        <Typography variant="h6" fontWeight="bold" sx={{ fontSize: '1.1rem' }}>
            {title}
        </Typography>
    </Box>
)

const mapApiSitesToUISites = (apiSites = []) => {
    let data = apiSites.map(site => {
        const alertsTotal = Number(site.alerts_with_rca || 0);
        const anomaliesTotal = Number(site.anomalies || 0);

        const rootCauses = site.root_cause_summary || {};

        return {
            name: site.name,

            location: `${site.city}, ${site.state}`,

            alerts: {
                total: alertsTotal,
                avgDay: +(alertsTotal / 7).toFixed(1)
            },

            anomalies: {
                total: anomaliesTotal,
                avgDay: +(anomaliesTotal / 7).toFixed(1)
            },

            // Until backend provides trend
            trend: Math.random() < 0.5 ? `+${(Math.random() * 15).toFixed(1)}%` : `-${(Math.random() * 15).toFixed(1)}%`,

            // Root cause buckets (safe fallback)
            weather: rootCauses?.Weather || 0,
            rain: rootCauses?.rain || 0,
            campaign: rootCauses?.campaign || 0,
            other: rootCauses?.unknown || rootCauses?.other || 0,

            carCount: site.carCount,

            insights: {
                primaryCause: Object.keys(rootCauses)[0] || 'Unknown',
                severity: Object.keys(site.severity_summary || {})[0] || 'low',
                recommendation: 'No recommendation available',
                recentChange: 'weekly data',
                profit: (Math.random() * 15000 + 1000).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
            }
        };
    });
    return data;

};

const ROOT_CAUSE_ORDER = [
  'Weather',
  'Road Blockage',
  'Calendar Holidays',
];

const normalizeRootCauseKey = (key) => {
  if (!key || key === 'unknown') return 'unknown';

  const parts = key.split(',').map(p => p.trim());

  return parts
    .filter(Boolean)
    .sort(
      (a, b) =>
        ROOT_CAUSE_ORDER.indexOf(a) - ROOT_CAUSE_ORDER.indexOf(b)
    )
    .join(', ');
};

const CAUSE_META = {
    Weather: {
        label: 'Weather',
        color: '#F59E0B',
        icon: <WbSunnyOutlinedIcon />,
        priority: 1,
    },
    'Road Blockage': {
        label: 'Road Blockage',
        color: '#DC2626',
        icon: <BlockOutlined />,
        priority: 2,
    },
    'Calendar Holidays': {
        label: 'Calendar Holidays',
        color: '#2563EB',
        icon: <EventOutlined />,
        priority: 3,
    },
    unknown: {
        label: 'Other',
        color: '#64748B',
        icon: <HelpOutlineOutlinedIcon />,
        priority: 99,
    },
};
const mixColors = (colors) => {
  // simple RGB average
  const rgb = colors.map(c =>
    c.replace('#', '').match(/.{2}/g).map(v => parseInt(v, 16))
  );

  const avg = rgb[0].map((_, i) =>
    Math.round(rgb.reduce((sum, c) => sum + c[i], 0) / rgb.length)
  );

  return `#${avg.map(v => v.toString(16).padStart(2, '0')).join('')}`;
};

const getCauseMeta = (key) => {
  if (!key) return CAUSE_META.unknown;

  // single cause
  if (CAUSE_META[key]) {
    return CAUSE_META[key];
  }

  // combined cause
  const parts = key.split(',').map(p => p.trim());

  const metas = parts
    .map(p => CAUSE_META[p])
    .filter(Boolean);

  if (!metas.length) return CAUSE_META.unknown;

  return {
    label: parts.join(' + '),
    color: mixColors(metas.map(m => m.color)),
    icon: metas[0].icon, 
  };
};
const buildRootCauseData = (data) => {
    let total = 0;
    const causesCount = {};
    let totalCauses = 0;

    data.forEach(site => {
        total += Number(site?.alerts_with_rca || 0);

        const causes = site?.root_cause_summary || {};

        Object.entries(causes).forEach(([key, value]) => {
            const normalizedKey = normalizeRootCauseKey(key);
            causesCount[normalizedKey] =
                (causesCount[normalizedKey] || 0) + Number(value || 0);
        });
    });

    const causesArray = Object.entries(causesCount).map(([key, value]) => {
        const meta = getCauseMeta(key);

        totalCauses += value;

        return {
            key,
            value,
            ...meta,
        };
    });

    causesArray.forEach(cause => {
        cause.pct = totalCauses
            ? Math.round((cause.value / totalCauses) * 100)
            : 0;
    });

    causesArray.sort((a, b) => b.value - a.value);
    const top = causesArray[0];

    return {
        total,
        topCause: top?.label || 'Other',
        topPct: top?.pct || 0,
        color: top?.color || CAUSE_META.unknown.color,
        icon: top?.icon || <TrendingDown />,
        causes: causesArray,
    };
};


// Main Dashboard Component
const AnalyticsDashboard = () => {
    const [triggers, setTriggers] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [period, setPeriod] = useState('weekly');
    const [topSites, setTopSites] = useState([]);
    const [dateRange, setDateRange] = useState([
        dayjs().startOf("week"),
        dayjs().endOf("week"),
    ]);
    const [overviewMetrics, setOverviewMetrics] = useState({
        newAlerts: 0,
        newAnomalies: 0,
        agreed: 0,
        disagreed: 0,
        severityData: [
            { name: 'Critical', value: 0, color: '#EF5350' },
            { name: 'Warning', value: 0, color: '#FFA726' },
            { name: 'Info', value: 0, color: '#29B6F6' },
        ],
    });
    const [rootCauseData, setRootCauseData] = useState(null);

    const { RangePicker } = DatePicker

    const getMetrics = async (granularity, dateRange) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const subdomain = user?.user_id;
            const { data } = await getAlertMetrics(granularity, dateRange, subdomain);

            const uiSite = mapApiSitesToUISites(data);
            setTopSites(uiSite);
            const rcData = buildRootCauseData(data);
            setRootCauseData(rcData);

            const totals = data.reduce(
                (acc, site) => {
                    acc.newAlerts += Number(site?.alerts_with_rca || 0);
                    acc.newAnomalies += Number(site?.anomalies || 0);
                    acc.agreed += Number(site?.rca_accepted || 0);
                    acc.disagreed += Number(site?.rca_rejected || 0);
                    acc.severityData[0].value += Number(site?.severity_summary?.Critical || 0);
                    acc.severityData[1].value += Number(site?.severity_summary?.high || 0);
                    acc.severityData[2].value += Number(site?.severity_summary?.low || 0);
                    return acc;
                },
                {
                    newAlerts: 0, newAnomalies: 0, agreed: 0, disagreed: 0, severityData: [
                        { name: 'Critical', value: 0, color: '#EF5350' },
                        { name: 'Warning', value: 0, color: '#FFA726' },
                        { name: 'Info', value: 0, color: '#29B6F6' },
                    ]
                }
            );
            setOverviewMetrics(totals);



        } catch (err) {
            console.log(err)
        }
    }
    const fetchTriggers = async () => {
        try {
            const response = await getTriggers();
            setTriggers(response);
        } catch (error) {
            console.log('Error fetching triggers:', error);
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
        getMetrics(period, dateRange)
    }, []);


    const handleDateChange = (values) => {
        if (!values) return;
        setDateRange(values);
        getMetrics(period, values)
    }

    const handleChangePeriod = (e) => {
        const granularity = e.target.value;
        setPeriod(granularity);

        let newRange;

        if (granularity === 'monthly') {
            newRange = [
                dayjs().startOf('month'),
                dayjs().endOf('month')
            ];
        } else if (granularity === 'daily') {
            newRange = [
                dayjs().startOf('day'),
                dayjs().endOf('day')
            ];
        } else {
            newRange = [
                dayjs().startOf('week'),
                dayjs().endOf('week')
            ];
        }

        setDateRange(newRange);
        getMetrics(granularity, newRange); // ✅ correct range
    };


    const activeCount = triggers.filter((t) => t.status === 'Enable').length;
    const InactiveCount = triggers.filter((t) => t.status !== 'Enable').length;
    const alertsWithRca = alerts.filter((a) => a.alert_rca && a.alert_rca[0]).length || 0;
    const anomaliesCount = alerts.filter((a) => !(a.alert_rca && a.alert_rca[0])).length || 0;

    return (
        <ThemeProvider theme={componentTheme}>
            <Box sx={{ minHeight: '100vh' }}>
                <Box>
                    <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        {/* Left side: Avatar + Text */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ bgcolor: '#2196F3', width: 48, height: 48 }}>
                                <DashboardIcon />
                            </Avatar>
                            <Box>
                                <Typography variant="h5" fontWeight="bold">
                                    Analytics Dashboard
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Comprehensive overview of alerts, anomalies & AI performance
                                </Typography>
                            </Box>
                        </Box>

                        {/* Right side: Dropdown */}
                        <Box
                            display="flex"
                            alignItems="center"
                            gap="8px"        // 👈 less gap
                        >
                            {/* <Select
                                size="small"
                                defaultValue="weekly"
                                onChange={handleChangePeriod}
                                sx={{
                                    minWidth: 130,
                                    height: 36,
                                }}
                            >
                                <MenuItem value="weekly">Weekly</MenuItem>
                                <MenuItem value="monthly">Monthly</MenuItem>
                                <MenuItem value="yearly">Yearly</MenuItem>
                                <MenuItem value="daily">Daily</MenuItem>
                            </Select> */}

                            <RangePicker
                                value={dateRange}
                                onChange={(values) => handleDateChange(values)}
                                format="DD MMM YYYY"
                                size="middle"
                                style={{
                                    width: 260,
                                    height: 36,     // 👈 same height as MUI Select
                                }}
                            />
                        </Box>
                    </Box>


                    {/* Overview Section */}
                    <OverviewSection data={overviewMetrics} rootCauseData={rootCauseData?.causes} header={CreateHeader} />

                    {/* Top Sites & Root Cause */}
                    <Box sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },  // Stack on mobile, side-by-side on desktop
                        gap: 2,
                        // alignItems: 'stretch',
                        // my: 4,
                    }}>
                        <TopSites sites={topSites} header={CreateHeader} />
                        <RootCauseOfAlerts data={{ ...rootCauseData, anomaliesCount: overviewMetrics.newAnomalies, triggers: activeCount }} header={CreateHeader} />
                    </Box>

                    {/* Top Row: User Feedback & AI Performance */}
                    <Box sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },  // Stack on mobile, side-by-side on desktop
                        gap: 2,
                        mt: 4,
                    }}>
                        <Box sx={{ flex: 1 }}>
                            <UserFeedbackSummary data={{
                                ...mockData.userFeedback,
                                agreed: overviewMetrics.agreed,
                                disagreed: overviewMetrics.disagreed,
                                total: overviewMetrics.agreed + overviewMetrics.disagreed
                            }} />
                        </Box>

                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <TriggerPerformance activeCount={activeCount} inactiveCount={InactiveCount} alerts={overviewMetrics.newAlerts}/>
                    </Box>
                    {/* <AIPerformanceMetrics data={mockData.aiPerformance} /> */}
                    {/* Trigger Performance Section */}


                </Box>
            </Box>
        </ThemeProvider>
    );
};
export default AnalyticsDashboard;  