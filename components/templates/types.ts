import type { CoupleInvite, WeddingTheme } from "@/lib/data";

export type TemplateProps = {
  theme: WeddingTheme;
  inviteeName: string;
  couple: CoupleInvite;
  /** Pass the click event through so focus can return to the button afterwards. */
  onOpenRSVP: (e: React.MouseEvent<HTMLElement>) => void;
};
