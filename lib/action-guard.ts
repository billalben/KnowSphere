import "server-only";

import ip from "@arcjet/ip";
import { request } from "@arcjet/next";

import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet";
import { DEMO_ACCOUNTS } from "@/lib/demo/accounts";

interface ActionGuardOptions {
  /** Allowed calls per minute for one caller. */
  max: number;
  /** Also refuse every known bot, including search engines. */
  blockBots?: boolean;
}

/**
 * Rate limiting for server actions. Create one per action file, then call it
 * with whoever should share a limit, normally the user's id:
 *
 *   const isBlocked = createActionGuard({ max: 5 });
 *   if (await isBlocked(session.user.id)) return errorResponse(...);
 */
export function createActionGuard({
  max,
  blockBots = false,
}: ActionGuardOptions) {
  const limited = arcjet.withRule(
    fixedWindow({ mode: "LIVE", window: "1m", max }),
  );
  const aj = blockBots
    ? limited.withRule(detectBot({ mode: "LIVE", allow: [] }))
    : limited;

  return async function isBlocked(fingerprint: string): Promise<boolean> {
    const req = await request();
    // Visitors share the demo accounts, so tell them apart by address.
    const isShared = Object.values(DEMO_ACCOUNTS).some(
      ({ id }) => id === fingerprint,
    );
    const decision = await aj.protect(req, {
      fingerprint: isShared
        ? `${fingerprint}:${ip({ headers: req.headers ?? {} }) || "127.0.0.1"}`
        : fingerprint,
    });
    return decision.isDenied();
  };
}
