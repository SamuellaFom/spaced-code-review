import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fullFormats } from 'ajv-formats/dist/formats';
import OpenAPIResponseValidator from 'openapi-response-validator';
import type { OpenAPIV3 } from 'openapi-types';
import type { Response } from 'supertest';
import { parse } from 'yaml';

const SWAGGER_PATH = resolve(__dirname, '../../../docs/swagger.yaml');
const JSON_MEDIA_TYPE = 'application/json';

const HTTP_METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'] as const;
type HttpMethod = (typeof HTTP_METHODS)[number];

interface ContractOperation {
  readonly label: string;
  readonly responses: Readonly<Record<string, OpenAPIV3.ResponseObject>>;
  readonly validator: OpenAPIResponseValidator;
}

/** Formats used by the contract. The validator only accepts functions and skips the rest. */
const CONTRACT_FORMATS = {
  uuid: toFormatFunction(fullFormats.uuid),
  date: toFormatFunction(fullFormats.date),
};

const contract = loadContract();
const operations = new Map<string, ContractOperation>();

/**
 * Fails when a Supertest response does not respect docs/swagger.yaml: unknown route,
 * undocumented status code, non-JSON body where JSON is expected, or a body that does not
 * match the documented schema (field names, enums, formats, required fields…).
 */
export function expectToMatchSwagger(response: Response): void {
  const { method, path } = requestOf(response);
  const operation = findOperation(method, path);
  const status = String(response.status);
  const documented = operation.responses[status];

  if (!documented) {
    const known = Object.keys(operation.responses).join(', ');
    throw new Error(
      `${operation.label} : statut HTTP ${status} non documenté dans le Swagger (documentés : ${known}).`,
    );
  }

  if (!documented.content?.[JSON_MEDIA_TYPE]) {
    return;
  }

  const contentType = String(response.headers['content-type'] ?? '');
  if (mediaTypeOf(contentType) !== JSON_MEDIA_TYPE) {
    throw new Error(
      `${operation.label} ${status} : le Swagger attend ${JSON_MEDIA_TYPE}, reçu "${contentType}".`,
    );
  }

  const error = operation.validator.validateResponse(status, response.body);
  if (error) {
    throw new Error(
      `${operation.label} ${status} : la réponse ne respecte pas le Swagger.\n` +
        `${JSON.stringify(error.errors, null, 2)}\nCorps reçu : ${JSON.stringify(response.body)}`,
    );
  }
}

function loadContract(): OpenAPIV3.Document {
  const document: unknown = parse(readFileSync(SWAGGER_PATH, 'utf8'));
  return toJsonSchemaBounds(document) as OpenAPIV3.Document;
}

/**
 * OpenAPI 3.0 writes `minimum: 0, exclusiveMinimum: true`, which Ajv (JSON Schema 2019+)
 * rejects. Rewrites it as `exclusiveMinimum: 0` (same for the maximum).
 */
function toJsonSchemaBounds(node: unknown): unknown {
  if (Array.isArray(node)) {
    return node.map(toJsonSchemaBounds);
  }
  if (typeof node !== 'object' || node === null) {
    return node;
  }

  const schema: Record<string, unknown> = Object.fromEntries(
    Object.entries(node).map(([key, value]) => [key, toJsonSchemaBounds(value)]),
  );
  for (const [exclusive, inclusive] of [
    ['exclusiveMinimum', 'minimum'],
    ['exclusiveMaximum', 'maximum'],
  ] as const) {
    if (schema[exclusive] === true) {
      schema[exclusive] = schema[inclusive];
      delete schema[inclusive];
    } else if (schema[exclusive] === false) {
      delete schema[exclusive];
    }
  }
  return schema;
}

function requestOf(response: Response): { method: HttpMethod; path: string } {
  const request: unknown = (response as { req?: unknown }).req;
  if (
    typeof request !== 'object' ||
    request === null ||
    !('method' in request) ||
    !('path' in request) ||
    typeof request.method !== 'string' ||
    typeof request.path !== 'string'
  ) {
    throw new Error('expectToMatchSwagger attend une réponse Supertest.');
  }

  const method = request.method.toLowerCase();
  if (!isHttpMethod(method)) {
    throw new Error(`Méthode HTTP inconnue : ${request.method}.`);
  }
  return { method, path: request.path.split('?')[0] };
}

function findOperation(method: HttpMethod, path: string): ContractOperation {
  for (const [template, pathItem] of Object.entries(contract.paths)) {
    const operation = pathItem?.[method];
    if (operation && templateToRegExp(template).test(path)) {
      return cachedOperation(`${method.toUpperCase()} ${template}`, operation);
    }
  }
  throw new Error(`${method.toUpperCase()} ${path} ne figure pas dans le Swagger.`);
}

function cachedOperation(label: string, operation: OpenAPIV3.OperationObject): ContractOperation {
  const cached = operations.get(label);
  if (cached) {
    return cached;
  }

  const responses = inlineResponses(label, operation.responses);
  const created: ContractOperation = {
    label,
    responses,
    validator: new OpenAPIResponseValidator({
      responses,
      components: contract.components,
      customFormats: CONTRACT_FORMATS,
    }),
  };
  operations.set(label, created);
  return created;
}

function inlineResponses(
  label: string,
  responses: OpenAPIV3.ResponsesObject,
): Record<string, OpenAPIV3.ResponseObject> {
  return Object.fromEntries(
    Object.entries(responses).map(([status, response]) => {
      if ('$ref' in response) {
        throw new Error(`${label} ${status} : les réponses en $ref ne sont pas prises en charge.`);
      }
      return [status, response];
    }),
  );
}

/** `/cards/{cardId}/review` → /^\/cards\/[^/]+\/review$/ */
function templateToRegExp(template: string): RegExp {
  const pattern = template
    .split(/(\{[^/}]+\})/)
    .map((segment) =>
      segment.startsWith('{') ? '[^/]+' : segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    )
    .join('');
  return new RegExp(`^${pattern}$`);
}

function toFormatFunction(format: unknown): (value: string) => boolean {
  if (format instanceof RegExp) {
    return (value) => format.test(value);
  }
  if (typeof format === 'object' && format !== null && 'validate' in format) {
    return toFormatFunction(format.validate);
  }
  if (typeof format === 'function') {
    return (value) => format(value) === true;
  }
  throw new Error(`Format de validation non pris en charge : ${String(format)}.`);
}

/** `application/json; charset=utf-8` → `application/json` (parameters such as charset are ignored). */
function mediaTypeOf(contentType: string): string {
  return contentType.split(';', 1)[0].trim().toLowerCase();
}

function isHttpMethod(method: string): method is HttpMethod {
  return (HTTP_METHODS as readonly string[]).includes(method);
}
