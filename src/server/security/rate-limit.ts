/**
 * Limitador token bucket en memoria (plan §6, Fase 4.7).
 * LIMITACIÓN: el estado vive en el proceso. Con una sola instancia (el despliegue previsto
 * en el VPS) es suficiente; con varias instancias habría que moverlo a un almacén compartido.
 */
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface Bucket {
  tokens: number;
  updatedAt: number;
}

export class TokenBucketLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly capacity: number;
  private readonly refillPerMs: number;
  private readonly maxKeys: number;

  constructor(options: { capacity: number; windowMs: number; maxKeys?: number }) {
    this.capacity = options.capacity;
    this.refillPerMs = options.capacity / options.windowMs;
    this.maxKeys = options.maxKeys ?? 10_000;
  }

  get size(): number {
    return this.buckets.size;
  }

  take(key: string, now: number = Date.now()): RateLimitResult {
    const bucket = this.buckets.get(key) ?? { tokens: this.capacity, updatedAt: now };
    const elapsed = Math.max(0, now - bucket.updatedAt);
    bucket.tokens = Math.min(this.capacity, bucket.tokens + elapsed * this.refillPerMs);
    bucket.updatedAt = now;

    // Reinsertar mantiene el orden de uso (Map conserva el orden de inserción).
    this.buckets.delete(key);
    this.buckets.set(key, bucket);
    this.evict();

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      return { allowed: true, remaining: Math.floor(bucket.tokens), retryAfterSeconds: 0 };
    }
    const retryAfterSeconds = Math.max(1, Math.ceil((1 - bucket.tokens) / this.refillPerMs / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  private evict(): void {
    while (this.buckets.size > this.maxKeys) {
      const oldest = this.buckets.keys().next().value;
      if (oldest === undefined) break;
      this.buckets.delete(oldest);
    }
  }
}

const IP_PATTERN = /^[0-9a-fA-F:.]{2,45}$/;

/**
 * Clave del cliente. Solo se confía en X-Forwarded-For detrás de un proxy propio
 * (TRUST_PROXY=true): se toma la IP más a la derecha, la que agregó Caddy.
 */
export function clientKey(headers: Headers, trustProxy: boolean): string {
  if (!trustProxy) return "direct";
  const forwarded = headers.get("x-forwarded-for");
  const candidate = forwarded?.split(",").map((part) => part.trim()).filter(Boolean).at(-1);
  return candidate && IP_PATTERN.test(candidate) ? candidate : "direct";
}
