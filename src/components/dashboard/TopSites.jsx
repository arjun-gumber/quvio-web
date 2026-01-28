import React, { useMemo, useState } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Avatar,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Select,
    MenuItem,
    Divider,
    IconButton,
    Paper,
    Grid,
} from '@mui/material';

import {
    LocationOn,
    TrendingUp,
    TrendingDown,
    SwapVert,
    ArrowBack,
    Warning,
    CheckCircle,
    InfoOutlined,
    WbSunny,
    Opacity,
    Campaign,
    MoreHoriz,
    Insights as InsightsIcon,
    LightbulbOutlined as LightbulbOutlinedIcon,
    TrendingDownSharp,
} from '@mui/icons-material';

const COLORS = {
    weather: '#FFA726',
    rain: '#29B6F6',
    campaign: '#66BB6A',
    other: '#9E9E9E',
};

const TopSites = ({ sites, header: CreateHeader }) => {
    const [view, setView] = useState('list'); // list | detail
    const [viewMode, setViewMode] = useState('top3');
    const [sort, setSort] = useState({ key: 'alerts', dir: 'desc' });
    const [selectedSite, setSelectedSite] = useState(null);


    console.log('select', sites)

    /* ---------------- SORTING ---------------- */
    const sortedSites = useMemo(() => {
        const arr = [...sites];
        arr.sort((a, b) => {
            let aVal, bVal;
            if (sort.key === 'alerts') {
                aVal = a.alerts.total;
                bVal = b.alerts.total;
            } else if (sort.key === 'anomalies') {
                aVal = a.anomalies.total;
                bVal = b.anomalies.total;
            } else {
                aVal = parseFloat(a.trend);
                bVal = parseFloat(b.trend);
            }
            return sort.dir === 'asc' ? aVal - bVal : bVal - aVal;
        });
        return arr;
    }, [sites, sort]);

    const displaySites =
        viewMode === 'top3' ? sortedSites.slice(0, 3) : sortedSites;

    const toggleSort = (key) => {
        setSort((prev) => ({
            key,
            dir: prev.key === key && prev.dir === 'desc' ? 'asc' : 'desc',
        }));
    };

    const getSeverity = (trend) => {
        const v = Math.abs(parseFloat(trend));
        if (v >= 10) return 'high';
        if (v >= 5) return 'medium';
        return 'low';
    };

    const SeverityIcon = ({ level }) => {
        if (level === 'Critical') return <Warning sx={{ color: '#F44336' }} />;
        if (level === 'high') return <InfoOutlined sx={{ color: '#FFA726' }} />;
        return <CheckCircle sx={{ color: '#4CAF50' }} />;
    };

    //    DETAIL VIEW (FULL DEEP ANALYSIS)
    if (view === 'detail' && selectedSite) {
        const total =
            selectedSite.weather +
            selectedSite.rain +
            selectedSite.campaign +
            selectedSite.other;

        const pct = (v) => ((v / total) * 100).toFixed(1);
        const severity = selectedSite.insights.severity;


        return (
            <Box sx={{ flex: 1, mb: 3 }}>
                <CreateHeader title={'Site Analytics'} IconName={TrendingUp} />
                <Card sx={{ borderRadius: 3, border: '1px solid #e6f0fa' }}>
                    <CardContent sx={{ p: 3 }}>
                        {/* Back Button */}
                        <Box
                            sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}
                        >
                            <IconButton
                                size="small"
                                onClick={() => {
                                    setView('list');
                                    setSelectedSite(null);
                                }}
                            >
                                <ArrowBack />
                            </IconButton>
                            <Typography fontWeight={600}>Back to Sites</Typography>
                        </Box>

                        {/* Header with KPIs in one row */}
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 2,
                                mb: 3,
                                pb: 2,
                                borderBottom: '1px solid #e0e0e0'
                            }}
                        >
                            {/* Left: Site Info */}
                            <Box>
                                <Typography variant="h5" fontWeight={600}>
                                    {selectedSite.name}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <LocationOn sx={{ fontSize: 16, color: '#999' }} />
                                    <Typography variant="body2" color="text.secondary">
                                        {selectedSite.location}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Right: KPIs */}
                            <Box sx={{ display: 'flex', gap: 3 }}>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography fontSize="1.8rem" fontWeight={700} sx={{ color: '#2196F3', lineHeight: 1 }}>
                                        {selectedSite.alerts.total}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                        Alerts
                                    </Typography>
                                </Box>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography fontSize="1.8rem" fontWeight={700} sx={{ color: '#FFA726', lineHeight: 1 }}>
                                        {selectedSite.anomalies.total}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                        Anomalies
                                    </Typography>
                                </Box>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography fontSize="1.8rem" fontWeight={700} sx={{ color: '#4CAF50', lineHeight: 1 }}>
                                        {selectedSite.carCount || 0}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                        Car Wash Count
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>

                        {/* Root Cause Bar */}
                        <Typography fontWeight={600} sx={{ mb: 1.5 }}>
                            Alert Breakdown by Root Cause
                        </Typography>

                        <Box
                            sx={{
                                display: 'flex',
                                height: 36,
                                borderRadius: 2,
                                overflow: 'hidden',
                                mb: 2,
                            }}
                        >
                            {['weather', 'rain', 'campaign', 'other'].map((k) => (
                                <Box
                                    key={k}
                                    sx={{
                                        width: `${pct(selectedSite[k])}%`,
                                        bgcolor: COLORS[k],
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    {pct(selectedSite[k]) > 10 && (
                                        <Typography fontWeight={600} color="white">
                                            {selectedSite[k]}
                                        </Typography>
                                    )}
                                </Box>
                            ))}
                        </Box>

                        <Grid container spacing={2} sx={{ mb: 3 }}>
                            {[
                                ['Weather', selectedSite.weather, COLORS.weather, <WbSunny />],
                                ['Rain', selectedSite.rain, COLORS.rain, <Opacity />],
                                ['Campaign', selectedSite.campaign, COLORS.campaign, <Campaign />],
                                ['Other', selectedSite.other, COLORS.other, <MoreHoriz />],
                            ].map(([label, val, color, icon]) => (
                                <Grid item xs={6} sm={3} key={label}>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        {React.cloneElement(icon, { sx: { color } })}
                                        <Box>
                                            <Typography fontWeight={600}>
                                                {label}: {val}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {pct(val)}%
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>

                        <Divider sx={{ mb: 3 }} />

                        {/* Insights */}
                        <Grid container spacing={2}>
                            {/* <Grid item xs={12} md={6}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 2.5,
                                        bgcolor: '#FFF7ED',
                                        borderLeft: '4px solid #FB8C00',
                                        borderRadius: 2,
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                                        <InsightsIcon sx={{ color: '#FB8C00', fontSize: 20 }} />
                                        <Typography variant="subtitle2" fontWeight={600}>
                                            Why did it {selectedSite.trend.startsWith('+') ? 'increase' : 'decrease'}? (WIP)
                                        </Typography>
                                    </Box>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ lineHeight: 1.6 }}
                                    >
                                        {selectedSite.insights.recentChange}
                                    </Typography>
                                </Paper>
                            </Grid> */}

                            {/* SEVERITY */}
                            <Grid item xs={12} md={6}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 2.5,
                                        bgcolor: '#F8FAFC',
                                        borderLeft: `4px solid ${severity === 'Critical'
                                            ? '#EF4444'
                                            : severity === 'high'
                                                ? '#FB8C00'
                                                : '#22C55E'
                                            }`,
                                        borderRadius: 2,
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                                        <SeverityIcon level={severity} />
                                        <Typography variant="subtitle2" fontWeight={600}>
                                            How bad is it?
                                        </Typography>
                                    </Box>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ lineHeight: 1.6 }}
                                    >
                                        <Typography
                                            component="span"
                                            fontWeight={600}
                                            sx={{
                                                color:
                                                    severity === 'Critical'
                                                        ? '#EF4444'
                                                        : severity === 'high'
                                                            ? '#FB8C00'
                                                            : '#22C55E',
                                            }}
                                        >
                                            {severity.toUpperCase()} severity
                                        </Typography>{' '}
                                        — Primary cause: {selectedSite.insights.primaryCause}
                                    </Typography>
                                </Paper>
                            </Grid>

                            {/* ACTION */}
                            {/* <Grid item xs={12}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 2.5,
                                        bgcolor: '#EFF6FF',
                                        borderLeft: '4px solid #2563EB',
                                        borderRadius: 2,
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                                        <LightbulbOutlinedIcon sx={{ color: '#2563EB', fontSize: 20 }} />
                                        <Typography variant="subtitle2" fontWeight={600}>
                                            What should I do next? (WIP)
                                        </Typography>
                                    </Box>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ lineHeight: 1.6 }}
                                    >
                                        {selectedSite.insights.recommendation}
                                    </Typography>
                                </Paper>
                            </Grid> */}
                        </Grid>
                    </CardContent>
                </Card>
            </Box>
        );
    }

    /* ======================================================
       LIST VIEW
       ====================================================== */
    return (
        <Box sx={{ flex: 1 }}>
            <CreateHeader title={'Site Analytics'} IconName={TrendingUp} />
            <Card sx={{ borderRadius: 3, border: '1px solid #e6f0fa' }}>
                <CardContent sx={{ p: 3 }}>
                    {/* Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography fontWeight={600}>Top Sites</Typography>
                        <Select
                            size="small"
                            value={viewMode}
                            onChange={(e) => setViewMode(e.target.value)}
                        >
                            <MenuItem value="top3">Top 3</MenuItem>
                            <MenuItem value="all">All Sites</MenuItem>
                        </Select>
                    </Box>

                    {/* Table */}
                    <TableContainer sx={{ maxHeight: 340 }}>
                        <Table stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell>SITE</TableCell>
                                    {['alerts', 'anomalies'].map((k) => (
                                        <TableCell align="center" key={k}>
                                            {k.toUpperCase()}
                                            <IconButton size="small" onClick={() => toggleSort(k)}>
                                                <SwapVert fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>

                            {displaySites.length ? <TableBody>
                                {displaySites.map((site, i) => (
                                    <TableRow
                                        key={site.name}
                                        hover
                                        sx={{ cursor: 'pointer' }}
                                        onClick={() => {
                                            setSelectedSite(site);
                                            setView('detail');
                                        }}
                                    >
                                        <TableCell>
                                            <Box sx={{ display: 'flex', gap: 1.5 }}>
                                                <Avatar sx={{ bgcolor: '#E3F2FD', color: '#2196F3' }}>
                                                    {i + 1}
                                                </Avatar>
                                                <Box>
                                                    <Typography fontWeight={600}>
                                                        {site.name}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {site.location}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </TableCell>

                                        <TableCell align="center">
                                            <Typography fontWeight={600} color="primary">
                                                {site.alerts.total}
                                            </Typography>
                                        </TableCell>

                                        <TableCell align="center">
                                            <Typography fontWeight={600} sx={{ color: '#FFA726' }}>
                                                {site.anomalies.total}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody> :
                                <TableBody>
                                    <TableRow>
                                        <TableCell colSpan={3} align="center">
                                            <Typography
                                                variant="body1"
                                                color="text.secondary"
                                                sx={{ py: 4, minHeight: 340,}}
                                            >
                                                No sites available
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>}


                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </Box>
    );
};

export default TopSites;
