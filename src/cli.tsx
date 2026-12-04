import { random } from "./random.ts";

// --help prints usage to stdout; an error prints it to stderr so that
// redirecting stdout of a failed run captures nothing.
function printHelp(write: (line: string) => void = console.log) {
  write(`\nUsage: bun run src/cli.tsx [min] [max]\n`);
  write("Generates a random number between min and max (inclusive).\n");
  write("Arguments:");
  write("  min   Minimum integer (default: 0)");
  write("  max   Maximum integer (default: 100)\n");
}

function fail(message: string): void {
  console.error(`Error: ${message}`);
  printHelp(console.error);
  process.exit(1);
}

function parseBound(
  raw: string | undefined,
  name: string,
  fallback: number,
): { value: number } | { error: string } {
  if (raw === undefined) return { value: fallback };
  // An optional minus sign, then digits only. Number() alone would also
  // accept "0x10", "1e2", "1.0", "+5" and strings padded with spaces.
  if (!/^-?\d+$/.test(raw)) {
    return {
      error: `${name} must be an integer written as digits, with an optional leading minus.`,
    };
  }
  const n = Number(raw);
  if (!Number.isSafeInteger(n)) {
    return {
      error: `${name} must be between ${Number.MIN_SAFE_INTEGER} and ${Number.MAX_SAFE_INTEGER}.`,
    };
  }
  return { value: n };
}

export function main(args: string[] = process.argv.slice(2)) {
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    return;
  }

  if (args.length > 2) {
    fail("expected at most two arguments, min and max.");
    return;
  }

  const parsedMin = parseBound(args[0], "min", 0);
  if ("error" in parsedMin) {
    fail(parsedMin.error);
    return;
  }
  const parsedMax = parseBound(args[1], "max", 100);
  if ("error" in parsedMax) {
    fail(parsedMax.error);
    return;
  }
  const min = parsedMin.value;
  const max = parsedMax.value;
  if (min > max) {
    fail(`min (${min}) cannot be greater than max (${max}).`);
    return;
  }
  // random() can reach every value of a range of at most 2^53 values, though
  // not all equally often near that limit. Test max - min, not max - min + 1:
  // the + 1 can round 2^53 + 1 down to 2^53 and slip through.
  if (!Number.isSafeInteger(max - min)) {
    fail("the range between min and max is too large.");
    return;
  }

  const value = random(min, max);
  console.log(`Your random number is ${value}`);
}

// One line on purpose so Bun counts it as covered; __tests__/entrypoints.test.ts runs it for real.
if (import.meta.main) main();
