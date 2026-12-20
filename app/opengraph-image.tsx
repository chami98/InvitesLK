import { loadOgFont } from "@/lib/og";
import { ImageResponse } from "next/og";

export const alt = "InvitesLK digital wedding invitations for Sri Lanka";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await loadOgFont("--font-playfair");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f172a",
          color: "#ffffff",
          fontFamily: font.name,
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: 10, color: "#cbd5e1" }}>DIGITAL WEDDING INVITATIONS</div>
        <div style={{ fontSize: 150, marginTop: 24 }}>InvitesLK</div>
        <div style={{ fontSize: 36, marginTop: 24, color: "#cbd5e1" }}>Made for Sri Lankan weddings</div>
      </div>
    ),
    { ...size, fonts: [font] },
  );
}
