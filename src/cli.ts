#!/usr/bin/env node
import { Command } from "commander";


const program = new Command();

program
  .name("tracker")
  .description(
    "🧠 Productivity & Focus Tracker CLI (built with Drizzle + Commander)"
  )
  .version("1.0.0");

program.parse();
