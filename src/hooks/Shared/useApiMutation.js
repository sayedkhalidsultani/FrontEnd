import { useAppMutation, plugins as m } from "./useAppMutation";

/**
 * useApiMutation
 * A convenience wrapper for useAppMutation:
 * - Automatically adds toast notifications for success/error.
 * - You can still pass additional plugins.
 */
export const useApiMutation = (key, mutationFn, options = {}) => {
  const userPlugins = options.plugins || [];

  return useAppMutation(key, mutationFn, {
    ...options,
    plugins: [m.toast(), ...userPlugins],
  });
};
