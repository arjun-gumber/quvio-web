export function formatDateRange(dateRange) {
  if (!dateRange || typeof dateRange !== "string") return "Not Found";

  // Split by ISO date boundaries (each 24-char timestamp)
  const startStr = dateRange.slice(0, 24);
  const endStr = dateRange.slice(24);

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const formatDate = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    console.log("Formatting date:", isoString, "Date->", date);
    const monthName = monthNames[date.getUTCMonth()];
    const day = date.getUTCDate();
    const year = date.getUTCFullYear();
    return `${monthName} ${day}, ${year}`;
  };

  const formattedStart = formatDate(startStr);
  const formattedEnd = formatDate(endStr);

  return (formattedStart != formattedEnd) ? `${formattedStart} - ${formattedEnd}` : formattedStart;
}
