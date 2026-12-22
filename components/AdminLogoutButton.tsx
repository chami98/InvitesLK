"use client";

import { Button } from "@/components/ui";
import { LogOut } from "lucide-react";

export function AdminLogoutButton() {
  const handleLogout = () => {
    sessionStorage.removeItem("admin_auth");
    window.location.href = "/";
  };

  return (
    <Button onClick={handleLogout}>
      <LogOut size={16} aria-hidden />
      Logout
    </Button>
  );
}
