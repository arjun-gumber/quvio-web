import React from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Chip,
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    ThumbUp,
    ThumbDown,
    AccessTime,
} from '@mui/icons-material';

const UserFeedbackSummary = ({ data }) => {
    const agreedPercent = (data.agreed / data.total) * 100;
    const disagreedPercent = (data.disagreed / data.total) * 100;

    return (
        <Box sx={{ flex: 1, mb: 3 }}>
            <Card sx={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderRadius: 3, border: "1px solid #e6f0fa" }}>
                <CardContent sx={{ p: 3 }}>
                    {/* Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <DashboardIcon sx={{ color: '#2196F3', fontSize: 22 }} />
                            <Typography fontWeight="bold" sx={{ fontSize: '1.05rem' }}>
                                User Feedback Summary
                            </Typography>
                        </Box>

                        <Chip
                            label={`${data.total} total`}
                            size="small"
                            sx={{
                                bgcolor: '#F1F5F9',
                                fontWeight: 600,
                                fontSize: '0.75rem',
                            }}
                        />
                    </Box>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2.5, fontSize: '0.85rem' }}
                    >
                        Root cause corrections provided by users
                    </Typography>

                    {/* Stats Row (ONLY AGREE & DISAGREE) */}
                    <Box sx={{ display: 'flex', gap: 3, mb: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                            <ThumbUp sx={{ fontSize: 18, color: '#22C55E' }} />
                            <Typography fontWeight="bold">{data.agreed}</Typography>
                            <Typography variant="body2" color="text.secondary">
                                agreed
                            </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                            <ThumbDown sx={{ fontSize: 18, color: '#EF4444' }} />
                            <Typography fontWeight="bold">{data.disagreed}</Typography>
                            <Typography variant="body2" color="text.secondary">
                                disagreed
                            </Typography>
                        </Box>
                    </Box>

                    {/* Progress Bar (Green + Red only) */}
                    <Box
                        sx={{
                            display: 'flex',
                            height: 8,
                            borderRadius: 1,
                            overflow: 'hidden',
                            mb: 3,
                            bgcolor: '#E5E7EB',
                        }}
                    >
                        <Box sx={{ width: `${agreedPercent}%`, bgcolor: '#22C55E' }} />
                        <Box sx={{ width: `${disagreedPercent}%`, bgcolor: '#EF4444' }} />
                    </Box>

                    {/* Recent Feedback */}
                    {/* <Typography
                        variant="subtitle2"
                        sx={{
                            mb: 1.5,
                            fontSize: '0.8rem',
                            letterSpacing: 0.5,
                            color: '#64748B',
                        }}
                    >
                        RECENT FEEDBACK (WIP)
                    </Typography> */}

                    {/* Scrollable List */}
                    {/* <Box
                        sx={{
                            maxHeight: 260,
                            overflowY: 'auto',
                            pr: 1,
                        }}
                    >
                        {data.recentFeedback.map((feedback, index) => (
                            <Box
                                key={index}
                                sx={{
                                    bgcolor: '#F8FAFC',
                                    borderRadius: 2,
                                    p: 1.5,
                                    mb: 1.5,
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Typography fontWeight="bold" sx={{ fontSize: '0.9rem' }}>
                                            {feedback.user}
                                        </Typography>

                                        <Chip
                                            label={feedback.status}
                                            size="small"
                                            sx={{
                                                bgcolor:
                                                    feedback.status === 'Disagreed'
                                                        ? '#FEE2E2'
                                                        : '#DCFCE7',
                                                color:
                                                    feedback.status === 'Disagreed'
                                                        ? '#EF4444'
                                                        : '#22C55E',
                                                fontWeight: 600,
                                                fontSize: '0.7rem',
                                                height: 22,
                                            }}
                                        />
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        <AccessTime sx={{ fontSize: 14, color: '#94A3B8' }} />
                                        <Typography variant="caption" color="text.secondary">
                                            {feedback.time}
                                        </Typography>
                                    </Box>
                                </Box>

                                <Typography sx={{ fontSize: '0.88rem', mb: 0.5 }}>
                                    {feedback.message}
                                </Typography>

                                {feedback.link && (
                                    <Typography sx={{ fontSize: '0.85rem', color: '#2563EB' }}>
                                        → "{feedback.link}"
                                    </Typography>
                                )}
                            </Box>
                        ))}
                    </Box> */}
                </CardContent>
            </Card>
        </Box>
    );
};

export default UserFeedbackSummary;
