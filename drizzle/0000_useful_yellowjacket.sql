CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`created_at` timestamp(0) DEFAULT (now()),
	`updated_at` timestamp(0) DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `habit_logs` (
	`habit_id` int NOT NULL,
	`habit_log_id` int NOT NULL,
	`remark` text,
	`log_date` timestamp(0) DEFAULT (now()),
	`created_at` timestamp(0) DEFAULT (now()),
	`updated_at` timestamp(0) DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `habit_logs_habit_id_habit_log_id_pk` PRIMARY KEY(`habit_id`,`habit_log_id`)
);
--> statement-breakpoint
CREATE TABLE `habits` (
	`habit_id` int AUTO_INCREMENT NOT NULL,
	`habit_name` varchar(255) NOT NULL,
	`habit_description` text,
	`status` enum('active','inactive') DEFAULT 'active',
	`created_at` timestamp(0) DEFAULT (now()),
	`updated_at` timestamp(0) DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `habits_habit_id` PRIMARY KEY(`habit_id`),
	CONSTRAINT `habits_habit_name_unique` UNIQUE(`habit_name`)
);
--> statement-breakpoint
CREATE TABLE `task_sprints` (
	`task_id` int NOT NULL,
	`sprint_id` int NOT NULL,
	`sprint_start` timestamp DEFAULT (now()),
	`target_duration_minutes` int NOT NULL,
	`sprint_notes` text,
	`sprint_end` timestamp,
	`is_completed` boolean DEFAULT false,
	`created_at` timestamp(0) DEFAULT (now()),
	`updated_at` timestamp(0) DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `task_sprints_task_id_sprint_id_pk` PRIMARY KEY(`task_id`,`sprint_id`)
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category_id` int NOT NULL,
	`status` enum('pending','in_progress','completed') DEFAULT 'in_progress',
	`created_at` timestamp(0) DEFAULT (now()),
	`updated_at` timestamp(0) DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `habit_logs` ADD CONSTRAINT `habit_logs_habit_id_habits_habit_id_fk` FOREIGN KEY (`habit_id`) REFERENCES `habits`(`habit_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `task_sprints` ADD CONSTRAINT `task_sprints_task_id_tasks_id_fk` FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `habit_log_created_at_idx` ON `habit_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `habit_status_idx` ON `habits` (`status`);--> statement-breakpoint
CREATE INDEX `sprint_started_at_idx` ON `task_sprints` (`sprint_start`);--> statement-breakpoint
CREATE INDEX `task_category_id_idx` ON `tasks` (`category_id`);--> statement-breakpoint
CREATE INDEX `task_status_idx` ON `tasks` (`status`);