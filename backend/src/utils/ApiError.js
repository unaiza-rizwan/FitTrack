class ApiError extends Error {
  constructor(status, message, details, errorCode) {
    super(message);
    this.status = status;
    this.details = details;
    this.errorCode = errorCode; // machine readable, e.g. EMAIL_NOT_VERIFIED
  }
}
module.exports = ApiError;
