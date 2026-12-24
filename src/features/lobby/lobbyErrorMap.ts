export const mapRealtimeMessage = (message: string, fallbackMessage: string): string => {
  const normalized = message.trim();

  if (!normalized) {
    return fallbackMessage;
  }

  const lowered = normalized.toLowerCase();

  if (
    lowered.includes('permission denied') ||
    lowered.includes('sem permiss') ||
    lowered.includes('rules')
  ) {
    return 'Sem permissão para concluir essa ação nesta sala.';
  }

  if (lowered.includes('expired') || lowered.includes('inactivity') || lowered.includes('inativa')) {
    return 'Sala encerrada por inatividade.';
  }

  if (
    lowered.includes('timeout') ||
    lowered.includes('network') ||
    lowered.includes('offline') ||
    lowered.includes('disconnected') ||
    lowered.includes('reconnect')
  ) {
    return 'Conexão instável. Tente novamente em alguns segundos.';
  }

  if (
    lowered.includes('invalid lobby structure') ||
    lowered.includes('dados incompletos') ||
    lowered.includes('payload')
  ) {
    return 'A sala recebeu dados incompletos. Aguarde a próxima sincronização.';
  }

  return normalized;
};

const extractErrorCode = (error: unknown): string => {
  if (typeof error === 'object' && error && 'code' in error) {
    return String((error as { code?: string }).code || '').toLowerCase();
  }
  return '';
};

export const resolveRealtimeMessage = (error: unknown, fallbackMessage: string): string => {
  const code = extractErrorCode(error);
  if (code.includes('timeout')) {
    return 'Conexão instável. Tente novamente em alguns segundos.';
  }

  const message = error instanceof Error && error.message ? error.message : fallbackMessage;
  return mapRealtimeMessage(message, fallbackMessage);
};
