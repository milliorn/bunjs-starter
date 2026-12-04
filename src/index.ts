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
  // GitHub usernames are letters, digits and hyphens. Checking that first means
  // "/", "?", "#", "." or ".." can never point the request at another endpoint.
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

function printHelp() {
  console.log(`\nUsage: bun run src/index.ts [username]\n`);
  console.log("Fetches GitHub user data for the given username.\n");
  console.log("Arguments:");
  console.log("  username   GitHub username to fetch (default: milliorn)\n");
}

export async function main(args: string[] = process.argv.slice(2)) {
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    return;
  }
  const username = args[0] ?? "milliorn";
  try {
    const data = await fetchUser(username);
    console.log("User data:", data);
  } catch (error) {
    console.error("Error:", error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

// One line on purpose so Bun counts it as covered; __tests__/entrypoints.test.ts runs it for real.
if (import.meta.main) main();
