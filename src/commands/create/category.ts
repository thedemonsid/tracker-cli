import { Command } from "commander";
import { input } from "@inquirer/prompts";


export const createCategoryCommand = new Command("category").
  description(
    "Create a new category"
  ).action(async () => {

    const categoryName = await input({ message: "Enter category name" });
    const categoryDescription = await input({ message: "Enter category description" });

    console.log({ categoryName, categoryDescription });
  })
