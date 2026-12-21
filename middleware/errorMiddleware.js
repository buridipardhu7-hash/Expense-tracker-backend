const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authorized, token missing or malformed' });
  }

  
  const token = authHeader.split(' ')[1];

  try {
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    
    req.user = { id: decoded.id };

    next(); 
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Not authorized, token expired'
        : 'Not authorized, token invalid';
    return res.status(401).json({ success: false, message });
  }
};

module.exports = { protect };
