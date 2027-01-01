const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authorization header provided.'
    });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Invalid token format. Expected Bearer <token>'
    });
  }

  const token = parts[1];
  const secret = process.env.JWT_SECRET || 'portfolio_admin_secret_key_2024_change_in_production';

  jwt.verify(token, secret, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token.'
      });
    }

    req.user = decoded;
    req.admin = decoded;
    next();
  });
}

module.exports = {
  authenticateToken
};
