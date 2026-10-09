import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Signatures from "./pages/Signatures";
import Certifications from "./pages/Certifications";
import Partnerships from "./pages/Partnerships";
import Manifest from "./pages/Manifest";
import EIDManifestPact from "./pages/EIDManifestPact";
import NDAForm from "./pages/NDAForm";
import CodexOrbits from "./pages/CodexOrbits";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/signatures" element={<Signatures />} />
          <Route path="/certifications" element={<Certifications />} />
          <Route path="/partnerships" element={<Partnerships />} />
          <Route path="/manifest" element={<Manifest />} />
          <Route path="/eid-manifest" element={<EIDManifestPact />} />
          <Route path="/nda" element={<NDAForm />} />
          <Route path="/orbits" element={<CodexOrbits />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
