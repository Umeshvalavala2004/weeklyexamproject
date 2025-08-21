
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ExamProvider } from "./contexts/ExamContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import TrainerDashboard from "./components/TrainerDashboard";
import InternDashboard from "./components/InternDashboard";

const queryClient = new QueryClient();

const TrainerRoute = () => {
  const { currentUser, loading } = useAuth();
  if (loading) return null;
  if (!currentUser) return <Navigate to="/" replace />;
  return currentUser.role === "trainer" ? (
    <TrainerDashboard />
  ) : (
    <Navigate to="/intern" replace />
  );
};

const InternRoute = () => {
  const { currentUser, loading } = useAuth();
  if (loading) return null;
  if (!currentUser) return <Navigate to="/" replace />;
  return currentUser.role === "intern" ? (
    <InternDashboard />
  ) : (
    <Navigate to="/trainer" replace />
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <ExamProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/trainer" element={<TrainerRoute />} />
              <Route path="/intern" element={<InternRoute />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ExamProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
