CREATE TABLE IF NOT EXISTS `events` (
	`id` text PRIMARY KEY NOT NULL,
	`config` text NOT NULL,
	`crew` text NOT NULL,
	`closed` integer DEFAULT 0,
	`rev` integer DEFAULT 1
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `guests` (
	`id` text PRIMARY KEY NOT NULL,
	`event` text NOT NULL,
	`name` text NOT NULL,
	`ticket` text,
	`joined` text,
	`redeemed` text,
	`marks` text DEFAULT '{}'
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `guests_ticket_unique` ON `guests` (`ticket`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `owner` (
	`id` integer PRIMARY KEY NOT NULL,
	`uid` text NOT NULL
);
