const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader)
    return res.status(401).json({ message: "Không có token" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    next();
  } catch (err) {
    res.status(403).json({ message: "Token không hợp lệ" });
  }
};

const isDoctorOrAdmin = (req, res, next) => {
  if (req.user.role === "doctor" || req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Không đủ quyền truy cập" });
  }
};

module.exports = { verifyToken, isDoctorOrAdmin };
