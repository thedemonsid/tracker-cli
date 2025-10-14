import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

// Timestamps helper
const timestamps = {
  createdAt: timestamp("created_at", { mode: "string", fsp: 0 }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "string", fsp: 0 }).defaultNow().onUpdateNow(),
};

// Categories table
export const categories = mysqlTable("categories", {
  id: int('id').primaryKey().autoincrement(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  ...timestamps
});

// Tasks table
export const tasks = mysqlTable("tasks", {
  id: int('id').primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  categoryId: int("category_id").references(() => categories.id).notNull(),
  status: mysqlEnum("status", ["pending", "in_progress", "completed"]).default(
    "in_progress"
  ),
  ...timestamps,
},
  (table) => [
    index("task_category_id_idx").on(table.categoryId),
    index("task_status_idx").on(table.status)
  ]
)
// Task Sprints table with per-task sprint_id
export const taskSprints = mysqlTable("task_sprints", {
  taskId: int("task_id").references(() => tasks.id, { onDelete: "cascade" }).notNull(),
  sprintId: int("sprint_id").notNull(),
  sprintStart: timestamp("sprint_start", { mode: "string" }).defaultNow(),
  targetDurationMinutes: int("target_duration_minutes").notNull(),
  sprintNotes: text("sprint_notes"),
  sprintEnd: timestamp("sprint_end", { mode: "string" }),
  isCompleted: boolean("is_completed").default(false),
  ...timestamps
},
  (table) => [
    primaryKey({ columns: [table.taskId, table.sprintId] }),
    index("sprint_started_at_idx").on(table.sprintStart)
  ]
);

export const habits = mysqlTable("habits", {
  habitId: int('habit_id').primaryKey().autoincrement(),
  habitName: varchar("habit_name", { length: 255 }).unique().notNull(),
  habitDescription: text("habit_description"),
  status: mysqlEnum("status", ["active", "inactive"]).default("active"),
  ...timestamps
},
  (table) => [
    index("habit_status_idx").on(table.status)
  ]);
export const habitLogs = mysqlTable("habit_logs", {
  habitId: int('habit_id').references(() => habits.habitId, { onDelete: "cascade" }).notNull(),
  habitLogId: int('habit_log_id'),
  remark: text("remark"),
  logDate: timestamp("log_date", { mode: "string", fsp: 0 }).defaultNow(),
  ...timestamps
},
  (table) => [
    primaryKey({ columns: [table.habitId, table.habitLogId] }),
    index("habit_log_created_at_idx").on(table.createdAt)
  ]
)
export const tasksRelations = relations(tasks, ({ one, many }) => ({
  taskSprints: many(taskSprints),
  category: one(categories, {
    fields: [tasks.categoryId],
    references: [categories.id]
  }),
}));

export const taskSprintsRelations = relations(taskSprints, ({ one }) => ({
  task: one(tasks, {
    fields: [taskSprints.taskId],
    references: [tasks.id]
  }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  categoriesTasks: many(tasks),
}));

export const habitsRelations = relations(habits, ({ many }) => ({
  habitLogs: many(habitLogs),
}))

export const habitLogsRelations = relations(habitLogs, ({ one }) => ({
  habit: one(habits, {
    fields: [habitLogs.habitId],
    references: [habits.habitId]
  })
}));
