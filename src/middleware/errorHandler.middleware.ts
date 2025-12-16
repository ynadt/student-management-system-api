export const errorHandler = (err: any, _req: any, res: any, _next: any) => {
  if (err.name === 'ZodError') {
    return res.status(400).json(err.errors);
  }

  res.status(400).json({
    message: err.message || 'Unexpected error'
  });
};
