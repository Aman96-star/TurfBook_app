import ApiError from '../../utils/ApiError.js';

const isStr = (v) => typeof v === 'string';

export const validateRegister = (req, res, next) => {
  const { name, email, password, phone } = req.body || {};
  const errors = [];
  if (!isStr(name) || name.trim().length < 2) errors.push('Name must be at least 2 characters');
  if (!isStr(email) || !/^\S+@\S+\.\S+$/.test(email)) errors.push('A valid email is required');
  if (!isStr(password) || password.length < 6) errors.push('Password must be at least 6 characters');
  if (phone && !/^[6-9]\d{9}$/.test(phone)) errors.push('Phone must be a valid 10-digit number');
  if (errors.length) return next(new ApiError(400, errors.join(', ')));
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  if (!isStr(email) || !isStr(password) || !email || !password) {
    return next(new ApiError(400, 'Email and password are required'));
  }
  next();
};
