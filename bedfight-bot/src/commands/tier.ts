import { SlashCommandBuilder, ChatInputCommandInteraction, AttachmentBuilder } from "discord.js";
import { db } from "../db.js";
import { bedfightResultsTable } from "../schema.js";
import { eq, desc, count } from "drizzle-orm";
import { generateTierCard } from "../tierImage.js";

export const data = new SlashCommandBuilder()
  .setName("tier")
  .setDescription("Show a player's current Bedfight tier")
  .addUserOption((opt) =>
    opt.setName("player").setDescription("The player to look up (defaults to yourself)").setRequired(false)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply();

  const target = interaction.options.getUser("player") ?? interaction.user;

  const latest = await db
    .select()
    .from(bedfightResultsTable)
    .where(eq(bedfightResultsTable.memberId, target.id))
    .orderBy(desc(bedfightResultsTable.testedAt))
    .limit(1);

  if (latest.length === 0) {
    await interaction.editReply({
      content: `❌ No tier data found for **${target.username}**. They haven't been tested yet.`,
    });
    return;
  }

  const result = latest[0]!;

  const [totals] = await db
    .select({ total: count() })
    .from(bedfightResultsTable)
    .where(eq(bedfightResultsTable.memberId, target.id));

  const imageBuffer = await generateTierCard({
    username: result.memberUsername,
    tier: result.tierAfter,
    totalTests: totals?.total ?? 1,
    lastTested: result.testedAt,
  });

  const attachment = new AttachmentBuilder(imageBuffer, { name: "tier-card.png" });
  await interaction.editReply({ files: [attachment] });
}
