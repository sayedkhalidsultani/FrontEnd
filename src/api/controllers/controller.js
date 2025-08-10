import api from "../../api/Shared/axiosInstance";

/**
 * We set `validateStatus: () => true` so Axios never rejects here.
 * The axios instance's interceptor will:
 *   - throw Error(message) for { success:false, message }
 *   - optionally handle 401 refresh (unless _skipAuthRefresh is true)
 * These helpers just return `res.data`.
 */

export const Get = async (url, params = {}, config = {}) => {
  const res = await api.get(url, {
    params,
    validateStatus: () => true,
    ...config,
  });
  return res.data;
};

export const Post = async (url, body = {}, config = {}) => {
  const res = await api.post(url, body, {
    headers: { "Content-Type": "application/json" }, // set where a body exists
    validateStatus: () => true,
    ...config,
  });
  return res.data;
};

export const Put = async (url, body = {}, config = {}) => {
  const res = await api.put(url, body, {
    headers: { "Content-Type": "application/json" }, // set where a body exists
    validateStatus: () => true,
    ...config,
  });
  return res.data;
};

export const Delete = async (url, config = {}) => {
  const res = await api.delete(url, {
    validateStatus: () => true,
    ...config,
  });
  return res.data;
};
