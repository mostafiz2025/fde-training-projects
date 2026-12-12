import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';

const MEANING: Record<number, string> = {
  200: 'Success',
  201: 'Created',
  204: 'Done, no content',
  401: 'Not signed in, or wrong sign-in details',
  403: 'Not allowed',
  404: 'Not found, or not visible to this user',
  409: 'Conflicts with the current state',
  422: 'A field is missing or invalid',
};

export const QUERY = {
  scope: 'mine (default), to-decide, team or all. Balances have no to-decide.',
  status: 'PENDING, APPROVED, REJECTED or CANCELLED',
  search: 'Part of an employee name, Bangla or English',
  sort: 'Requests: -created_at, created_at, start_date, -start_date. Balances: name, -name.',
  year: 'Four digits; the current year in Dhaka by default',
  page: 'From 1',
  page_size: 'From 1 to 100; 20 by default',
};

export const FIELDS = {
  leave_type: { type: 'string', format: 'uuid', description: 'id from GET /leave-types' },
  start_date: { type: 'string', format: 'date' },
  end_date: { type: 'string', format: 'date' },
  reason: { type: 'string' },
  comment: { type: 'string' },
  phone: { type: 'string', description: 'Empty removes the number' },
  email: { type: 'string' },
  password: { type: 'string', format: 'password' },
  current_password: { type: 'string', format: 'password' },
  new_password: { type: 'string', format: 'password', description: 'At least 8 characters' },
};

interface Endpoint {
  summary: string;
  success: 200 | 201 | 204;
  errors: number[];
  body?: (keyof typeof FIELDS)[];
  query?: (keyof typeof QUERY)[];
  id?: boolean;
  public?: boolean;
  picture?: boolean;
}

const picture = () => [ApiConsumes('image/png', 'image/jpeg'), ApiBody({ schema: { type: 'string', format: 'binary' } })];

/** Describes one route for the OpenAPI file. */
export function Describe(endpoint: Endpoint) {
  const { summary, success, errors, body, query = [], id } = endpoint;
  return applyDecorators(
    ApiOperation({ summary }),
    ...[success, ...errors].map((status) => ApiResponse({ status, description: MEANING[status] })),
    ...query.map((name) => ApiQuery({ name, required: false, type: String, description: QUERY[name] })),
    ...(id ? [ApiParam({ name: 'id', type: String })] : []),
    ...(body
      ? [ApiBody({ schema: { type: 'object', required: body, properties: Object.fromEntries(body.map((f) => [f, FIELDS[f]])) } })]
      : []),
    ...(endpoint.picture ? picture() : []),
    ...(endpoint.public ? [] : [ApiCookieAuth('session')]),
  );
}
