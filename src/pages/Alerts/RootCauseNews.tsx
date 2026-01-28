import { useEffect, useMemo, useRef, useState } from "react";
import {
  Typography,
  Link,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Chip,
  Divider
} from "@mui/material";

export default function RCAWithSource({ rca, alert, open, handleClose }) {
  const [data, setData] = useState([])

  useEffect(() => {
  if (rca.originator === 'AI') {
    setData(alert.rca_news)
  } else {
    const rcaIndex = rca.is_news_attached
    console.log(rcaIndex)
    if (rca.summary !== "Not Provided") {
      setData([alert.relevant_news[rcaIndex]])
    }
  }
  },[])


  console.log(data)


  return (
    <>
      {/* Modal */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Related News</DialogTitle>

        <DialogContent dividers sx={{ maxHeight: 450 }}>
          {data?.length ? (
            data.map((news) => (
              <Box key={news?.id} sx={{ mb: 3 }}>
                {/* Title */}
                <Typography variant="subtitle1" fontWeight={600}>
                  {news?.title}
                </Typography>

                {/* Meta info */}
                <Typography variant="caption" color="text.secondary">
                  {news?.date} • {news?.location}
                </Typography>

                {/* Impact chips */}
                <Box sx={{ mt: 1, mb: 1 }}>
                  <Chip
                    label={news?.impact_type.replace("_", " ")}
                    size="small"
                    color="warning"
                    sx={{ mr: 1 }}
                  />
                  <Chip
                    label={news?.event_category}
                    size="small"
                    variant="outlined"
                  />
                </Box>

                {/* Summary */}
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {news?.summary}
                </Typography>

                {/* Citations */}
                {news?.citations?.length > 0 && (
                  <Box sx={{ mt: 1 }}>
                    {news?.citations?.map((c, idx) => (
                      <Link
                        key={idx}
                        href={c?.article_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ display: "block", fontSize: "0.85rem" }}
                      >
                        {c?.source_name}
                      </Link>
                    ))}
                  </Box>
                )}

                <Divider sx={{ mt: 2 }} />
              </Box>
            ))
          ) : (
            <Typography color="text.secondary">
              No related news available.
            </Typography>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
