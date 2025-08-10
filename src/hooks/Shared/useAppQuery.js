import { useQuery } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { run } from "./kit";
export { plugins } from "./kit"; // share the same plugin factories

export const useAppQuery = (
  key,
  queryFn,
  {
    plugins: userPlugins = [],
    enabled = true,
    refetchOnWindowFocus = false,
    ...rest
  } = {}
) => {
  const navigate = useNavigate();
  const location = useLocation();

  return useQuery({
    queryKey: [key],
    queryFn,
    enabled,
    refetchOnWindowFocus,

    onSuccess: (data) => {
      run(userPlugins, "onSuccess", {
        data,
        navigate,
        location,
        queryKey: key,
      });
    },

    onError: (error) => {
      run(userPlugins, "onError", {
        error,
        navigate,
        location,
        queryKey: key,
      });
    },

    onSettled: (data, error) => {
      run(userPlugins, "onSettled", {
        data,
        error,
        navigate,
        location,
        queryKey: key,
      });
    },

    ...rest,
  });
};
