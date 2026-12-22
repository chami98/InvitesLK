"use client";

import { useState, useEffect } from "react";
import { Lock } from "lucide-react";
import { AppPage, Button, cardClass, errorClass, inputClass, labelClass, serif } from "@/components/ui";

interface AdminAuthGateProps {
  children: React.ReactNode;
}

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if already authenticated
  useEffect(() => {
    const savedAuth = sessionStorage.getItem("admin_auth");
    if (savedAuth) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (pin.trim().length === 0) {
      setError("Please enter the admin PIN");
      return;
    }

    // In production, this should validate against a secure backend
    // For now, it validates against environment variable
    const adminPin = process.env.NEXT_PUBLIC_ADMIN_PIN;

    if (pin === adminPin) {
      sessionStorage.setItem("admin_auth", "true");
      setIsAuthenticated(true);
      setPin("");
    } else {
      setError("Invalid admin PIN");
      setPin("");
    }
  };

  if (loading) {
    return (
      <AppPage className="flex items-center justify-center">
        <div className="text-muted">Loading...</div>
      </AppPage>
    );
  }

  if (!isAuthenticated) {
    return (
      <AppPage className="flex items-center justify-center px-4">

        <div className="w-full max-w-sm">
          <div className={`${cardClass} p-8`}>
            {/* Header */}
            <div className="mb-8 text-center">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-panel-ink">
                <Lock className="text-primary" size={24} />
              </div>
              <h1 className="text-2xl text-ink" style={serif}>Admin Access</h1>
              <p className="mt-3 text-sm text-muted">
                Enter the admin PIN to continue
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className={labelClass}>
                  Admin PIN
                </label>
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter PIN"
                  autoFocus
                  className={`${inputClass} mt-2 text-center text-lg tracking-widest`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleLogin(e as any);
                  }}
                />
              </div>

              {error && (
                <div role="alert" className={errorClass}>
                  {error}
                </div>
              )}

              <Button type="submit" variant="primary" className="w-full">
                Unlock Admin Panel
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-muted">
              Admin PIN required to create weddings
            </p>
          </div>
        </div>
      </AppPage>
    );
  }

  return <>{children}</>;
}
