"use client";

import { Button } from "@/components/ui";
import { LogOut } from "lucide-react";

export function AdminLogoutButton() {
  const handleLogout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" }).catch(() => {});
    window.location.href = "/";
  };

  return (
    <Button onClick={handleLogout}>
      <LogOut size={16} aria-hidden />
      Logout
    </Button>
  );
}
