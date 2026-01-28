import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField
} from "@mui/material";
import dayjs from "dayjs";
import { useState } from "react";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";

export default function DeleteAlertsDialog({ open, onClose, onSubmit }) {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [siteID, setSiteID] = useState("");

  const formatDate = (date) =>
    dayjs(date).format("YYYY-MM-DD") + " 00:00:00";

  const handleSubmit = () => {
    if (!startDate || !endDate) return;

  const user = localStorage.getItem("user");
  const user_id = user ? JSON.parse(user).user_id : null;
    const payload = {
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
      site_id: siteID,
      subdomain: user_id
    };

    onSubmit(payload);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Delete Alerts</DialogTitle>

      <DialogContent dividers>
        {/* Start Date Calendar */}
        <DatePicker
          label="Start Date"
          value={startDate}
          onChange={(newValue) => setStartDate(newValue)}
          sx={{ mt: 2, width: "100%" }}
        />

        {/* End Date Calendar */}
        <DatePicker
          label="End Date"
          value={endDate}
          onChange={(newValue) => setEndDate(newValue)}
          sx={{ mt: 2, width: "100%" }}
        />


        <TextField
        label={"Site Id"}
        value={siteID}
        onChange={(e) => setSiteID(e.target.value)}
          sx={{ mt: 2, width: "100%" }}
        />

      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button variant="contained" sx={{color:"white"}} color="error" onClick={handleSubmit}>
          Delete Alerts
          
        </Button>
      </DialogActions>
    </Dialog>
  );
}
