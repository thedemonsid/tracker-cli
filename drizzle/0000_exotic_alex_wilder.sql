CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`color_code` varchar(7) DEFAULT '#FFFFFF',
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `task_master` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_date` datetime NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `task_master_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `task_sprints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`sprint_start` datetime DEFAULT '2025-10-08 09:32:50.215',
	`sprint_end` datetime,
	`focus_level` enum('low','medium','high') DEFAULT 'high',
	`remarks` text,
	CONSTRAINT `task_sprints_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_master_id` int NOT NULL,
	`category_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`status` enum('pending','in_progress','completed') DEFAULT 'in_progress',
	`progress_percent` tinyint DEFAULT 0,
	`remarks` text,
	`start_time` datetime DEFAULT '2025-10-08 09:32:50.215',
	`end_time` datetime,
	`total_duration_minutes` int,
	CONSTRAINT `tasks_id` PRIMARY KEY(`id`)
);
