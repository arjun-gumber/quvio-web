import axios from 'axios';

const API_URL = import.meta.env.VITE_NODE_API_URL

const getDateRange = (granularity) => {
  const today = new Date();
  let from, to;

  to = today.toISOString().split("T")[0]; // always today

  if (granularity === "weekly") {
    // get start of the current week (assuming week starts on Monday)
    const day = today.getDay(); // 0=Sunday, 1=Monday...
    const diff = day === 0 ? 6 : day - 1; // if Sunday, go back 6 days
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - diff);
    from = startOfWeek.toISOString().split("T")[0];
  } else if (granularity === "monthly") {
    // start of the current month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    from = startOfMonth.toISOString().split("T")[0];
  } else if (granularity === "yearly") {
    // start of the current year
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    from = startOfYear.toISOString().split("T")[0];
  } else {
    // default fallback: last 30 days
    const last30 = new Date(today);
    last30.setDate(today.getDate() - 30);
    from = last30.toISOString().split("T")[0];
  }

  return { from, to };
};

export const getAlertMetrics = async (granularity, dateRange, subdomain) => {
  let { from, to } = getDateRange(granularity);

  if (dateRange) {
    from =  dateRange[0].format("YYYY-MM-DD")
    to =  dateRange[1].format("YYYY-MM-DD")

     console.log(from)
  }

  console.log(from)

  const res = await axios.get(
    `${API_URL}/dashboard/metrics?granularity=${granularity}&subdomain=${subdomain}&from=${from}&to=${to}`
  );

  return res.data;
};

