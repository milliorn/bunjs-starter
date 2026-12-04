# bun-starter

[![Labeler](https://github.com/milliorn/bunjs-starter/actions/workflows/label.yml/badge.svg)](https://github.com/milliorn/bunjs-starter/actions/workflows/label.yml)

This is a starter repo for Bun.js, a JavaScript runtime, bundler, and toolkit.
It is designed to be simple, fast, and easy to use for developers.

## Table of Contents

1. [Bun.js Website](#bunjs-website)
2. [Install Bun.js](#install-bunjs)
3. [Quickstart](#quickstart)
4. [Run a file](#run-a-file)
5. [Running modes and environment](#running-modes-and-environment)

- [Watch mode (docs)](https://bun.sh/docs/quickstart#watch-mode)
- [Hot Mode](#hot-mode)
- [Environment Variables](#environment-variables)

1. [Routes](#routes)
2. [File I/O](#file-io)
3. [Bun X](#bun-x)
4. [Bundler Examples](#bundler-examples)
5. [Bun Test](#bun-test)
6. [Bundler Examples](#bundler-examples)
7. [CLI Usage](#cli-usage)

## Project Structure & Tests

Project structure:

```bash
src/
  cli.tsx
  index.ts
  random.ts
readFile.ts
writeFile.ts
server.ts
__tests__/
  helpers/
    captureOutput.ts
    fs.ts
  cli.test.tsx
  entrypoints.test.ts
  index.test.ts
  random.test.ts
  readFile.test.ts
  server.test.ts
  writeFile.test.ts
```

Run all tests:

```bash
bun test
```

Test coverage includes CLI, file I/O, server routes, and utilities.

## CLI Usage

The CLI now supports argument parsing and help output. Example:

```bash
bun run src/cli.tsx 5 10
```

Prints a random number between 5 and 10. Both bounds must be integers written as digits with an optional leading minus, such as `-3` or `10`, not `1.5`, `1.0`, `+5` or `0x10`. Any rejected input, such as a bound in any other format, a bound outside -9007199254740991 to 9007199254740991, more than two arguments, a min greater than max, or a range of more than 2^53 values, prints an error with the usage to stderr and exits with code 1.

For help:

```bash
bun run src/cli.tsx --help
```

Shows usage instructions. `--help` or `-h` anywhere in the arguments prints usage to stdout and exits 0, even alongside input that would otherwise be rejected.

## Bun.js Website

<https://bun.sh/>

## Install Bun.js

```bash
curl -fsSL https://bun.sh/install | bash
```

Supported on macOS, Linux, and WSL. Windows is not supported yet. See [Installation](https://bun.sh/#/docs/installation) for more details.

When you install Bun.js, you will see something like this:

```bash
bun was installed successfully to ~/.bun/bin/bun

Added "~/.bun/bin" to $PATH in "~/.bashrc"

To get started, run:

  source /home/milliorn/.bashrc
  bun --help
```

To test the installation run:

```bash
bun --help
```

and to confirm you can run:

```bash
bun --version
```

## Install project dependencies

After Bun is installed and you're in the project root, install dependencies with:

```bash
bun install
```

This will install packages from `package.json` and generate `bun.lock`.

To add a dependency or dev-dependency use:

```bash
bun add axios
bun add -d bun-types
```

To run scripts defined in `package.json` use `bun run <script>` (for example
`bun run start`) and use `bun test` to run the built-in test runner.

## Quickstart

See [Quickstart](https://bun.sh/docs/quickstart) for more details.

Run `bun init` to scaffold a new project. It's an interactive tool; for this tutorial, just press enter to accept the default answer for each prompt.

```bash
bun init helps you get started with a minimal project and tries to guess sensible defaults. Press ^C anytime to quit

package name (bun-starter):
entry point (server.ts):

Done! A package.json file was saved in the current directory.
 + server.ts
 + tsconfig.json (for editor auto-complete)

To get started, run:
  bun run server.ts
```

## Run a file

See [Run a script](https://bun.sh/docs/quickstart#run-a-script) for more details.

In your cli in the root of your project run:

```bash
bun run server.ts
```

Now, open `package.json` in your editor. You can add this to your scripts:

```json
{
  "scripts": {
    "start": "bun run server.ts"
  }
}
```

Then run it with bun run start.

```bash
bun run start
```

Now, open `server.ts` in your editor and paste the following code:

```ts
console.log("Hello via Bun!");

const server = Bun.serve({
  port: 3000,
  fetch(req) {
    return new Response("Bun!");
  },
});

console.log(`Listening on http://localhost:${server.port}`);
```

Now, open `http://localhost:3000` in your browser. You should see "Bun!".

## Running modes and environment

See [Watch mode](https://bun.sh/docs/quickstart#watch-mode) for more details.

In your cli in the root of your project run:

```bash
bun run --watch server.ts
```

## Hot Mode

See [Hot Mode](https://bun.sh/docs/quickstart#hot-mode) for more details.

Use `bun --hot` to enable hot reloading when executing code with Bun.

```bash
bun run --hot server.ts
```

## Environment variables

See [Environment variables](https://bun.sh/docs/quickstart#environment-variables) for more details.

Bun does not automatically load a `.env` file. If you want to store local
environment variables in a `.env` file, create it in the project root and
load it with your preferred loader, or export variables in your shell. In Bun
you can access environment variables with `Bun.env` or `process.env`.

`server.ts` reads the port from `PORT` and uses 3001 when it is unset or empty:

```bash
PORT=8080 bun run start
```

A value that is not plain digits from 0 to 65535, such as `abc`, `3001abc`, `+3001`, `3001.0` or a value with spaces or a line ending around it, makes the server log an error and exit with code 1 instead of starting. `PORT=0` asks the OS for any free port, and the server logs the one it got.

## Routes

We can create simple routes:

```ts
console.log("Hello via Bun!");

const server = Bun.serve({
  port: 3001,
  fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/") {
      return new Response("Hello World!");
    } else if (url.pathname === "/json") {
      return new Response(JSON.stringify({ hello: "world" }), {
        headers: { "content-type": "application/json" },
      });
    } else {
      return new Response("Not Found", { status: 404 });
    }
  },
});

console.log(`Listening on http://localhost:${server.port}`);
```

This snippet hardcodes port 3001 to stay short. `server.ts` reads the port from `PORT` as described in [Environment variables](#environment-variables).

Now, if you go to `http://localhost:3001/json` you should see:

```json
{ "hello": "world" }
```

## Bun X

`bunx <package>` is a command line tool that allows you to run a package without installing it, similar to `npx`.

```bash
bunx cowsay "hello"
```

```bash
 _______
< hello >
 -------
        \   ^__^
         \  (oo)\_______
            (__)\       )\/\
                ||----w |
                ||     ||
```

## File I/O

See [File I/O](https://bun.sh/docs/api/file-io) for more details.

### writeFile.ts

```ts
export async function writeTextFile(
  filename: string,
  content: string,
): Promise<void> {
  if (!filename.trim()) throw new Error("Filename is required.");
  if (!content) throw new Error("Content is required.");
  await Bun.write(filename, content);
}

if (import.meta.main) {
  const filename = process.argv[2] ?? "scratchFile.txt";
  const content = process.argv[3] ?? "Hello World!";
  writeTextFile(filename, content)
    .then(() => console.log(`File "${filename}" written successfully.`))
    .catch((error) => {
      console.error(
        `Error writing file: ${error instanceof Error ? error.message : String(error)}`,
      );
      process.exit(1);
    });
}
```

Run:

```bash
bun run writeFile.ts scratchFile.txt "Hello World!"
```

### readFile.ts

```ts
export async function readTextFile(filename: string): Promise<string> {
  if (!filename.trim()) throw new Error("Filename is required.");
  const readFile = Bun.file(filename);
  if (!(await readFile.exists())) {
    throw new Error(`File "${filename}" does not exist.`);
  }
  return await readFile.text();
}

if (import.meta.main) {
  const filename = process.argv[2] ?? "writeFile.txt";
  readTextFile(filename)
    .then((text) => console.log(text))
    .catch((error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    });
}
```

Run:

```bash
bun run readFile.ts writeFile.txt
```

Both scripts now provide error handling and CLI usage. A missing argument falls back to the default, but an explicit empty one, such as `""`, exits with code 1 and an error saying the filename or content is required.

## bun test

See [bun test](https://bun.sh/docs/cli/test) for more details.

Bun.js comes with a built-in test runner. To run tests, create a file called `index.test.ts` or whatever you want it to be in the root of your project and add the following text:

```ts
import { describe, expect, test, beforeAll } from "bun:test";

describe("math", () => {
  test("logic", () => {
    expect(1).toBe(1);
  });
});
```

Now you can run the code with:

```bash
bun test
```

You should see:

```bash

  math
    ✓ logic

  1 passing (1ms)
```

This project enforces 100% line and function coverage through `bunfig.toml`, so every `bun test` prints a coverage report and exits 1 if any file drops below 100%. Two things to know:

- Runs filtered with `-t` usually fail the threshold, because the files they load are only partly exercised. Run a single test file instead, for example `bun test __tests__/cli.test.tsx`.
- Bun only measures files that a test imports, so a new source file needs a test before it counts.

## Bundler Examples

See [Bundler](https://bun.sh/docs/bundler) for more details.

Bun.js comes with a built-in bundler. To bundle your code, create a file called `index.ts` in the `src` folder and add:

```ts
export interface GitHubUser {
  login: string;
  id: number;
  name: string | null;
  company: string | null;
  blog: string;
  location: string | null;
  email: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export async function fetchUser(username: string): Promise<GitHubUser> {
  const login = username.trim();
  if (!login) throw new Error("Username is required.");
  if (!/^[A-Za-z0-9-]+$/.test(login)) {
    throw new Error(
      `Invalid GitHub username ${JSON.stringify(login)}: use letters, digits and hyphens.`,
    );
  }
  const res = await fetch(`https://api.github.com/users/${login}`);
  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as GitHubUser;
}

async function main(args: string[] = process.argv.slice(2)) {
  const username = args[0] ?? "milliorn";
  try {
    const data = await fetchUser(username);
    console.log("User data:", data);
  } catch (error) {
    console.error("Error:", error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (import.meta.main) {
  main();
}
```

Bundle with:

```bash
bun build src/index.ts --outfile dist/bundle.js
```

## Random Number Utility

Create a file called `random.ts` in `src`:

```ts
export function random(min: number = 0, max: number = 100): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
```

Use it in your CLI. This is a simplified version of `src/cli.tsx`: it checks the bounds and the range, but it has no `--help`/`-h`, does not reject a third argument, and does not print usage on errors.

```ts
import { random } from "./random.ts";

function toInt(raw: string | undefined, fallback: number): number {
  if (raw === undefined) return fallback;
  // An optional minus sign, then digits only, small enough to stay exact.
  if (!/^-?\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) {
    console.error(`Error: "${raw}" is not an integer in the safe range.`);
    process.exit(1);
  }
  return Number(raw);
}

const min = toInt(process.argv[2], 0);
const max = toInt(process.argv[3], 100);
// random() can reach every value of a range of at most 2^53 values, so max - min must stay safe.
if (min > max || !Number.isSafeInteger(max - min)) {
  console.error("Error: min must not exceed max, and the range must stay within 2^53 values.");
  process.exit(1);
}
console.log(`Your random number is ${random(min, max)}`);
```

`src/cli.tsx` makes the same bound and range checks with a separate message for each, and adds the help flag, the argument count check and usage on stderr described under [CLI Usage](#cli-usage).
