import jwt from 'jsonwebtoken';

export const auth = (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token bị thiếu hoặc không hợp lệ' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id };
    next();
  } catch {
    res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết thời gian' });
  }
};
