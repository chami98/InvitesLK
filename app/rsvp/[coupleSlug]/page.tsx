import { redirect } from "next/navigation";

type PageProps = { params: Promise<{ coupleSlug: string }> };

/** The old RSVP list sent every reply to the browser before the PIN was checked. The dashboard replaces it. */
export default async function RsvpRedirect({ params }: PageProps) {
  const { coupleSlug } = await params;
  redirect(`/${coupleSlug}/dashboard`);
}
