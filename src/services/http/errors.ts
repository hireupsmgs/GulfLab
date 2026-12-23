/**
 * Typed failures from httpClient. Messages are generic on purpose: they never include
 * response bodies or headers, so nothing from the server can leak into logs or the UI.
 */

/** The server answered with a non-2xx status. */
export class HttpError extends Error {
  override name = 'HttpError';
  readonly status: number;

  constructor(status: number) {
    super(`Request failed with status ${String(status)}`);
    this.status = status;
  }
}

/** The overall time budget ran out (across all attempts). */
export class TimeoutError extends Error {
  override name = 'TimeoutError';

  constructor() {
    super('Request timed out');
  }
}

/** The request never reached a server (offline, DNS, CORS, connection reset…). */
export class NetworkError extends Error {
  override name = 'NetworkError';

  constructor() {
    super('Network request failed');
  }
}

/** The server answered 2xx but not with valid JSON. */
export class InvalidResponseError extends Error {
  override name = 'InvalidResponseError';
}

/** This feature's backend address isn't configured yet (see .env.example). */
export class NotConfiguredError extends Error {
  override name = 'NotConfiguredError';

  constructor() {
    super('Service is not configured');
  }
}
