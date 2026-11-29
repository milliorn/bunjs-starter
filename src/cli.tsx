import { random } from "./random.ts";

function printHelp() {
  console.log(`\nUsage: bun run src/cli.tsx [min] [max]\n`);
  console.log("Generates a random number between min and max (inclusive).\n");
  console.log("Arguments:");
  console.log("  min   Minimum value (default: 0)");
  console.log("  max   Maximum value (default: 100)\n");
}

function parseBound(raw: string): number | undefined {
  if (raw.trim() === "") return undefined;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : undefined;
}

export function main(args: string[] = process.argv.slice(2)) {
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    return;
  }

  let min = 0;
  let max = 100;
  if (args.length > 0) {
    const parsed = parseBound(args[0]);
    if (parsed === undefined) {
      console.error("Error: min must be an integer.");
      printHelp();
      return;
    }
    min = parsed;
  }
  if (args.length > 1) {
    const parsed = parseBound(args[1]);
    if (parsed === undefined) {
      console.error("Error: max must be an integer.");
      printHelp();
      return;
    }
    max = parsed;
  }
  if (min > max) {
    console.error("Error: min cannot be greater than max.");
    printHelp();
    return;
  }

  const value = random(min, max);
  console.log(`Your random number is ${value}`);
}

// One line on purpose so Bun counts it as covered; __tests__/entrypoints.test.ts runs it for real.
if (import.meta.main) main();
