const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  // try {
  //   const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_skillforge_jwt_key_12345!@');
  //   req.userId = decoded.userId;
  //   next();
  // } catch (error) {
  //   return res.status(401).json({ error: 'Invalid or expired token.' });
  // }

  try {
    console.log("Auth header:", authHeader);
    console.log("Token:", token);

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'super_secret_skillforge_jwt_key_12345!@'
    );

    console.log("Decoded token:", decoded);

    req.userId = decoded.userId;
    next();
  } catch (error) {
    console.error("JWT verification failed:", error.message);

    return res.status(401).json({
      error: "Invalid or expired token."
    });
  }
};

module.exports = authMiddleware;
