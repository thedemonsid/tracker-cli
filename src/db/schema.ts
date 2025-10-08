import {
  mysqlTable,
  varchar,
  int,
  datetime,
  text,
  tinyint,
  mysqlEnum,
  timestamp,
} from "drizzle-orm/mysql-core";

export const taskMaster = mysqlTable("task_master", {
  id: int("id").autoincrement().primaryKey(),
  taskDate: datetime("task_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  colorCode: varchar("color_code", { length: 7 }).default("#FFFFFF"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tasks = mysqlTable("tasks", {
  id: int("id").autoincrement().primaryKey(),
  taskMasterId: int("task_master_id").notNull(),
  categoryId: int("category_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["pending", "in_progress", "completed"]).default(
    "in_progress"
  ),
  progressPercent: tinyint("progress_percent").default(0),
  remarks: text("remarks"),
  startTime: datetime("start_time").default(new Date()),
  endTime: datetime("end_time"),
  totalDurationMinutes: int("total_duration_minutes"),
});

export const taskSprints = mysqlTable("task_sprints", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("task_id").notNull(),
  sprintStart: datetime("sprint_start").default(new Date()),
  sprintEnd: datetime("sprint_end"),
  focusLevel: mysqlEnum("focus_level", ["low", "medium", "high"]).default(
    "high"
  ),
  remarks: text("remarks"),
});
