import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Box, Typography } from '@mui/material';

const DonutChart = ({ data, colors, centerText, centerSubtext }) => {
  const hasData = data?.some(d => d.value > 0);

  // fallback data to draw grey donut
  const emptyData = [{ name: 'No data', value: 1 }];

  return (
    <Box sx={{ position: 'relative', width: 200, height: 200, mx: 'auto' }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={hasData ? data : emptyData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
          >
            {(hasData ? data : emptyData).map((_, index) => (
              <Cell
                key={index}
                fill={hasData ? colors[index % colors.length] : '#D1D5DB'}  
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      {/* Center text */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
        }}
      >
        {hasData ? (
          <>
            <Typography variant="h4" fontWeight="bold">
              {centerText}
            </Typography>
            {centerSubtext && (
              <Typography variant="caption" color="text.secondary">
                {centerSubtext}
              </Typography>
            )}
          </>
        ) : (
          <>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontWeight: 500 }}
            >
              No data
            </Typography>
          </>
        )}
      </Box>
    </Box>
  );
};

export default DonutChart;  