/** Base class for expected (operational) errors that map to an HTTP status. */
export class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.isOperational = true;
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad request') { super(message, 400); }
}
export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') { super(message, 401); }
}
export class ForbiddenError extends AppError {
  constructor(message = 'You do not have access to this resource') { super(message, 403); }
}
export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') { super(message, 404); }
}
export class ConflictError extends AppError {
  constructor(message = 'Conflict') { super(message, 409); }
}
