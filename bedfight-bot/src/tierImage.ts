import path from "node:path";
import { createCanvas, loadImage, GlobalFonts, type SKRSContext2D } from "@napi-rs/canvas";

const ASSETS = path.join(process.cwd(), "assets");

function tierColor(tier: string): string {
  if (tier.startsWith("HT")) return "#FF6B35";
  if (tier.startsWith("LT")) return "#00C4CC";
  return "#888888";
}

function tierLabel(tier: string): string {
  if (tier === "Unranked") return "Unranked";
  if (tier.startsWith("HT")) return `High Tier ${tier.slice(2)}`;
  if (tier.startsWith("LT")) return `Low Tier ${tier.slice(2)}`;
  return tier;
}

function drawRoundedRect(ctx: SKRSContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

type TierCardData = {
  username: string;
  tier: string;
  totalTests: number;
  lastTested: Date | null;
};

export async function generateTierCard(data: TierCardData): Promise<Buffer> {
  GlobalFonts.registerFromPath(path.join(ASSETS, "fonts", "PressStart2P.ttf"), "PressStart2P");

  const W = 800;
  const H = 400;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  try {
    const bg = await loadImage(path.join(ASSETS, "mc-bg.jpg"));
    ctx.drawImage(bg, 0, 0, W, H);
  } catch {
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, W, H);
  }

  ctx.fillStyle = "rgba(0,0,0,0.74)";
  ctx.fillRect(0, 0, W, H);

  const color = tierColor(data.tier);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, 6);

  ctx.fillStyle = "#FFD700";
  ctx.font = "12px PressStart2P";
  ctx.textAlign = "center";
  ctx.fillText("BEDFIGHT TIER CARD", W / 2, 46);

  ctx.strokeStyle = "rgba(255,255,255,0.15)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(40, 60);
  ctx.lineTo(W - 40, 60);
  ctx.stroke();

  const displayName = data.username.length > 16 ? data.username.slice(0, 16) + ".." : data.username;
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 28px PressStart2P";
  ctx.textAlign = "center";
  ctx.fillText(displayName, W / 2, 118);

  const badgeW = 300;
  const badgeH = 72;
  const badgeX = (W - badgeW) / 2;
  const badgeY = 148;
  ctx.fillStyle = color;
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 10);
  ctx.fill();

  ctx.fillStyle = "#000000";
  ctx.font = "bold 22px PressStart2P";
  ctx.textAlign = "center";
  ctx.fillText(data.tier, W / 2, badgeY + 43);

  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.font = "10px PressStart2P";
  ctx.fillText(tierLabel(data.tier), W / 2, badgeY + badgeH + 28);

  ctx.strokeStyle = "rgba(255,255,255,0.15)";
  ctx.beginPath();
  ctx.moveTo(40, 292);
  ctx.lineTo(W - 40, 292);
  ctx.stroke();

  const statsY = 328;
  ctx.fillStyle = "#FFD700";
  ctx.font = "9px PressStart2P";
  ctx.textAlign = "center";
  ctx.fillText("TOTAL TESTS", W / 4, statsY - 14);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 18px PressStart2P";
  ctx.fillText(String(data.totalTests), W / 4, statsY + 10);

  ctx.fillStyle = "#FFD700";
  ctx.font = "9px PressStart2P";
  ctx.fillText("LAST TESTED", (W * 3) / 4, statsY - 14);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 10px PressStart2P";
  const dateStr = data.lastTested
    ? data.lastTested.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "N/A";
  ctx.fillText(dateStr, (W * 3) / 4, statsY + 10);

  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.font = "8px PressStart2P";
  ctx.fillText("Astral Tier Testing", W / 2, H - 14);

  return canvas.toBuffer("image/png");
}
