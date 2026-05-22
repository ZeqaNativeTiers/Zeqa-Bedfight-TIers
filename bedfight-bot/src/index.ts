import "dotenv/config";
import { Client, GatewayIntentBits, Collection, Events } from "discord.js";
import * as resultBedfight from "./commands/resultBedfight.js";
import * as leaderboardBedfight from "./commands/leaderboardBedfight.js";
import * as tier from "./commands/tier.js";

type Command = {
  data: { name: string };
  execute: (interaction: any) => Promise<void>;
};

const token = process.env.DISCORD_BOT_TOKEN;
if (!token) {
  console.error("❌ Missing DISCORD_BOT_TOKEN in .env");
  process.exit(1);
}

const commands = new Collection<string, Command>();
commands.set(resultBedfight.data.name, resultBedfight);
commands.set(leaderboardBedfight.data.name, leaderboardBedfight);
commands.set(tier.data.name, tier);

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, (readyClient) => {
  console.log(`✅ Logged in as ${readyClient.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`Error running /${interaction.commandName}:`, err);
    const msg = { content: "There was an error while executing this command.", ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(msg);
    } else {
      await interaction.reply(msg);
    }
  }
});

await client.login(token);
