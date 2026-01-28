import { Chart } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { useRef, useEffect } from 'react';

interface SafeChartProps {
  data: any;
  options: any;
}

export const SafeLineChart: React.FC<SafeChartProps> = ({ data, options }) => {
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, []);

  return <Line ref={chartRef} data={data} options={options} />;
};

export const SafeBarChart: React.FC<SafeChartProps> = ({ data, options }) => {
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, []);

  data.datasets[0].backgroundColor = '#2196f3';

  return <Bar ref={chartRef} data={data} options={options} />;
};