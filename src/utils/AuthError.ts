import ApiError from "./ApiError";

export default class AuthError extends ApiError {
  constructor(message = "Unauthorized access") {
    super(message, 401);
  }
}
