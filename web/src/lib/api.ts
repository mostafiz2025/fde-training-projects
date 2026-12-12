/** Calls to the API through the same-origin /api proxy, with the session cookie. */
export interface FieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors: FieldError[] = [],
  ) {
    super(message);
  }

  /** The message for one field, shown beside it. */
  field(name: string): string | undefined {
    return this.errors.find((error) => error.field === name)?.message;
  }
}

export async function api<T>(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return read<T>(response);
}

/** Sends a file as it is, with its own content type. */
export async function upload(path: string, file: Blob): Promise<void> {
  const response = await fetch(`/api${path}`, { method: 'POST', headers: { 'Content-Type': file.type }, body: file });
  await read(response);
}

async function read<T>(response: Response): Promise<T> {
  const data = response.status === 204 ? undefined : await response.json().catch(() => undefined);
  if (!response.ok) throw new ApiError(response.status, data?.message ?? 'Something went wrong.', data?.errors);
  return data as T;
}

export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError(0, 'The server cannot be reached. Try again.');
}
