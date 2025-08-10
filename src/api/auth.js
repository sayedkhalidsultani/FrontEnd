// src/api/auth.js
import api from "./Shared/axiosInstance";

/**
 * Login
 * - axiosInstance interceptors:
 *   • attach token (skipped here via _skipAuthRefresh)
 *   • throw Error(message) if { success:false } or 4xx/5xx
 * - Returns the server payload (usually { success, data, message })
 */
export const loginUser = async ({ username, password }) => {
  const res = await api.post(
    "/auth/login",
    { username, password }, // map to PascalCase if your backend needs it
    { _skipAuthRefresh: true } // don't attach bearer / don't refresh on 401
  );
  return res.data;
};

/**
 * Change password
 * - Adjust the body shape if your backend expects a different casing.
 */
export const changePassword = async ({ NewPassword }) => {
  const res = await api.post("/auth/change-password", { NewPassword });
  return res.data;
};

/**
 * Register user
 * - Keep the casing your backend expects. If your form uses camelCase,
 *   map it here (e.g., { Username: username }).
 */
export const registerUser = async ({
  Username,
  Password,
  Role,
  Departments,
}) => {
  const res = await api.post("/api/auth/register", {
    Username,
    Password,
    Role,
    Departments, // for multi-select, this can be an array of ids
  });
  return res.data;
};
