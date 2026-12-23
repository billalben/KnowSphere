import {
  DEMO_RESTRICTED_DIGEST,
  DEMO_RESTRICTED_MESSAGE,
} from "@/lib/constants/demo";

/**
 * Thrown when a demo account tries something it may not do. Next hides server
 * error messages in production but passes `digest` on to the browser.
 */
export class DemoRestrictedError extends Error {
  digest = DEMO_RESTRICTED_DIGEST;

  constructor() {
    super(DEMO_RESTRICTED_MESSAGE);
  }
}
