export const errorHandler = (error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }

  const status = error.status ?? 500;
  const payload = {
    error: {
      message: status === 500 ? "Internal server error" : error.message
    }
  };

  if (process.env.NODE_ENV !== "production" && status === 500) {
    payload.error.stack = error.stack;
  }

  response.status(status).json(payload);
};
