import {
  DEMO_RESTRICTED_DIGEST,
  DEMO_RESTRICTED_MESSAGE,
} from "@/lib/constants/demo";

function isDemoRestriction(error: unknown): boolean {
  return (
    error instanceof Error &&
    "digest" in error &&
    error.digest === DEMO_RESTRICTED_DIGEST
  );
}

// Types for the result object with discriminated union
type Success<T> = {
  data: T;
  error: null;
};

type Failure<E> = {
  data: null;
  error: E;
};

type Result<T, E = Error> = Success<T> | Failure<E>;

// Main wrapper function
export async function tryCatch<T, E = Error>(
  promise: Promise<T>,
): Promise<Result<T, E>> {
  try {
    const data = await promise;
    return { data, error: null };
  } catch (error) {
    if (isDemoRestriction(error)) {
      // Every action answers with { status, message, data }, so hand callers
      // the refusal in that shape and they show it like any other message.
      const refusal = {
        status: "error",
        message: DEMO_RESTRICTED_MESSAGE,
        data: null,
      };
      return { data: refusal as T, error: null };
    }
    return { data: null, error: error as E };
  }
}
