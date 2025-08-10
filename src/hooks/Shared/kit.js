import { toast } from "react-toastify";

/* ───────────── shared helpers ───────────── */
export const defaultSuccessMessage = (data) => data?.message;
export const defaultErrorMessage = (error, fallback = "Something went wrong") =>
  error?.response?.data?.message || error?.message || fallback;

export const run = (plugins, event, ctx) =>
  plugins?.forEach((p) => p?.[event]?.(ctx));

export const resolveTo = (target, ctx) =>
  !target ? null : typeof target === "function" ? target(ctx) : target;

/* ───────────── plugin factories (agnostic) ───────────── */
export const plugins = {
  toast: ({
    success = true,
    error = true,
    successExtractor = defaultSuccessMessage,
    errorExtractor = (e) => defaultErrorMessage(e),
  } = {}) => ({
    onSuccess: ({ data }) => {
      if (!success) return;
      const msg =
        typeof success === "function" ? success(data) : successExtractor(data);
      if (msg) toast.success(msg);
    },
    onError: ({ error }) => {
      if (!error) return;
      const msg =
        typeof error === "function" ? error(error) : errorExtractor(error);
      if (msg) toast.error(msg);
    },
  }),

  redirect: ({
    successTo,
    errorTo,
    navigateOptions = { replace: true },
  } = {}) => ({
    onSuccess: ({ data, navigate, location }) => {
      const to = resolveTo(successTo, { data, location });
      if (to && location.pathname !== to) navigate(to, navigateOptions);
    },
    onError: ({ error, navigate, location }) => {
      const to = resolveTo(errorTo, { error, location });
      if (to && location.pathname !== to) navigate(to, navigateOptions);
    },
  }),

  // Mainly useful in mutations; harmless in queries if queryClient not provided
  invalidate: (keys = []) => ({
    onSuccess: ({ queryClient }) => {
      if (!queryClient) return;
      keys.forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }));
    },
  }),

  // Custom store hooks (both queries & mutations)
  store: ({ onMutate, onSuccess, onError, onSettled } = {}) => ({
    onMutate: (ctx) => onMutate?.(ctx),
    onSuccess: (ctx) => onSuccess?.(ctx),
    onError: (ctx) => onError?.(ctx),
    onSettled: (ctx) => onSettled?.(ctx),
  }),
};
