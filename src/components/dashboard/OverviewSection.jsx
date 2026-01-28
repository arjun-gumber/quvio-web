import {
    Box,
    Card,
    CardContent,
    Typography,
    Avatar,
    Paper,
    Grid,
    Divider,
} from '@mui/material';
import {
    Notifications,
    ShowChart,
    TrendingUp,
} from '@mui/icons-material';
import DonutChart from './DonutChart';

// Overview Section
const OverviewSection = ({ data, rootCauseData = [], header: CreateHeader }) => {

    let alertsVsAnomaliesData = [
        { name: 'With RCA', color: '#29B6F6' },
        { name: 'Without RCA', color: '#FFA726' },
    ];

    alertsVsAnomaliesData[0].value = data.newAlerts;
    alertsVsAnomaliesData[1].value = data.newAnomalies;
    const alertsTotal = alertsVsAnomaliesData[0].value + alertsVsAnomaliesData[1].value;

    // const severityTotal = data?.severityData?.reduce((sum, item) => sum + item.value, 0);
    const severityTotal = alertsTotal;

    const updatedSeverityData = data.severityData.map((item, index) =>
        index === 0
            ? { ...item, value: alertsTotal }
            : item
    );

    let rootCauseTotal = 0;

    rootCauseData = rootCauseData.map(item => {
        rootCauseTotal += item.value;
        return {
            name: item.label,
            value: item.value,
            color: item.color,
        };
    })

    return (
        <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                <Paper
                    elevation={0}
                    sx={{
                        flex: 1,
                        p: 2.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        bgcolor: '#E3F2FD',
                        borderRadius: 2
                    }}
                >
                    <Avatar sx={{ bgcolor: '#2196F3', width: 48, height: 48 }}>
                        <Notifications />
                    </Avatar>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, letterSpacing: 0.5 }}>
                            NEW ALERTS(WITH RCA) DETECTED
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">{data.newAlerts}</Typography>
                    </Box>
                </Paper>
                <Paper
                    elevation={0}
                    sx={{
                        flex: 1,
                        p: 2.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        bgcolor: '#FFF3E0',
                        borderRadius: 2
                    }}
                >
                    <Avatar sx={{ bgcolor: '#FFA726', width: 48, height: 48 }}>
                        <ShowChart />
                    </Avatar>
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, letterSpacing: 0.5 }}>
                            NEW ALERTS(WITHOUT RCA) DETECTED
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">{data.newAnomalies}</Typography>
                    </Box>
                </Paper>
            </Box>

            <CreateHeader title={'Overview Metrics'} IconName={TrendingUp} />

            <Box sx={{ mb: 2.5, width: '100%' }}>
                <Grid
                    container
                    spacing={2}
                >
                    <Grid size={{ xs: 12, md: 4 }}>
                        <DonutWithLegend
                            title="ALERTS"
                            data={alertsVsAnomaliesData}
                            total={alertsTotal}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <DonutWithLegend
                            title="ROOT CAUSE TYPE"
                            data={rootCauseData}
                            total={rootCauseTotal}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <DonutWithLegend
                            title="SEVERITY DISTRIBUTION"
                            data={updatedSeverityData}
                            total={severityTotal}
                        />
                    </Grid>
                </Grid>
            </Box>


        </Box>
    );
};
const DonutWithLegend = ({ title, data, total }) => {
    return (
        <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)', height: '100%' }}>
            <CardContent sx={{ p: 2, height: '100%' }}>
                <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    align="center"
                    sx={{ mb: 2, fontWeight: 600, letterSpacing: 0.5 }}
                >
                    {title}
                </Typography>

                <Box
                    sx={{
                        display: 'flex',
                        gap: 6,
                        alignItems: 'center',
                        width: '100%',
                        height: '100%',
                    }}
                >
                    {/* Donut — FLEXIBLE */}
                    <Box
                        sx={{
                            flex: 0.45,
                            minWidth: 150,
                            height: 200, // ✅ REQUIRED for ResponsiveContainer
                        }}
                    >
                        <DonutChart
                            data={data}
                            colors={data.map(d => d.color)}
                            centerText={total}
                        />
                    </Box>

                    {/* Legend */}
                    <Box
                        sx={{
                            flex: 0.55,
                            minWidth: 0,
                        }}
                    >
                        {total > 0 ? (
                            data.map((item) => {
                                const pct = ((item.value / total) * 100).toFixed(1);

                                return (
                                    <Box
                                        key={item.name}
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            mb: 1.2,
                                            width: '100%',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Box
                                                sx={{
                                                    width: 10,
                                                    height: 10,
                                                    borderRadius: '50%',
                                                    bgcolor: item.color,
                                                }}
                                            />
                                            <Typography variant="body2">{item.name}</Typography>
                                        </Box>

                                        <Typography variant="body2" fontWeight={600}>
                                            {item.value}
                                            <Typography
                                                component="span"
                                                variant="caption"
                                                color="text.secondary"
                                                sx={{ ml: 0.5 }}
                                            >
                                                ({pct}%)
                                            </Typography>
                                        </Typography>
                                    </Box>
                                );
                            })
                        ) : (
                            <Box
                                sx={{
                                    textAlign: 'center',
                                    py: 3,
                                    color: 'text.secondary',
                                }}
                            >
                                <Typography variant="body2">
                                    No breakdown available
                                </Typography>
                            </Box>
                        )}

                        {total > 0 && (
                            <>
                                <Divider sx={{ my: 1.5 }} />

                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        width: '100%',
                                    }}
                                >
                                    <Typography variant="body2" color="text.secondary">
                                        Total
                                    </Typography>
                                    <Typography variant="body2" fontWeight={700}>
                                        {total}
                                    </Typography>
                                </Box>
                            </>)}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};
export default OverviewSection;