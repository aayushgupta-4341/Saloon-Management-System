const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { fail } = require("../utils/response");

// Checks that the user is logged in. The token comes in the "Authorization: Bearer <token>" header.
async function protect(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return fail(res, 401, "Please log in to continue");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return fail(res, 401, "Please log in to continue");
    if (user.status !== "active") return fail(res, 403, "Your account is suspended");
    req.user = user;
    next();
  } catch (error) {
    return fail(res, 401, "Your session has expired. Please log in again");
  }
}

// Like protect, but guests are allowed too. If a valid token is sent, req.user is set.
async function optionalAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && user.status === "active") req.user = user;
    } catch (error) {
      // a bad token is ignored, the visitor is treated as a guest
    }
  }
  next();
}

// Allows only some roles, for example onlyRoles("admin")
function onlyRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return fail(res, 403, "You do not have permission to do this");
    next();
  };
}

module.exports = { protect, optionalAuth, onlyRoles };
