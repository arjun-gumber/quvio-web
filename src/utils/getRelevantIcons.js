export const getRelevantIcon = (rootCause) => {
  if (!rootCause) return "warning";

  const rc = rootCause.toLowerCase().trim();

  if (rc.includes("weather")) return "weather";
  if (rc.includes("holiday")) return "holiday";
  if (rc.includes("road") || rc.includes("closure") || rc.includes("block"))
    return "road";
  if (rc.includes("news") || rc.includes("impact"))
    return "news";

  return "warning";
};