import type { Secrets } from './types';

export interface ResponseSnapshot {
  status: number;
  statusText: string;
  url: string;
  headers: Record<string, string>;
  body: string;
}

export interface ErrorPresentation {
  summary: string;
  details: string;
}

export class ProviderResponseError extends Error {
  readonly response: ResponseSnapshot;

  constructor(message: string, response: ResponseSnapshot, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'ProviderResponseError';
    this.response = response;
  }
}

export function formatError(error: unknown, secrets: Secrets): ErrorPresentation {
  const summary =
    error instanceof TypeError && error.message.toLowerCase().includes('fetch')
      ? '網路請求失敗，可能是 CORS、連線中斷或 Endpoint 無法存取。'
      : error instanceof Error
        ? error.message
        : String(error);
  const serialized = serializeValue(error, new WeakSet<object>(), secrets);

  return {
    summary: redactText(summary, secrets),
    details: redactText(JSON.stringify(serialized, null, 2) ?? String(serialized), secrets)
  };
}

function serializeValue(value: unknown, seen: WeakSet<object>, secrets: Secrets, key = ''): unknown {
  if (isSensitiveKey(key)) return '[REDACTED]';
  if (value === null || value === undefined || typeof value === 'boolean' || typeof value === 'number') return value;
  if (typeof value === 'string') return redactText(value, secrets);
  if (typeof value === 'bigint' || typeof value === 'symbol' || typeof value === 'function') return String(value);

  if (seen.has(value)) return '[Circular]';
  seen.add(value);

  if (value instanceof Error) {
    const serialized: Record<string, unknown> = {
      name: value.name,
      message: value.message,
      stack: value.stack
    };
    if (value.cause !== undefined) serialized.cause = serializeValue(value.cause, seen, secrets, 'cause');
    for (const property of Object.keys(value)) {
      if (!(property in serialized)) {
        serialized[property] = serializeValue((value as unknown as Record<string, unknown>)[property], seen, secrets, property);
      }
    }
    return serialized;
  }

  if (Array.isArray(value)) return value.map(item => serializeValue(item, seen, secrets));

  const serialized: Record<string, unknown> = {};
  for (const [property, propertyValue] of Object.entries(value)) {
    serialized[property] = serializeValue(propertyValue, seen, secrets, property);
  }
  return serialized;
}

function isSensitiveKey(key: string): boolean {
  return /^(?:authorization|proxy-authorization|api[-_]?key|x-api-key|token|access[-_]?token|refresh[-_]?token|password|secret|client[-_]?secret|cookie|set-cookie)$/i.test(
    key
  );
}

function redactText(value: string, secrets: Secrets): string {
  let redacted = value;
  const secretValues = [secrets.openaiApiKey, secrets.azureApiKey, secrets.geminiApiKey]
    .map(secret => secret.trim())
    .filter(Boolean)
    .sort((left, right) => right.length - left.length);

  for (const secret of secretValues) {
    redacted = redacted.split(secret).join('[REDACTED]');
  }

  redacted = redacted.replace(
    /(["']?(?:authorization|proxy-authorization|api[-_]?key|x-api-key|token|access[-_]?token|refresh[-_]?token|password|secret|client[-_]?secret|cookie|set-cookie)["']?\s*[:=]\s*)(["'])(.*?)\2/gi,
    '$1$2[REDACTED]$2'
  );
  redacted = redacted.replace(
    /([?&](?:api[-_]?key|key|token|access[-_]?token|refresh[-_]?token|sig|signature|code)=)[^&#\s"']*/gi,
    '$1[REDACTED]'
  );
  redacted = redacted.replace(
    /((?:authorization|proxy-authorization)\s*[:=]\s*(?:Bearer\s+|Basic\s+)?)[^\s"',;}\]]+/gi,
    '$1[REDACTED]'
  );
  redacted = redacted.replace(
    /(["']?(?:api[-_]?key|x-api-key|token|access[-_]?token|refresh[-_]?token|password|secret|client[-_]?secret)["']?\s*[:=]\s*["']?)[^"',\s;}\]]+/gi,
    '$1[REDACTED]'
  );
  return redacted;
}