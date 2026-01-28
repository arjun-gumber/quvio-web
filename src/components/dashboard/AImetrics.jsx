import React from 'react';
import { Box, Card, CardContent, Typography, Chip, Grid, LinearProgress } from '@mui/material';
import { Speed, TrendingUp, NotificationsActive, Dashboard as DashboardIcon, ShowChart } from '@mui/icons-material';
const AIPerformanceMetrics = ({ data }) => {
    return (
        <Box sx={{ flex: 1, mb: 3 }}>
            <Card sx={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderRadius: 3, border: "1px solid #e6f0fa" }}>
                <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Speed sx={{ color: '#2196F3', fontSize: 22 }} />
                            <Typography variant="h6" fontWeight="bold" sx={{ fontSize: '1.1rem' }}>
                                AI Performance Metrics (WIP)
                            </Typography>
                        </Box>
                        <Chip
                            label={data.weeklyChange}
                            size="small"
                            icon={<TrendingUp sx={{ fontSize: 16 }} />}
                            sx={{
                                bgcolor: '#E8F5E9',
                                color: '#4CAF50',
                                fontWeight: 'bold',
                                '& .MuiChip-icon': { color: '#4CAF50' }
                            }}
                        />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, fontSize: '0.85rem' }}>
                        LLM analysis & prediction accuracy
                    </Typography>

                    <Grid container spacing={2} sx={{ mb: 3 }}>
                        <Grid item xs={6}>
                            <Box sx={{ bgcolor: '#F5F5F5', p: 2, borderRadius: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                    <NotificationsActive sx={{ color: '#2196F3', fontSize: 20 }} />
                                    <Typography variant="h5" fontWeight="bold">{data.alertsScanned.toLocaleString()}</Typography>
                                </Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                    Alerts Scanned
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6}>
                            <Box sx={{ bgcolor: '#F5F5F5', p: 2, borderRadius: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                    <DashboardIcon sx={{ color: '#2196F3', fontSize: 20 }} />
                                    <Typography variant="h5" fontWeight="bold">{data.llmRequests}</Typography>
                                </Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                    LLM Requests/Day
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6}>
                            <Box sx={{ bgcolor: '#F5F5F5', p: 2, borderRadius: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                    <ShowChart sx={{ color: '#FFA726', fontSize: 20 }} />
                                    <Typography variant="h5" fontWeight="bold">{data.tokensGenerated}</Typography>
                                </Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                    Tokens Generated
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6}>
                            <Box sx={{ bgcolor: '#F5F5F5', p: 2, borderRadius: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                    <Speed sx={{ color: '#66BB6A', fontSize: 20 }} />
                                    <Typography variant="h5" fontWeight="bold">{data.avgResponseTime}</Typography>
                                </Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                    Avg Response Time
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>

                    <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2, fontSize: '0.8rem', letterSpacing: 0.5 }}>
                        MODEL PERFORMANCE
                    </Typography>

                    {Object.entries(data.modelPerformance).map(([key, value]) => (
                        <Box key={key} sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                <Typography variant="body2" sx={{ fontSize: '0.9rem' }}>
                                    {key === 'f1Score' ? 'F1 Score' : key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                </Typography>
                                <Typography variant="body2" fontWeight="bold">{value}%</Typography>
                            </Box>
                            <LinearProgress
                                variant="determinate"
                                value={value}
                                sx={{
                                    height: 6,
                                    borderRadius: 1,
                                    bgcolor: '#E0E0E0',
                                    '& .MuiLinearProgress-bar': { bgcolor: '#2196F3', borderRadius: 1 },
                                }}
                            />
                        </Box>
                    ))}

                    <Typography variant="subtitle2" fontWeight="bold" sx={{ mt: 3, mb: 2, fontSize: '0.8rem', letterSpacing: 0.5 }}>
                        LLM USAGE BY SITE
                    </Typography>

                    {data.usageBySite.map((site, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                            <Typography variant="body2" sx={{ fontSize: '0.9rem' }}>{site.site}</Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Typography variant="body2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                                    {site.requests} req/day
                                </Typography>
                                <Chip
                                    label={`${site.accuracy}%`}
                                    size="small"
                                    sx={{
                                        bgcolor: site.accuracy >= 90 ? '#E8F5E9' : '#FFF3E0',
                                        color: site.accuracy >= 90 ? '#4CAF50' : '#FF9800',
                                        fontWeight: 'bold',
                                        minWidth: 50,
                                        height: 24,
                                    }}
                                />
                            </Box>
                        </Box>
                    ))}
                </CardContent>
            </Card>
        </Box>
    );
};
export default AIPerformanceMetrics;    