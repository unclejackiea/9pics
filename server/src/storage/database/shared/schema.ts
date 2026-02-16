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
		generated_image_url: varchar("generated_image_url", { length: 1000 }), // 旧字段：九宫格分镜图URL（单张）
		generated_image_urls: jsonb("generated_image_urls"), // 新字段：九宫格图片URL数组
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
)

// 预设提示词表
export const presets = pgTable(
	"presets",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		name: varchar("name", { length: 100 }).notNull(), // 提示词名称（标签）
		prompt: varchar("prompt", { length: 500 }).notNull(), // 提示词内容
		icon: varchar("icon", { length: 100 }), // 图标（emoji或URL）
		sort_order: integer("sort_order").notNull().default(0), // 排序
		is_active: boolean("is_active").notNull().default(true), // 是否启用
		created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
		updated_at: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	},
	(table) => [
		index("presets_is_active_idx").on(table.is_active),
		index("presets_sort_order_idx").on(table.sort_order),
	]
)

// 生图API配置表
export const api_configs = pgTable(
	"api_configs",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		name: varchar("name", { length: 100 }).notNull(), // API名称
		provider: varchar("provider", { length: 50 }).notNull(), // 提供商（如：coze, stability, etc.）
		api_key: varchar("api_key", { length: 500 }), // API密钥
		model: varchar("model", { length: 100 }), // 模型名称
		config: jsonb("config"), // 其他配置（JSON格式）
		is_active: boolean("is_active").notNull().default(true), // 是否启用
		created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
		updated_at: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	},
	(table) => [
		index("api_configs_is_active_idx").on(table.is_active),
	]
);
