import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const bedfightResultsTable = pgTable("bedfight_results", {
  id: serial("id").primaryKey(),
  memberId: text("member_id").notNull(),
  memberUsername: text("member_username").notNull(),
  testerId: text("tester_id").notNull(),
  testerUsername: text("tester_username").notNull(),
  tierBefore: text("tier_before").notNull(),
  tierAfter: text("tier_after").notNull(),
  winsPlayer: integer("wins_player").notNull(),
  winsTester: integer("wins_tester").notNull(),
  testedAt: timestamp("tested_at").defaultNow().notNull(),
});
