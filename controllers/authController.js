import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import generateToken from '../utils/generateToken.js';

// @desc Register user
export const registerUser = async (req, res) => {
  const { name, email, phone, password, sponsorId } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    let referredBy = null;
    if (sponsorId) {
      const sponsor = await User.findOne({ email: sponsorId }); // Assuming sponsorId is email
      if (!sponsor) return res.status(400).json({ message: 'Invalid Sponsor ID' });
      referredBy = sponsor._id;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, phone, password: hashedPassword, sponsorId, referredBy });
    
    if (user) {
      res.status(201).json({
        _id: user._id, name: user.name, email: user.email, phone: user.phone,
        plan: user.plan, walletBalance: user.walletBalance, token: generateToken(user._id)
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Login user
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id, name: user.name, email: user.email, phone: user.phone,
        plan: user.plan, walletBalance: user.walletBalance, token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get user profile
export const getUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (user) res.json(user);
  else res.status(404).json({ message: 'User not found' });
};