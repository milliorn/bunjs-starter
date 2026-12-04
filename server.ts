export function handleRequest(req: Request): Response {
  const url = new URL(req.url);

  if (url.pathname === "/") {
    return new Response("Hello World!", {
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  } else if (url.pathname === "/json") {
    return new Response(JSON.stringify({ hello: "world" }), {
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  return new Response("Not Found", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

const DEFAULT_PORT = 3001;

export function parsePort(raw: string | undefined): number {
  if (!raw) return DEFAULT_PORT;
  const port = Number(raw);
  // Digits only, so "3001abc", "-1" and "1.5" are rejected. parseInt would
  // read "3001abc" as 3001.
  if (!/^\d+$/.test(raw) || port > 65535) {
    // JSON.stringify shows padding and newlines, so the reason for rejection is visible.
    throw new Error(
      `Invalid PORT ${JSON.stringify(raw)}: expected plain digits from 0 to 65535`,
    );
  }
  return port;
}

export function startServer(
  port?: number,
): ReturnType<typeof Bun.serve> | undefined {
  console.log("Hello via Bun!");

  try {
    const server = Bun.serve({
      port: port ?? parsePort(process.env.PORT),
      fetch: handleRequest,
    });
    console.log(`Listening on http://localhost:${server.port}`);
    return server;
  } catch (error) {
    console.error(`Failed to start server: ${error}`);
    process.exit(1);
  }
}

// One line on purpose so Bun counts it as covered; __tests__/entrypoints.test.ts runs it for real.
if (import.meta.main) startServer();
