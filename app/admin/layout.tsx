import { AdminAuthGate } from "@/components/AdminAuthGate";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";
import type { Metadata } from "next";
import { AppHeader, AppPage } from "@/components/ui";
import Link from "next/link";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthGate>
      <AppPage>
        <AppHeader
          wide="max-w-7xl"
          left={
            <>
              <Link href="/admin" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
                Admin Panel
              </Link>
              <p className="text-xs text-muted">Manage weddings</p>
            </>
          }
          right={<AdminLogoutButton />}
        />
        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">{children}</main>
      </AppPage>
    </AdminAuthGate>
  );
}
