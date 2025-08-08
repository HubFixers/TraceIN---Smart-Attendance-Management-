import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter, Route, Routes } from "react-router";
import LoginPage from "./pages/auth/login.tsx";
import SignupPage from "./pages/auth/signup.tsx";
import Dashboard from "./pages/dashboard/dashboard.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import DashboardLayout from "./pages/dashboard/dashboard_layout.tsx";
import { Toaster } from "./components/ui/sonner.tsx";
import ResetPasswordPage from "./pages/auth/reset-password.tsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <Toaster
      style={{
        background: "#ffffff",
        color: "#000000",
        fontFamily: "Poppins, sans-serif",
      }}
      toastOptions={{
        classNames: {
          description: "text-xs text-gray-900!",
        },
      }}
    />
    <BrowserRouter>
      <Routes>
        <Route path="login" element={<LoginPage />} index />
        <Route path="register" element={<SignupPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="*" element={<LoginPage />} />

        <Route path="dashboard" element={<DashboardLayout />}>
          <Route element={<Dashboard />} index />
        </Route>
      </Routes>
    </BrowserRouter>
  </QueryClientProvider>
);
