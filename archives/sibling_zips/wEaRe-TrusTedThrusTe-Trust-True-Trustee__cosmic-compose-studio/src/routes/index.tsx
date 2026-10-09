import { createFileRoute } from "@tanstack/react-router";
import { StarField } from "@/components/StarField";
import { RainPearls } from "@/components/RainPearls";
import { DataStream } from "@/components/DataStream";
import { FlashLights } from "@/components/FlashLights";
import { EmailEditor } from "@/components/EmailEditor";
import { SignaturePortal } from "@/components/SignaturePortal";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "StarLightMovemenTz - Stellar Identity Portal" },
      { name: "description", content: "StarLightMovemenTz Stellar Identity Portal - Email Composer" },
    ],
  }),
});

function Index() {
  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 z-0" style={{ background: "radial-gradient(circle at center, #001a4d 0%, #000819 100%)" }} />

      {/* Animated layers */}
      <StarField />
      <RainPearls />
      <DataStream />
      <FlashLights />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center py-10 px-4">
        {/* Email Editor */}
        <EmailEditor />

        {/* Signature Portal */}
        <SignaturePortal />
      </div>
    </div>
  );
}
