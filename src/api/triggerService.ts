import axios from 'axios';

const API_URL = import.meta.env.VITE_NODE_API_URL ; 

// GET all triggers
export const getTriggers = async () => {
      const user = localStorage.getItem("user");
  const user_id = user ? JSON.parse(user).user_id : null;
  const res = await axios.get(`${API_URL}/triggers/${user_id}`);
  return res.data;
};

// POST create a trigger
export const createTrigger = async (trigger) => {
    const user = localStorage.getItem("user");
  const user_id = user ? JSON.parse(user).user_id : null;
  const res = await axios.post(`${API_URL}/triggers`, {user_id, ...trigger});
  return res.data;
};

export const editTrigger = async (id, updatedTrigger) => {
  const res = await axios.patch(`${API_URL}/triggers/${id}`, updatedTrigger);
  return res.data;
}

export const deleteTrigger = async (id) => {
  const res = await axios.delete(`${API_URL}/triggers/${id}`);
  return res.data;
}
