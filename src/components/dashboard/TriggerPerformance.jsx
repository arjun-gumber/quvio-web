import {
    Box,
    Card,
    CardContent,
    Typography,
    Avatar,
    Grid,
    Stack,
    Chip,
} from '@mui/material';
import {
    FlashOn as FlashOnIcon,
    TrendingDown,
    TrendingUp,
    ErrorOutline as ErrorOutlineIcon,

} from '@mui/icons-material';

function MetricCard({ title, value, chip, color, bg, icon }) {
    return (
        <Box
            sx={{
                border: "1px solid #e6f0fa",
                borderRadius: 3,
                p: 2,
                height: "100%",
            }}
        >
            <Stack spacing={1}>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Avatar
                        sx={{
                            bgcolor: bg,
                            color: color,
                            width: 32,
                            height: 32,
                        }}
                    >
                        {icon}
                    </Avatar>

                    <Typography fontWeight={500}>{title}</Typography>
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center">
                    <Typography
                        variant="h5"
                        fontWeight={700}
                        sx={{ color }}
                    >
                        {value}
                    </Typography>

                    {chip && (
                        <Chip
                            label={chip}
                            size="small"
                            sx={{
                                bgcolor: "#f1f5f9",
                                fontWeight: 500,
                            }}
                        />
                    )}
                </Stack>
            </Stack>
        </Box>
    );
}

const TriggerPerformance = ({ activeCount, inactiveCount, alerts }) => {
    return (
        <Card
            sx={{
                borderRadius: 3,
                border: "1px solid #e6f0fa",
                // backgroundColor: "#ffffff",
                mb: 3,
            }}
        >
            <CardContent sx={{ p: 3 }}>
                {/* Header */}
                <Stack direction="row" spacing={1.5} alignItems="center" mb={2.5}>
                    <Avatar
                        sx={{
                            bgcolor: "#e3f2fd",
                            color: "#1e88e5",
                            width: 40,
                            height: 40,
                        }}
                    >
                        <FlashOnIcon />
                    </Avatar>

                    <Box>
                        <Typography fontWeight={600}>
                            Trigger Performance
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            <b>{activeCount}</b> Active Triggers monitoring your sites
                        </Typography>
                    </Box>
                </Stack>

                {/* Cards */}
                <Grid container spacing={2}>
                    {/* Drop Detection */}
                    <Grid item xs={12} md={4}>
                        <MetricCard
                            title="Drop Detection (WIP)"
                            value={activeCount}
                            chip={`${alerts} alerts`}
                            color="#ef4444"
                            bg="#fee2e2"
                            icon={<TrendingDown />}
                        />
                    </Grid>

                    {/* Increase Detection */}
                    {/* <Grid item xs={12} md={4}>
                        <MetricCard
                            title="Increase Detection (WIP)"
                            value={17}
                            chip="324 alerts"
                            color="#22c55e"
                            bg="#dcfce7"
                            icon={<TrendingUp />}
                        />
                    </Grid> */}

                    {/* Inactive */}
                    <Grid item xs={12} md={4}>
                        <MetricCard
                            title="Inactive"
                            value={inactiveCount}
                            color="#f59e0b"
                            bg="#fef3c7"
                            icon={<ErrorOutlineIcon />}
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
}
export default TriggerPerformance;