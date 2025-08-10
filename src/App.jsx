import "./App.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Spinner from "./components/shared/Spinner";
import AppRouter from "./routes/AppRouter";
import { BrowserRouter } from "react-router-dom";
import AuthGuard from "../src/components/shared/AuthGuard";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const queryClient = new QueryClient();

function App() {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Spinner />
          <AuthGuard />
          <AppRouter />
          <ToastContainer
            position="top-right"
            autoClose={2000}
            theme="colored"
          />
        </BrowserRouter>
      </QueryClientProvider>
    </>
  );
}

export default App;
