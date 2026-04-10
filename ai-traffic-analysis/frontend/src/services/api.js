import axios from "axios";

const rawApiBase = import.meta.env.VITE_API_BASE_URL || "/api";
const normalizedApiBase = rawApiBase.endsWith("/")
  ? rawApiBase.slice(0, -1)
  : rawApiBase;

const api = axios.create({ baseURL: normalizedApiBase });

const absoluteMediaUrl = (value) => {
  if (!value || /^https?:\/\//i.test(value)) return value;
  if (!value.startsWith("/")) return value;

  if (/^https?:\/\//i.test(normalizedApiBase)) {
    return `${new URL(normalizedApiBase).origin}${value}`;
  }

  return value;
};

const normalizeResult = (result) => ({
  ...result,
  processed_url: absoluteMediaUrl(result?.processed_url),
});

export const uploadMedia = (file, onProgress) => {
  const form = new FormData();
  form.append("file", file);
  return api
    .post("/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
    })
    .then((response) => ({ ...response, data: normalizeResult(response.data) }));
};

export const getResults = (skip = 0, limit = 20) =>
  api
    .get("/results", { params: { skip, limit } })
    .then((response) => ({
      ...response,
      data: Array.isArray(response.data) ? response.data.map(normalizeResult) : response.data,
    }));

export const getResult = (id) =>
  api.get(`/results/${id}`).then((response) => ({
    ...response,
    data: normalizeResult(response.data),
  }));

export const getStats = () => api.get("/stats");

export default api;
