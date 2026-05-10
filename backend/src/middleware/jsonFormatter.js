function jsonFormatter(req, res, next) {
  const originalJson = res.json.bind(res);
  res.json = function (data) {
    return originalJson(data);
  };
  next();
}

module.exports = jsonFormatter;
