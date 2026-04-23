const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "Token gerekli" });

  const token = header.split(" ")[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Geçersiz token" });
  }
}

function adminMiddleware(req, res, next) {
  if (req.user?.role !== "admin")
    return res.status(403).json({ error: "Admin yetkisi gerekli" });
  next();
}

module.exports = { authMiddleware, adminMiddleware };
