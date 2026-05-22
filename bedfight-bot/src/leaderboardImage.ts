import path from "node:path";
import { createCanvas, loadImage, GlobalFonts, type SKRSContext2D } from "@napi-rs/canvas";

const ASSETS = path.join(process.cwd(), "assets");

const TIER_ORDER = [
  "Unranked",
  "LT5", "LT4", "LT3", "LT2", "LT1",
  "HT5", "HT4", "HT3", "HT2", "HT1",
];

function tierColor(tier: string): string {
  if (tier.startsWith("HT")) return "#FF6B35";
  if (tier.startsWith("LT")) return "#00C4CC";
  return "#888888";
}

function rankColor(rank: number): string {
  if (rank === 1) return "#FFD700";
  if (rank === 2) return "#B0BEC5";
  if (rank === 3) return "#CD7F32";
  return "#4A4A5A";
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

type Player = { memberUsername: string; tierAfter: string };

export async function generateLeaderboardImage(players: Player[]): Promise<Buffer> {
  GlobalFonts.registerFromPath(path.join(ASSETS, "fonts", "PressStart2P.ttf"), "PressStart2P");

  const W = 1000;
  const H = 560;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  try {
    const bg = await loadImage(path.join(ASSETS, "mc-bg.jpg"));
    ctx.drawImage(bg, 0, 0, W, H);
  } catch {
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, W, H);
  }

  ctx.fillStyle = "rgba(0,0,0,0.72)";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 46px PressStart2P";
  ctx.textAlign = "center";
  ctx.fillText("BEDFIGHT", W / 2, 72);

  ctx.fillStyle = "#FFD700";
  ctx.font = "14px PressStart2P";
  ctx.fillText("TOP 10 PLAYERS", W / 2, 106);

  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(30, 124);
  ctx.lineTo(W - 30, 124);
  ctx.stroke();

  const colX = [30, 510];
  const startY = 155;
  const rowH = 40;

  for (let i = 0; i < Math.min(players.length, 10); i++) {
    const player = players[i]!;
    const col = i < 5 ? 0 : 1;
    const row = i < 5 ? i : i - 5;
    const x = colX[col]!;
    const y = startY + row * rowH;
    const rank = i + 1;

    ctx.fillStyle = rankColor(rank);
    drawRoundedRect(ctx, x, y, 44, 28, 5);
    ctx.fill();
    ctx.fillStyle = rank <= 3 ? "#000" : "#fff";
    ctx.font = "9px PressStart2P";
    ctx.textAlign = "center";
    ctx.fillText(`#${rank}`, x + 22, y + 18);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "11px PressStart2P";
    ctx.textAlign = "left";
    const name = player.memberUsername.length > 12 ? player.memberUsername.slice(0, 12) + ".." : player.memberUsername;
    ctx.fillText(name, x + 52, y + 18);

    const tierX = x + 52 + 160;
    ctx.fillStyle = tierColor(player.tierAfter);
    drawRoundedRect(ctx, tierX, y, 72, 28, 5);
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.font = "9px PressStart2P";
    ctx.textAlign = "center";
    ctx.fillText(player.tierAfter, tierX + 36, y + 18);
  }

  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.font = "8px PressStart2P";
  ctx.textAlign = "center";
  ctx.fillText("Astral Tier Testing", W / 2, H - 16);

  return canvas.toBuffer("image/png");
}

export { TIER_ORDER };
