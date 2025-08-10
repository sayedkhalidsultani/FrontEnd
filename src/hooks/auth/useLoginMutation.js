import { useAuthStore } from "../../store/Shared/Store";
import { loginUser } from "../../api/auth";
import { plugins as m } from "../Shared/useAppMutation";
import { useApiMutation } from "../Shared/useApiMutation";

/**
 * useLoginMutation
 * - Default toasts (via useApiMutation)
 * - On success: save auth to store + redirect to /dashboard
 */
export const useLoginMutation = () =>
  useApiMutation("login", loginUser, {
    plugins: [
      m.store({
        onSuccess: ({ data }) => {
          // If your API nests deeper, change to data.data
          useAuthStore.getState().applyFromApi(data);
        },
      }),
      m.redirect({ successTo: "/dashboard" }),
    ],
  });
