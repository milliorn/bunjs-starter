import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { fetchUser, main, type GitHubUser } from "../src/index.ts";
import { captureOutput } from "./helpers/captureOutput.ts";

const originalFetch = globalThis.fetch;

function makeGitHubUser(login: string): GitHubUser {
  return {
    login,
    id: 1,
    name: null,
    company: null,
    blog: "",
    location: null,
    email: null,
    bio: null,
    public_repos: 0,
    followers: 0,
    following: 0,
    created_at: "2020-01-01T00:00:00Z",
  };
}

const milliornUser = makeGitHubUser("milliorn");

afterEach(() => {
  mock.restore();
  globalThis.fetch = originalFetch;
});

let lastFetchUrl: string | undefined;

function mockFetchOnce(response: Response) {
  globalThis.fetch = (async (url: string) => {
    lastFetchUrl = url;
    return response.clone();
  }) as unknown as typeof fetch;
}

describe("fetchUser", () => {
  it("returns parsed JSON on a successful response", async () => {
    mockFetchOnce(
      new Response(JSON.stringify(milliornUser), { status: 200 }),
    );
    const user = await fetchUser("milliorn");
    expect(user).toEqual(milliornUser);
  });

  it("throws on a non-ok response without logging", async () => {
    mockFetchOnce(new Response(null, { status: 404, statusText: "Not Found" }));
    const output = await captureOutput(async () => {
      await expect(fetchUser("does-not-exist")).rejects.toThrow(
        "GitHub API error: 404 Not Found",
      );
    });
    expect(output).toBe("");
  });

  it("throws without fetching when the username is empty", async () => {
    lastFetchUrl = undefined;
    mockFetchOnce(new Response(JSON.stringify(milliornUser), { status: 200 }));
    await expect(fetchUser("")).rejects.toThrow("Username is required.");
    expect(lastFetchUrl).toBeUndefined();
  });

  it("throws without fetching when the username is only whitespace", async () => {
    lastFetchUrl = undefined;
    mockFetchOnce(new Response(JSON.stringify(milliornUser), { status: 200 }));
    await expect(fetchUser("   ")).rejects.toThrow("Username is required.");
    expect(lastFetchUrl).toBeUndefined();
  });

  it("trims surrounding spaces from the username before fetching", async () => {
    mockFetchOnce(new Response(JSON.stringify(milliornUser), { status: 200 }));
    await fetchUser(" milliorn ");
    expect(lastFetchUrl).toBe("https://api.github.com/users/milliorn");
  });

  for (const name of ["..", ".", "octocat/repos", "milliorn#x", "a?b", "a b"]) {
    it(`rejects ${JSON.stringify(name)} without fetching`, async () => {
      lastFetchUrl = undefined;
      mockFetchOnce(new Response(JSON.stringify(milliornUser), { status: 200 }));
      await expect(fetchUser(name)).rejects.toThrow(
        `Invalid GitHub username ${JSON.stringify(name)}: use letters, digits and hyphens.`,
      );
      expect(lastFetchUrl).toBeUndefined();
    });
  }

  it("fetches a username with a hyphen", async () => {
    mockFetchOnce(new Response(JSON.stringify(makeGitHubUser("my-user")), { status: 200 }));
    await fetchUser("my-user");
    expect(lastFetchUrl).toBe("https://api.github.com/users/my-user");
  });
});

describe("main", () => {
  it("shows help with --help", async () => {
    const output = await captureOutput(() => main(["--help"]));
    expect(output).toMatch(/Usage:/);
    expect(output).toMatch(/Arguments:/);
  });

  it("shows help with -h", async () => {
    const output = await captureOutput(() => main(["-h"]));
    expect(output).toMatch(/Usage:/);
  });

  it("fetches and prints user data for a given username", async () => {
    mockFetchOnce(
      new Response(JSON.stringify(makeGitHubUser("octocat")), { status: 200 }),
    );
    const output = await captureOutput(() => main(["octocat"]));
    expect(lastFetchUrl).toBe("https://api.github.com/users/octocat");
    expect(output).toMatch(/User data:/);
    expect(output).toMatch(/octocat/);
  });

  it("defaults to the milliorn username when no argument is given", async () => {
    mockFetchOnce(new Response(JSON.stringify(milliornUser), { status: 200 }));
    const output = await captureOutput(() => main([]));
    expect(lastFetchUrl).toBe("https://api.github.com/users/milliorn");
    expect(output).toMatch(/User data:/);
    expect(output).toMatch(/milliorn/);
  });

  it("logs the error message once and exits with code 1 when the fetch fails", async () => {
    mockFetchOnce(new Response(null, { status: 500, statusText: "Server Error" }));
    const exitSpy = spyOn(process, "exit").mockImplementation(
      (() => undefined) as never,
    );
    const errorSpy = spyOn(console, "error").mockImplementation(() => {});
    await main(["milliorn"]);
    expect(errorSpy.mock.calls).toEqual([
      ["Error:", "GitHub API error: 500 Server Error"],
    ]);
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it("exits 1 instead of fetching the default user when the username is empty", async () => {
    lastFetchUrl = undefined;
    mockFetchOnce(new Response(JSON.stringify(milliornUser), { status: 200 }));
    const exitSpy = spyOn(process, "exit").mockImplementation(
      (() => undefined) as never,
    );
    const errorSpy = spyOn(console, "error").mockImplementation(() => {});
    await main([""]);
    expect(errorSpy.mock.calls).toEqual([["Error:", "Username is required."]]);
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(lastFetchUrl).toBeUndefined();
  });
});
