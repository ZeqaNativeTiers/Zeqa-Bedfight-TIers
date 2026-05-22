import { SlashCommandBuilder, ChatInputCommandInteraction, AttachmentBuilder } from "discord.js";
import { db } from "../db.js";
import { bedfightResultsTable } from "../schema.js";
import { desc } from "drizzle-orm";
import { generateLeaderboardImage, TIER_ORDER } from "../leaderboardImage.js";

export const data = new SlashCommandBuilder()
  .setName("leaderboardbedfight")
  .setDescription("Show the top 10 Bedfight players leaderboard");

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply();

  const rows = await db
    .selectDistinctOn([bedfightResultsTable.memberId], {
      memberId: bedfightResultsTable.memberId,
      memberUsername: bedfightResultsTable.memberUsername,
      tierAfter: bedfightResultsTable.tierAfter,
      testedAt: bedfightResultsTable.testedAt,
    })
    .from(bedfightResultsTable)
    .orderBy(bedfightResultsTable.memberId, desc(bedfightResultsTable.testedAt));

  const sorted = rows
    .filter((r) => r.tierAfter !== "Unranked")
    .sort((a, b) => TIER_ORDER.indexOf(b.tierAfter) - TIER_ORDER.indexOf(a.tierAfter))
    .slice(0, 10);

  if (sorted.length === 0) {
    await interaction.editReply("No results recorded yet. Use `/resultbedfight` to log a test.");
    return;
  }

  const imageBuffer = await generateLeaderboardImage(sorted);
  const attachment = new AttachmentBuilder(imageBuffer, { name: "leaderboard.png" });
  await interaction.editReply({ files: [attachment] });
}
