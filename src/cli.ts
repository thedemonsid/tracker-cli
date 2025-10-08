#!/usr/bin/env node
import { Command } from "commander";

import { startCommand } from "./commands/start.js";
import { sprintCommand } from "./commands/sprint.js";
import { progressCommand } from "./commands/progress.js";
import { stopCommand } from "./commands/stop.js";
import { summaryCommand } from "./commands/summary.js";
import { todayCommand } from "./commands/today.js";

const program = new Command();

program
  .name("tracker")
  .description(
    "🧠 Productivity & Focus Tracker CLI (built with Drizzle + Commander)"
  )
  .version("1.0.0");

program.addCommand(startCommand);
program.addCommand(sprintCommand);
program.addCommand(progressCommand);
program.addCommand(stopCommand);
program.addCommand(summaryCommand);
program.addCommand(todayCommand);

program.parse();
