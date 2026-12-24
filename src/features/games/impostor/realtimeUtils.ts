const REMOTE_TIMEOUT_MS = 8500;
const REMOTE_MAX_ATTEMPTS = 3;
const REMOTE_BASE_DELAY_MS = 320;
const REMOTE_MAX_DELAY_MS = 1800;

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const withTimeout = async <T>(action: Promise<T>, fallbackMessage: string): Promise<T> => {
  let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

  try {
    return await Promise.race<T>([
      action,
      new Promise<T>((_, reject) => {
        timeoutHandle = setTimeout(() => reject(new Error(fallbackMessage)), REMOTE_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
    }
  }
};

const isRetriableError = (error: unknown): boolean => {
  const code =
    typeof error === 'object' && error && 'code' in error
      ? String((error as { code?: string }).code || '').toLowerCase()
      : '';

  if (code.includes('permission-denied') || code.includes('invalid-argument')) {
    return false;
  }

  if (
    code.includes('timeout') ||
    code.includes('network') ||
    code.includes('unavailable') ||
    code.includes('disconnected')
  ) {
    return true;
  }

  const message =
    error instanceof Error && typeof error.message === 'string' ? error.message.toLowerCase() : '';

  return (
    message.includes('timeout') ||
    message.includes('network') ||
    message.includes('offline') ||
    message.includes('disconnected')
  );
};

export const mapErrorMessage = (message: string, fallbackMessage: string): string => {
  const normalized = message.trim();
  if (!normalized) {
    return fallbackMessage;
  }

  const lowered = normalized.toLowerCase();
  if (lowered.includes('permission denied')) {
    return 'Sem permissão para sincronizar a rodada.';
  }

  if (
    lowered.includes('timeout') ||
    lowered.includes('network') ||
    lowered.includes('offline') ||
    lowered.includes('disconnected')
  ) {
    return 'Conexão instável durante a rodada. Tentando reconectar.';
  }

  if (lowered.includes('invalid') || lowered.includes('payload')) {
    return 'Dados incompletos da rodada recebidos. Mantendo o último estado válido.';
  }

  return normalized;
};

export const toFirebaseError = (fallbackMessage: string, error: unknown): Error => {
  if (error instanceof Error && error.message) {
    return new Error(mapErrorMessage(error.message, fallbackMessage));
  }

  return new Error(mapErrorMessage(fallbackMessage, fallbackMessage));
};

export const runWithRetry = async <T>(action: () => Promise<T>, fallbackMessage: string): Promise<T> => {
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= REMOTE_MAX_ATTEMPTS; attempt += 1) {
    try {
      return await withTimeout(action(), fallbackMessage);
    } catch (error) {
      lastError = error;

      if (attempt >= REMOTE_MAX_ATTEMPTS || !isRetriableError(error)) {
        break;
      }

      const backoffMs = Math.min(REMOTE_BASE_DELAY_MS * 2 ** (attempt - 1), REMOTE_MAX_DELAY_MS);
      const jitterMs = Math.floor(Math.random() * 160);
      await sleep(backoffMs + jitterMs);
    }
  }

  throw toFirebaseError(fallbackMessage, lastError);
};
