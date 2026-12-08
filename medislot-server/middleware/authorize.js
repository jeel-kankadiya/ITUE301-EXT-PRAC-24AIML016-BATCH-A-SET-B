/**
 * Role-based access control middleware.
 * Returns 403 if req.user.role is not in the allowed roles list.
 */
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: insufficient role permissions",
      });
    }
    next();
  };
}
