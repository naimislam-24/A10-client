/** Envelope returned by every successful CareSync API response. */
export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

/** Envelope returned by every failed CareSync API response. */
export interface ApiErrorEnvelope {
  success: false;
  message: string;
  details?: unknown;
}
