import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { useWallet } from "@/hooks/use-wallet";
import Dashboard from "./pages/Dashboard";
import Pools from "./pages/Pools";
import Claims from "./pages/Claims";
import Staking from "./pages/Staking";
import Governance from "./pages/Governance";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppContent() {
  const { wallet, isConnecting, connect, disconnect } = useWallet();

  return (
    <div className="min-h-screen bg-background">
      <Navbar wallet={wallet} isConnecting={isConnecting} onConnect={connect} onDisconnect={disconnect} />
      <main className="container py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pools" element={<Pools />} />
          <Route path="/claims" element={<Claims />} />
          <Route path="/staking" element={<Staking />} />
          <Route path="/governance" element={<Governance />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
