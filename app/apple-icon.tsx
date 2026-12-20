import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const svg = await readFile(join(process.cwd(), "app/icon.svg"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fdf4ee" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={180} height={180} src={`data:image/svg+xml;base64,${svg}`} />
      </div>
    ),
    size,
  );
}
