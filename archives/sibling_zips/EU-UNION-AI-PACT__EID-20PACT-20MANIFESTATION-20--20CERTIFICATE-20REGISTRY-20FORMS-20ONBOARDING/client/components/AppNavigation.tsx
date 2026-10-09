import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Network,
  PenTool,
  Award,
  Handshake,
  FileText,
  ChevronDown,
  Home,
  Shield,
  Globe,
  Zap,
  BookOpen,
  Users,
  Settings,
  HelpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const AppNavigation = () => {
  const location = useLocation();

  const isBusinessPath = [
    "/certifications",
    "/partnerships",
    "/manifest",
    "/nda",
    "/orbits",
    "/eid-manifest",
  ].includes(location.pathname);

  const isDocumentPath = [
    "/manifest",
    "/nda",
    "/eid-manifest",
    "/orbits",
  ].includes(location.pathname);

  return (
    <div className="nav-floating">
      {/* Home/ResonanceLink */}
      <Link to="/">
        <Button
          variant={location.pathname === "/" ? "default" : "outline"}
          size="sm"
          className={cn(
            "backdrop-blur-sm transition-all duration-200",
            location.pathname === "/"
              ? "bg-primary/90 hover:bg-primary shadow-lg"
              : "bg-background/70 hover:bg-background/90",
          )}
        >
          <Network className="h-4 w-4 mr-2" />
          ResonanceLink
        </Button>
      </Link>

      {/* Signatures */}
      <Link to="/signatures">
        <Button
          variant={location.pathname === "/signatures" ? "default" : "outline"}
          size="sm"
          className={cn(
            "backdrop-blur-sm transition-all duration-200",
            location.pathname === "/signatures"
              ? "bg-primary/90 hover:bg-primary shadow-lg"
              : "bg-background/70 hover:bg-background/90",
          )}
        >
          <PenTool className="h-4 w-4 mr-2" />
          Signatures
        </Button>
      </Link>

      {/* Business Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={isBusinessPath ? "default" : "outline"}
            size="sm"
            className={cn(
              "backdrop-blur-sm transition-all duration-200",
              isBusinessPath
                ? "bg-primary/90 hover:bg-primary shadow-lg"
                : "bg-background/70 hover:bg-background/90",
            )}
          >
            <Handshake className="h-4 w-4 mr-2" />
            Business
            <ChevronDown className="h-4 w-4 ml-1" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="backdrop-blur-sm bg-background/95 border border-border/50 w-56"
        >
          <DropdownMenuLabel className="text-muted-foreground">
            Certification & Partnership
          </DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <Link to="/certifications" className="flex items-center gap-2">
              <Award className="h-4 w-4 text-primary" />
              <div className="flex flex-col">
                <span>Certifications</span>
                <span className="text-xs text-muted-foreground">
                  Resonance frameworks
                </span>
              </div>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/partnerships" className="flex items-center gap-2">
              <Handshake className="h-4 w-4 text-primary" />
              <div className="flex flex-col">
                <span>Partnerships</span>
                <span className="text-xs text-muted-foreground">
                  Business collaboration
                </span>
              </div>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-muted-foreground">
            Documents & Manifests
          </DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <Link to="/manifest" className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <div className="flex flex-col">
                <span>EID Pact Manifest</span>
                <span className="text-xs text-muted-foreground">
                  Vision documentation
                </span>
              </div>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/eid-manifest" className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <div className="flex flex-col">
                <span>EID Manifest Pact</span>
                <span className="text-xs text-muted-foreground">
                  Comprehensive form
                </span>
              </div>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/nda" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <div className="flex flex-col">
                <span>NDA Forms</span>
                <span className="text-xs text-muted-foreground">
                  Confidentiality agreements
                </span>
              </div>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/orbits" className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              <div className="flex flex-col">
                <span>Codex Orbits</span>
                <span className="text-xs text-muted-foreground">
                  EU-Union blueprints
                </span>
              </div>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Help & Info Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="backdrop-blur-sm bg-background/70 hover:bg-background/90 transition-all duration-200"
          >
            <HelpCircle className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="backdrop-blur-sm bg-background/95 border border-border/50 w-48"
        >
          <DropdownMenuLabel className="text-muted-foreground">
            Help & Resources
          </DropdownMenuLabel>
          <DropdownMenuItem className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Documentation
          </DropdownMenuItem>
          <DropdownMenuItem className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Resonance Guide
          </DropdownMenuItem>
          <DropdownMenuItem className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Community
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
