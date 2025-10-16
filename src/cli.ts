#!/usr/bin/env node
import { Command } from "commander";
import { createCommand } from "./commands/create.js";
import { listCommand } from "./commands/list.js";
import { startCommand } from "./commands/start.js";
import { stopCommand } from "./commands/stop.js";


const program = new Command();

program
  .name("tracker")
  .description(
    "🧠 Productivity & Focus Tracker CLI (built with Drizzle + Commander)"
  )
  .version("1.0.0");

program.addCommand(createCommand);
program.addCommand(listCommand)
program.addCommand(startCommand)
program.addCommand(stopCommand)
program.parse();
