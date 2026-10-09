
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import RouteGuard from "./components/RouteGuard";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import CodeBlocks from "./pages/CodeBlocks";
import Search from "./pages/Search";
import Books from "./pages/Books";
import Export from "./pages/Export";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Öffentliche Routen */}
            <Route element={<RouteGuard authRequired={false} />}>
              <Route path="/auth" element={<Auth />} />
            </Route>
            
            {/* Geschützte Routen - Authentifizierung erforderlich */}
            <Route element={<RouteGuard authRequired={true} />}>
              <Route path="/" element={<Index />} />
              <Route path="/code-blocks" element={<CodeBlocks />} />
              <Route path="/search" element={<Search />} />
              <Route path="/books" element={<Books />} />
              <Route path="/export" element={<Export />} />
            </Route>

            {/* Catch-all Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
