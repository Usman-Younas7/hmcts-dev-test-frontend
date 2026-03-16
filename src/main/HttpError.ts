// Lets route handlers pass an HTTP status into the shared Express error middleware.
export class HTTPError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
