import axios from 'axios';

const API_URL = import.meta.env.VITE_NODE_API_URL

// GET all triggers
export const getAlerts = async (type, last_id=null, limit=10) => {
  const user = localStorage.getItem("user");
  const user_id = user ? JSON.parse(user).user_id : null;

  const res = await axios.post(`${API_URL}/auth/refreshAlerts`, {
    user_id,
    type,
    last_id,
    limit,
  });
  return res.data;
};

export const getAlertsByID = async (id) => {
  const res = await axios.get(`${API_URL}/alerts/${id}`)
  return res.data;
};

export const getTrends = async (siteid, subdomain, createdAt, frequency) => {
  const res = await axios.post(`${API_URL}/alerts/trends`, { siteid, subdomain, createdAt, frequency });
  return res.data;
}


export const addManualRCA = async (alert_id, rca, rca_type, url, payload = {}, newsId) => {
  console.log("Adding manual RCA for", alert_id, rca, rca_type, url, newsId);
  const res = await axios.post(`${API_URL}/alerts/addManualRCA`, { alert_id, rca, rca_type, url, newsId });
  return res.data;
}


export const addFedback = async (id, is_accurate) => {
  const res = await axios.post(`${API_URL}/alerts/feedback`, { id, is_accurate });
  return res.data;
}

export const deleteRCA = async (alert_id, rca_id, rca, rca_type, payload = {}) => {
  const res = await axios.delete(`${API_URL}/alerts/deleteRCA`, {
    data: { alert_id, rca_id, rca, rca_type, payload }
  });
  return res.data;
}

export const deleteAlerts = async (payload) => {
  const res = await axios.post(`${API_URL}/alerts/deleteAlerts`, payload);
  return res.data;
}