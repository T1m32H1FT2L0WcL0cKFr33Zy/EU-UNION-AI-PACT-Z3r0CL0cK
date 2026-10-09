"use client";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.refresh();
      router.push("/");
    };

    performLogout();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-neutral-500">Signing out...</p>
    </div>
  );
}
