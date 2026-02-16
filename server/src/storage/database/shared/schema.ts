import { pgTable, serial, timestamp, varchar, integer, text, boolean, jsonb } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { index } from "drizzle-orm/pg-core"

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
})

// 用户表
export const users = pgTable(
	"users",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		openid: varchar("openid", { length: 64 }).notNull().unique(),
		free_downloads: integer("free_downloads").notNull().default(0),
		total_downloads: integer("total_downloads").notNull().default(0),
		created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
		updated_at: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	},
	(table) => [
		index("users_openid_idx").on(table.openid),
	]
)

// 照片记录表
export const photos = pgTable(
	"photos",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		user_id: varchar("user_id", { length: 36 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
		original_image_key: varchar("original_image_key", { length: 500 }).notNull(),
		generated_image_urls: jsonb("generated_image_urls").notNull(), // 存储生成的9张图片URL
		caption: text("caption").notNull(), // AI生成的文案
		style_prompt: varchar("style_prompt", { length: 500 }).notNull(), // 风格提示词
		is_paid: boolean("is_paid").notNull().default(false), // 是否已付费
		created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
		updated_at: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	},
	(table) => [
		index("photos_user_id_idx").on(table.user_id),
		index("photos_created_at_idx").on(table.created_at),
	]
);
