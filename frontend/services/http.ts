import type { Client } from "../types";
// Optional contract probe for future integrations. Never invoked in demo mode.
export async function validateRemote(
  client: Client,
  base: URL,
  signal: AbortSignal,
) {
  const response = await fetch(new URL("/v1/intakes/validate", base), {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: client.id,
      website: client.url,
      objective: client.primary,
    }),
  });
  if (!response.ok) throw Error("Validation failed");
  const result = await response.json();
  return result.client_id === client.id && result.status === "validated";
}
