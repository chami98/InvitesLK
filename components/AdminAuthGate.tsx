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

  // The server holds the PIN and sets a signed cookie, so nothing secret reaches the browser.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/session")
      .then((r) => r.json())
      .then((d) => !cancelled && setIsAuthenticated(Boolean(d.ok)))
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (pin.trim().length === 0) {
      setError("Please enter the admin PIN");
      return;
    }

    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) {
        setIsAuthenticated(true);
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.error ?? "Invalid admin PIN");
      }
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setPin("");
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
