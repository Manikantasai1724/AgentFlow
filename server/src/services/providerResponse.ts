// Treat third-party JSON as untrusted until the content field has been checked.
function first(value: unknown): unknown {
  return Array.isArray(value) ? value[0] : undefined;
}

function field(value: unknown, key: string): unknown {
  if (value && typeof value === 'object' && Object.hasOwn(value, key)) {
    return Reflect.get(value, key);
  }
}

export function readOpenRouterText(json: unknown): string | undefined {
  const choice = first(field(json, 'choices'));
  const text = field(field(choice, 'message'), 'content');
  return typeof text === 'string' ? text : undefined;
}

export function readGeminiText(json: unknown): string | undefined {
  const candidate = first(field(json, 'candidates'));
  const part = first(field(field(candidate, 'content'), 'parts'));
  const text = field(part, 'text');
  return typeof text === 'string' ? text : undefined;
}
