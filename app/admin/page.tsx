import { cardClass, headingClass, serif } from "@/components/ui";
import Link from "next/link";
import { Plus, Settings } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard - InvitesLK",
  robots: "noindex,nofollow",
};

export default async function AdminDashboard() {
  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className={`${cardClass} sm:p-8`}>
        <h1 className="text-4xl text-ink" style={serif}>Welcome to Admin</h1>
        <p className="mt-3 text-muted">
          Manage your wedding invitations and RSVPs
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Link
          href="/admin/create-wedding"
          className={`${cardClass} block hover:bg-hover sm:p-8`}
        >
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-white mb-4">
            <Plus size={24} />
          </div>
          <h2 className={headingClass}>Create Wedding</h2>
          <p className="mt-2 text-sm text-muted">
            Set up a new wedding invitation
          </p>
        </Link>

        <Link
          href="/admin/weddings"
          className={`${cardClass} block hover:bg-hover sm:p-8`}
        >
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-white mb-4">
            <Settings size={24} />
          </div>
          <h2 className={headingClass}>Manage Weddings</h2>
          <p className="mt-2 text-sm text-muted">
            View and manage all weddings
          </p>
        </Link>
      </div>

      {/* Info */}
      <div className={`${cardClass} sm:p-8`}>
        <h2 className={headingClass}>Getting Started</h2>
        <ul className="mt-4 space-y-3 text-sm text-muted">
          <li className="flex items-center gap-3"><span className="text-primary">✓</span> Create a new wedding using the form</li>
          <li className="flex items-center gap-3"><span className="text-primary">✓</span> Share the invitation link with guests</li>
          <li className="flex items-center gap-3"><span className="text-primary">✓</span> Manage RSVPs in the RSVP dashboard</li>
          <li className="flex items-center gap-3"><span className="text-primary">✓</span> Set up seating arrangements</li>
          <li className="flex items-center gap-3"><span className="text-primary">✓</span> Export data for your vendor coordination</li>
        </ul>
      </div>
    </div>
  );
}
