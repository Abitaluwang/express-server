import ApiError from "./ApiError";

export default class ValidationError extends ApiError {
  constructor(message = "Invalid request data") {
    super(message, 400);
  }
}
