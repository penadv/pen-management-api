export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.name = new.target.name;
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found") {
    super(message, 404, "NOT_FOUND");
  }
}

export class ValidationError extends AppError {
  constructor() {
    super("Validation error", 400, "VALIDATION_ERROR");
  }
}

export class BadRequestError extends AppError {
  constructor() {
    super("Bad request error", 400, "BAD_REQUEST");
  }
}

export class ServiceUnavailableError extends AppError {
  constructor() {
    super("DB not available", 503, "DB_UNAVAILABLE");
  }
}

export class MethodNotAllowedError extends AppError {
  constructor() {
    super("Method is not allowed", 405, "METHOD_NOT_ALLOWED");
  }
}
