# Bedfight Bot

Discord bot with tier result announcements, leaderboard, and player tier cards.

## Requirements

- Node.js 18 or newer
- PostgreSQL database

## Setup

### 1. Install dependencies

```
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in all values:

```
DISCORD_BOT_TOKEN=    ← Bot > Token in Discord Developer Portal
DISCORD_CLIENT_ID=    ← General Information > Application ID
DISCORD_GUILD_ID=     ← Right-click your server > Copy Server ID
DATABASE_URL=         ← PostgreSQL connection string
```

Example DATABASE_URL:
```
postgresql://postgres:yourpassword@localhost:5432/bedfight_bot
```

### 3. Create the database table

Create a database named `bedfight_bot` in PostgreSQL, then run:

```
psql -U postgres -d bedfight_bot -f setup.sql
```

Or paste the contents of `setup.sql` into any PostgreSQL client.

### 4. Build TypeScript

```
npm run build
```

### 5. Register slash commands

```
npm run deploy
```

### 6. Start the bot

```
npm start
```

---

## Commands

| Command | Who can use | Description |
|---|---|---|
| `/resultbedfight` | Support role only | Post a tier result — saves to DB |
| `/leaderboardbedfight` | Everyone | Top 10 players image |
| `/tier [player]` | Everyone | Player tier card image |

## Notes

- Run `npm run deploy` again any time you update command options
- The leaderboard and tier cards are generated from live database data
- Tier badge colors: 🟠 Orange = High Tier, 🔵 Cyan = Low Tier
