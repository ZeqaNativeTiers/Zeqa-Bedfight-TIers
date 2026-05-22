import "dotenv/config";
import { REST, Routes } from "discord.js";
import { data as resultBedfight } from "./commands/resultBedfight.js";
import { data as leaderboardBedfight } from "./commands/leaderboardBedfight.js";
import { data as tier } from "./commands/tier.js";

const token = process.env.DISCORD_BOT_TOKEN!;
const clientId = process.env.DISCORD_CLIENT_ID!;
const guildId = process.env.DISCORD_GUILD_ID!;

if (!token || !clientId || !guildId) {
  console.error("❌ Missing DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID, or DISCORD_GUILD_ID in .env");
  process.exit(1);
}

const commands = [
  resultBedfight.toJSON(),
  leaderboardBedfight.toJSON(),
  tier.toJSON(),
];

const rest = new REST().setToken(token);
console.log("Registering slash commands...");
await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
console.log(`✅ Registered ${commands.length} command(s) to guild ${guildId}`);
