import { CreateWeddingForm } from "@/components/CreateWeddingForm";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Wedding - Admin",
  robots: "noindex,nofollow",
};

export default function AdminCreateWeddingPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/admin"
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4"
        >
          ← Back to Admin
        </Link>
      </div>

      {/* Form */}
      <CreateWeddingForm />
    </div>
  );
}
