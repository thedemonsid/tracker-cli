
import { Command } from "commander";
import { input, select, Separator } from "@inquirer/prompts";


export const createTaskCommand = new Command("task").
  description(
    "Create a new Task"
  ).action(async () => {

    const taskName = await input({ message: "Enter Task name" });
    const taskDescription = await input({ message: "Enter Task description" });
    const category = await select({
      message: "Select category", choices: [
        {
          name: 'npm',
          value: 'npm',
          description: 'npm is the most popular package manager',
        },
        {
          name: 'yarn',
          value: 'yarn',
          description: 'yarn is an awesome package manager',
        },
        new Separator(),
        {
          name: 'jspm',
          value: 'jspm',
          disabled: true,
        },
        {
          name: 'pnpm',
          value: 'pnpm',
          disabled: '(pnpm is not available)',
        },
      ],
    });

    console.log({ taskName, taskDescription, category })
  })
