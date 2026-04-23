import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" },
});

export const fetchQuestions = async () => {
  const { data } = await api.get("/questions");
  return data;
};

export const submitScore = async (name, score, total) => {
  const { data } = await api.post("/leaderboard", { name, score, total });
  return data;
};

export const fetchLeaderboard = async (limit = 10) => {
  const { data } = await api.get(`/leaderboard?limit=${limit}`);
  return data;
};
