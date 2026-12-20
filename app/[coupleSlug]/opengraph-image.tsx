import { fetchCouple } from "@/lib/couples";
import { getThemeForTemplateId, WEDDING_TEMPLATES } from "@/lib/data";
import { loadOgFont } from "@/lib/og";
import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

export const alt = "Wedding invitation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** A small five-petal blossom, positioned from the given corner. */
function Blossom({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, display: "flex" }}>
      <svg width={r * 2} height={r * 2} viewBox="-20 -20 40 40">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={0} cy={-10} rx={7} ry={9} fill={color} fillOpacity={0.55} transform={`rotate(${a})`} />
        ))}
        <circle r={4} fill={color} />
      </svg>
    </div>
  );
}

// Only the couple's details are drawn: route params never include the guest's ?invite= name.
export default async function Image({ params }: { params: Promise<{ coupleSlug: string }> }) {
  const { coupleSlug } = await params;
  const couple = await fetchCouple(coupleSlug);
  if (!couple) notFound();
  const theme = getThemeForTemplateId(couple.templateId) ?? WEDDING_TEMPLATES[1];
  const { colors, fonts } = theme;
  const border = colors.border ?? colors.accent;
  // Script faces are unreadable in capitals and small sizes, so only the names use them.
  const [heading, body] = await Promise.all([loadOgFont(fonts.headingVar), loadOgFont("--font-outfit")]);
  const names = `${couple.partnerA} & ${couple.partnerB}`;
  const nameSize = names.length > 24 ? 76 : names.length > 18 ? 90 : 108;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: colors.background, padding: 36, fontFamily: body.name }}>
        <div style={{ flex: 1, display: "flex", border: `3px solid ${border}`, padding: 10 }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              border: `1px solid ${border}`,
              background: colors.surface ?? colors.background,
              color: colors.foreground,
              textAlign: "center",
              padding: "0 60px",
            }}
          >
            <div style={{ fontSize: 28, letterSpacing: 10, color: colors.muted }}>WEDDING INVITATION</div>
            <div style={{ display: "flex", justifyContent: "center", fontFamily: heading.name, fontSize: nameSize, marginTop: 36, lineHeight: 1.2 }}>
              {names}
            </div>
            <div style={{ width: 160, height: 2, background: colors.accentText, marginTop: 36 }} />
            <div style={{ fontSize: 36, marginTop: 36 }}>{couple.date}</div>
            <div style={{ fontSize: 28, marginTop: 14, color: colors.muted }}>{couple.venue}</div>
          </div>
        </div>
        <Blossom x={1140} y={62} r={52} color={colors.accent} />
        <Blossom x={1080} y={44} r={30} color={colors.accent} />
        <Blossom x={1156} y={130} r={28} color={colors.accent} />
        <Blossom x={60} y={568} r={52} color={colors.accent} />
        <Blossom x={122} y={588} r={30} color={colors.accent} />
        <Blossom x={46} y={500} r={28} color={colors.accent} />
      </div>
    ),
    { ...size, fonts: [body, heading] },
  );
}
