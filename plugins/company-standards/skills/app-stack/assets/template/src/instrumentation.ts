// Runs once when the server starts, before any request is handled. The work itself is Node-only.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation-node");
  }
}
