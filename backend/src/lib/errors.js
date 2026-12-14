/** Error that the error handler turns into a JSON response with the given HTTP status. */
export class HttpError extends Error {
  constructor(status, message, { code = 'error', fields } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}
