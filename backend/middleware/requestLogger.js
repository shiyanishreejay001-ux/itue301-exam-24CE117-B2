module.exports = function requestLogger(req, res, next) {
  const started = process.hrtime();
  res.on('finish', () => {
    const elapsed = process.hrtime(started);
    const milliseconds = (elapsed[0] * 1000 + elapsed[1] / 1e6).toFixed(2);
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${milliseconds} ms]`);
  });
  next();
};
