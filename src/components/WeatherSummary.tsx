import { Card, CardContent, Typography } from "@mui/material";
import {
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
  Tooltip
} from "chart.js";
import crosshairPlugin from "chartjs-plugin-crosshair";
import React, { useEffect, useState } from "react";
import { SafeLineChart } from "../utils/SafeLint";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  crosshairPlugin
);

interface WeatherData {
  Date: string;
  temp_avg: number;
  precipitation: number;
  snow: number;
  avg_wind_speed: number;
  condition: string;
}

interface WeatherChartProps {
  data: WeatherData[];
}

const formatLabel = (dateStr: string, frequency: string) => {
  const date = new Date(dateStr);

  if (frequency === "Daily") {
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      hour12: true,
    });
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

const normalizeDateKey = (dateStr: string, frequency: string) => {
  const d = new Date(dateStr);

  if (frequency === "Daily") {
    return d.toISOString().slice(0, 13); // YYYY-MM-DDTHH
  }

  // Weekly
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
};

const WeatherChart: React.FC<WeatherChartProps> = ({ data, trends, frequency }) => {
  const labels = data.map(d => formatLabel(d.Date, frequency));
  console.log('WeatherChart render with data:', data, "labels", labels, "trends", trends, "frequency", frequency);
  const netCarDataSorted = trends.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const carCountArray = data.map(d => {
    const match = netCarDataSorted.find(
      c => normalizeDateKey(frequency === 'Daily' ? c.hour : c.date, frequency) === normalizeDateKey(d.Date, frequency));
    return match ? match.netcarcount : null;
  });
console.log("trend data:", netCarDataSorted, "carCountArray:", carCountArray, "data :", data);
  const chartData = {
    labels,
    datasets: [
      // --------- Temperature Lines ----------
      {
        type: "line",
        label: "Avg Temp (°F)",
        data: data.map((d) => d.temp_avg),
        borderColor: "#4BC0C0",
        backgroundColor: "rgba(75,192,192,0.3)",
        tension: 0.3,
        pointRadius: 5,
        fill: false
      },


      // --------- Precipitation Bar ----------
      {
        type: "bar",
        label: "Rain (inches)",
        data: data.map((d) => d.precipitation),
        backgroundColor: "rgba(0, 123, 255, 0.4)",
        borderColor: "#007BFF",
        borderWidth: 1,
        yAxisID: "rain"
      },

      // --------- Snow Bar ----------
      {
        type: "bar",
        label: "Snow (inches)",
        data: data.map((d) => d.snow),
        backgroundColor: "rgba(150,150,150,0.5)",
        borderColor: "#666",
        borderWidth: 1,
        yAxisID: "rain"
      },

      // --------- Wind Speed Line ----------
      {
        type: "line",
        label: "Wind Speed (mph)",
        data: data.map((d) => d.avg_wind_speed),
        borderColor: "#FFA500",
        backgroundColor: "rgba(255,165,0,0.3)",
        tension: 0.3,
        pointRadius: 4,
        yAxisID: "wind",
        fill: false
      },
      {
        type: "line",
        label: "Net Car Count",
        data: carCountArray,
        borderColor: "#2196f3",
        backgroundColor: "rgba(156,39,176,0.2)",
        tension: 0.3,
        pointRadius: 4,
        yAxisID: "carcount",
        fill: false
      }
    ]
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "nearest", intersect: false },
    scales: {
      // ------------ Temperature Scale -------------
      y: {
        min: -20,
        max: 120,
        title: { display: true, text: "Temperature (°F)" },
        ticks: { stepSize: 20 }
      },

      // ------------ Rain + Snow Scale -------------
      rain: {
        position: "left",
        min: 0,
        max: 5,
        title: { display: true, text: "Rain / Snow (inches)" },
        ticks: { stepSize: 0.5 }
      },

      // ------------ Wind Speed Scale -------------
      wind: {
        position: "left",
        min: 0,
        max: 60,
        title: { display: true, text: "Wind Speed (mph)" },
        grid: { drawOnChartArea: false },
        ticks: { stepSize: 10 }
      },
      carcount: {
        position: "left",
        min: 0,
        max: frequency === 'Daily' ? 50: 500,
        title: { display: true, text: "Net Car Count" },
        grid: { drawOnChartArea: false },
      }
    },
    plugins: {
      legend: { position: "top" },
      tooltip: {
        callbacks: {
          title: (ctx: any) => {
            const d = data[ctx[0].dataIndex];
            return `${formatLabel(d.Date, frequency)} • ${d.condition}`;
          }
        }
      },
      crosshair: {
        line: { color: "#888", width: 1 },
        sync: false,
        zoom: { enabled: false }
      }
    }
  };

  const [chartKey, setChartKey] = useState(Math.random());

  useEffect(() => {
    // Force remount whenever data changes
    setChartKey(Math.random());
  }, [data]);

  return (
    <Card sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        Weather Dashboard
      </Typography>

      <CardContent sx={{ height: 450 }}>
        <SafeLineChart key={chartKey} data={chartData} options={options} />
        <div id="weather" style={{ display: "none" }}>
          {JSON.stringify(data)}
        </div>
      </CardContent>
    </Card>
  );
};

export default WeatherChart;
