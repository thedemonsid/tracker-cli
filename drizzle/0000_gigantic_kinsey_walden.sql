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
CREATE TABLE `task_sprints` (
	`task_id` int NOT NULL,
	`sprint_id` int NOT NULL,
	`sprint_start` timestamp DEFAULT (now()),
	`target_duration_minutes` int NOT NULL,
	`sprint_notes` text,
	`sprint_end` timestamp,
	`is_completed` tinyint DEFAULT 0,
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
ALTER TABLE `task_sprints` ADD CONSTRAINT `task_sprints_task_id_tasks_id_fk` FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `sprint_started_at_idx` ON `task_sprints` (`sprint_start`);--> statement-breakpoint
CREATE INDEX `task_category_id_idx` ON `tasks` (`category_id`);--> statement-breakpoint
CREATE INDEX `task_status_idx` ON `tasks` (`status`);