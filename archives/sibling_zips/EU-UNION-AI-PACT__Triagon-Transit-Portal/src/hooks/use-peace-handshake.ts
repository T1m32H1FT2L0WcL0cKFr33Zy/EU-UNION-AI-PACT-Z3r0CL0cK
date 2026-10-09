import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  clearStoredHandshake,
  persistHandshake,
  readHandshakeFromUrl,
  readStoredHandshake,
  stripHandshakeParam,
  type StoredHandshake,
} from "@/lib/peace-handshake";
import {
  verifyPassword,
  verifyPeaceHandshake,
} from "@/lib/peace-handshake.functions";
import { ROTATE_BEFORE_SECONDS, type VerifyStatus } from "@/lib/peace-token";

export type HandshakeUiStatus =
  | "idle" // initial, no handshake attempted yet
  | "checking" // verifying against server
  | "connected"
  | "expired"
  | "invalid"
  | "missing";

export interface UsePeaceHandshakeState {
  status: HandshakeUiStatus;
  exp: number | null;
  handshake: StoredHandshake | null;
  connect: (password?: string) => Promise<boolean>;
  refresh: (password?: string) => Promise<boolean>;
  disconnect: () => void;
}

function toUiStatus(server: VerifyStatus): HandshakeUiStatus {
  switch (server) {
    case "valid":
      return "connected";
    case "expired":
      return "expired";
    case "invalid":
      return "invalid";
    case "missing":
      return "missing";
  }
}

export function usePeaceHandshake(): UsePeaceHandshakeState {
  const verify = useServerFn(verifyPeaceHandshake);

  const [status, setStatus] = useState<HandshakeUiStatus>("idle");
  const [handshake, setHandshake] = useState<StoredHandshake | null>(null);
  const rotateTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleRotation = useCallback(
    (exp: number) => {
      if (rotateTimer.current) clearTimeout(rotateTimer.current);
      // Note: Automatic rotation is disabled since refresh requires password.
      // The timer exists only to provide early expiry detection for UI purposes.
    },
    [],
  );

  const applyStored = useCallback(
    (value: StoredHandshake) => {
      persistHandshake(value);
      setHandshake(value);
      setStatus("connected");
      scheduleRotation(value.exp);
    },
    [scheduleRotation],
  );

  const clearAll = useCallback((next: HandshakeUiStatus) => {
    if (rotateTimer.current) clearTimeout(rotateTimer.current);
    clearStoredHandshake();
    setHandshake(null);
    setStatus(next);
  }, []);

  const verifyToken = useCallback(
    async (token: string): Promise<void> => {
      setStatus("checking");
      try {
        const result = await verify({ data: { token } });
        if (result.status === "valid" && result.exp) {
          applyStored({ token, exp: result.exp });
          return;
        }
        clearAll(toUiStatus(result.status));
      } catch {
        clearAll("invalid");
      }
    },
    [verify, applyStored, clearAll],
  );

  /**
   * Refreshes the handshake by requesting a new token via password verification.
   * This now requires the password to be passed in - it cannot be done autonomously.
   */
  const refresh = useCallback(async (password?: string): Promise<boolean> => {
    setStatus("checking");
    try {
      if (!password) {
        // Cannot refresh without password - user must re-authenticate
        clearAll("missing");
        return false;
      }
      const result = await verifyPassword({ data: { password } });
      if (result.valid && result.token && result.exp) {
        applyStored({ token: result.token, exp: result.exp });
        return true;
      }
      clearAll("invalid");
      return false;
    } catch {
      clearAll("invalid");
      return false;
    }
  }, [applyStored, clearAll]);

  const disconnect = useCallback(() => {
    clearAll("missing");
  }, [clearAll]);

  // Bootstrap: URL param wins over stored token.
  useEffect(() => {
    const urlToken = readHandshakeFromUrl();
    if (urlToken) {
      stripHandshakeParam();
      void verifyToken(urlToken);
      return;
    }
    const stored = readStoredHandshake();
    if (stored) {
      void verifyToken(stored.token);
      return;
    }
    setStatus("missing");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (rotateTimer.current) clearTimeout(rotateTimer.current);
    };
  }, []);

  return {
    status,
    exp: handshake?.exp ?? null,
    handshake,
    connect: async (password?: string) => {
      // DEPRECATED: connect without password no longer works
      // User must re-enter password to get new token
      if (!password) return false;
      return refresh(password);
    },
    refresh,
    disconnect,
  };
}
