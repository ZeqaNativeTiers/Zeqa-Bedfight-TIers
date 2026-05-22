import path from "node:path";
import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  AttachmentBuilder,
  Colors,
} from "discord.js";
import { db } from "../db.js";
import { bedfightResultsTable } from "../schema.js";

const ASSETS = path.join(process.cwd(), "assets");

const TIER_ORDER = [
  "Unranked",
  "LT5", "LT4", "LT3", "LT2", "LT1",
  "HT5", "HT4", "HT3", "HT2", "HT1",
];

function getTierColor(tierBefore: string, tierAfter: string): number {
  const before = TIER_ORDER.indexOf(tierBefore);
  const after = TIER_ORDER.indexOf(tierAfter);
  if (after > before) return Colors.Green;
  if (after < before) return Colors.Red;
  return Colors.Yellow;
}

function getTierEmoji(tierBefore: string, tierAfter: string): string {
  const before = TIER_ORDER.indexOf(tierBefore);
  const after = TIER_ORDER.indexOf(tierAfter);
  if (after > before) return "⬆️";
  if (after < before) return "⬇️";
  return "➡️";
}

export const data = new SlashCommandBuilder()
  .setName("resultbedfight")
  .setDescription("Post a Bedfight tier result announcement")
  .addUserOption((opt) =>
    opt.setName("member").setDescription("The member being tested").setRequired(true)
  )
  .addUserOption((opt) =>
    opt.setName("tester").setDescription("The tester").setRequired(true)
  )
  .addStringOption((opt) =>
    opt.setName("gamemode").setDescription("The gamemode").setRequired(true)
      .addChoices({ name: "Bedfight", value: "Bedfight" })
  )
  .addStringOption((opt) =>
    opt.setName("tier_before").setDescription("The member's tier before the test").setRequired(true)
      .addChoices(
        { name: "Unranked", value: "Unranked" },
        { name: "HT1", value: "HT1" }, { name: "HT2", value: "HT2" },
        { name: "HT3", value: "HT3" }, { name: "HT4", value: "HT4" },
        { name: "HT5", value: "HT5" }, { name: "LT1", value: "LT1" },
        { name: "LT2", value: "LT2" }, { name: "LT3", value: "LT3" },
        { name: "LT4", value: "LT4" }, { name: "LT5", value: "LT5" }
      )
  )
  .addStringOption((opt) =>
    opt.setName("tier_after").setDescription("The member's tier after the test").setRequired(true)
      .addChoices(
        { name: "HT1", value: "HT1" }, { name: "HT2", value: "HT2" },
        { name: "HT3", value: "HT3" }, { name: "HT4", value: "HT4" },
        { name: "HT5", value: "HT5" }, { name: "LT1", value: "LT1" },
        { name: "LT2", value: "LT2" }, { name: "LT3", value: "LT3" },
        { name: "LT4", value: "LT4" }, { name: "LT5", value: "LT5" }
      )
  )
  .addIntegerOption((opt) =>
    opt.setName("wins_player").setDescription("Number of wins by the player").setRequired(true).setMinValue(0)
  )
  .addIntegerOption((opt) =>
    opt.setName("wins_tester").setDescription("Number of wins by the tester").setRequired(true).setMinValue(0)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const SUPPORT_ROLE_ID = "1456894990897647648";

  const guildMember =
    interaction.guild?.members.cache.get(interaction.user.id) ??
    (await interaction.guild?.members.fetch(interaction.user.id));

  if (!guildMember?.roles.cache.has(SUPPORT_ROLE_ID)) {
    await interaction.reply({
      content: "❌ You don't have permission to use this command. Only support team members can post tier results.",
      ephemeral: true,
    });
    return;
  }

  const member = interaction.options.getUser("member", true);
  const tester = interaction.options.getUser("tester", true);
  const gamemode = interaction.options.getString("gamemode", true);
  const tierBefore = interaction.options.getString("tier_before", true);
  const tierAfter = interaction.options.getString("tier_after", true);
  const winsPlayer = interaction.options.getInteger("wins_player", true);
  const winsTester = interaction.options.getInteger("wins_tester", true);

  const emoji = getTierEmoji(tierBefore, tierAfter);
  const color = getTierColor(tierBefore, tierAfter);

  const attachment = new AttachmentBuilder(path.join(ASSETS, "bedfight.png"), { name: "bedfight.png" });

  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(`${member.username}'s Test Results 🏆`)
    .setDescription(`<@&${SUPPORT_ROLE_ID}>`)
    .setThumbnail("attachment://bedfight.png")
    .addFields(
      { name: "Member:", value: `<@${member.id}>` },
      { name: "Tester:", value: `<@${tester.id}>` },
      { name: "Gamemode:", value: gamemode },
      { name: "Previous Tier:", value: tierBefore },
      { name: "Tier Earned:", value: `${tierAfter} ${emoji}` },
      { name: "Score:", value: `Player **${winsPlayer}** — Tester **${winsTester}**` },
    )
    .setTimestamp()
    .setFooter({ text: `Tested by ${tester.tag}` });

  db.insert(bedfightResultsTable).values({
    memberId: member.id,
    memberUsername: member.username,
    testerId: tester.id,
    testerUsername: tester.username,
    tierBefore,
    tierAfter,
    winsPlayer,
    winsTester,
  }).catch(() => {});

  await interaction.reply({ embeds: [embed], files: [attachment] });
}
