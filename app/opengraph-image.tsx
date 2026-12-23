import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { loadOgFont } from "@/lib/og";
import { ImageResponse } from "next/og";

export const alt = "InvitesLK digital wedding invitations for Sri Lanka";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await loadOgFont("--font-playfair");
  const logo = await readFile(join(process.cwd(), "public/logo.png"), "base64");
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
        <img alt="" width={640} height={338} src={`data:image/png;base64,${logo}`} />
        <div style={{ fontSize: 34, marginTop: 20, color: "#cbd5e1" }}>Digital wedding invitations made for Sri Lanka</div>
      </div>
    ),
    { ...size, fonts: [font] },
  );
}
