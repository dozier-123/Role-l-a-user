require('dotenv').config();

const { 
  Client, 
  GatewayIntentBits, 
  Partials, 
  REST, 
  Routes, 
  SlashCommandBuilder 
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.Guilds
  ],
  partials: ["CHANNEL"]
});

// channelId -> Map(userId -> user)
const seenUsers = new Map();

client.on("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);

  // Register slash command
  const commands = [
    new SlashCommandBuilder()
      .setName('spin')
      .setDescription('Spin a random user')
  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

  try {
    await rest.put(
      Routes.applicationCommands(client.user.id),
      { body: commands }
    );
    console.log("Slash command registered");
  } catch (err) {
    console.error(err);
  }
});

client.on("messageCreate", (message) => {
  if (message.author.bot) return;

  const channelId = message.channel.id;

  if (!seenUsers.has(channelId)) {
    seenUsers.set(channelId, new Map());
  }

  const usersMap = seenUsers.get(channelId);
  usersMap.set(message.author.id, message.author);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "spin") {
    const channelId = interaction.channel.id;
    const usersMap = seenUsers.get(channelId);

    if (!usersMap || usersMap.size === 0) {
      return interaction.reply("No users in the pool yet.");
    }

    const users = Array.from(usersMap.values());

    await interaction.reply("🎡 Spinning...");

    setTimeout(() => {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      interaction.editReply(`🎯 Landed on: <@${randomUser.id}>`);
    }, 2000);
  }
});

client.login(process.env.TOKEN);