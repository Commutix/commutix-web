export class ApiError extends Error {
  status: number
  detail?: unknown

  constructor(status: number, message: string, detail?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

interface FastApiValidationIssue {
  msg?: string
  loc?: Array<string | number>
}

export function extractErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== 'object') {
    return fallback
  }

  const record = body as { detail?: unknown; message?: unknown }

  if (typeof record.detail === 'string') {
    return record.detail
  }

  if (Array.isArray(record.detail) && record.detail.length > 0) {
    const first = record.detail[0] as FastApiValidationIssue
    if (first?.msg) {
      const field = first.loc?.[first.loc.length - 1]
      return field ? `${String(field)}: ${first.msg}` : first.msg
    }
  }

  if (typeof record.message === 'string') {
    return record.message
  }

  return fallback
}
