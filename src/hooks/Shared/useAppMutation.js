import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { run } from "./kit";
export { plugins } from "./kit"; // re-export so callers can do `plugins.toast()`

export const useAppMutation = (
  key,
  mutationFn,
  {
    plugins: userPlugins = [],
    navigateOptions = { replace: true },
    ...rest
  } = {}
) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationKey: [key],
    mutationFn,

    onMutate: (variables) => {
      run(userPlugins, "onMutate", {
        variables,
        queryClient,
        navigate,
        location,
        navigateOptions,
        mutationKey: key,
      });
    },

    onSuccess: (data, variables, context) => {
      run(userPlugins, "onSuccess", {
        data,
        variables,
        context,
        queryClient,
        navigate,
        location,
        navigateOptions,
        mutationKey: key,
      });
    },

    onError: (error, variables, context) => {
      run(userPlugins, "onError", {
        error,
        variables,
        context,
        queryClient,
        navigate,
        location,
        navigateOptions,
        mutationKey: key,
      });
    },

    onSettled: (data, error, variables, context) => {
      run(userPlugins, "onSettled", {
        data,
        error,
        variables,
        context,
        queryClient,
        navigate,
        location,
        navigateOptions,
        mutationKey: key,
      });
    },

    ...rest,
  });
};
