import express from 'express';
import jwt from 'jsonwebtoken';
import { Artisan } from '../models/Artisan';
import { Buyer } from '../models/Buyer';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'karigarai-super-secret-key-change-in-prod';

// Register Artisan
router.post('/register-artisan', async (req, res) => {
  try {
    const { name, email, password, phone, location, state, district, craftType, category, experienceYears, organization, clusterLocation } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ error: 'Name, email, password, and phone are required.' });
    }

    const existingArtisan = await Artisan.findOne({ email });
    if (existingArtisan) {
      return res.status(400).json({ error: 'Email is already registered as an artisan.' });
    }

    const newArtisan = new Artisan({
      name,
      email,
      password,
      phone,
      location,
      state,
      district,
      craftType,
      category,
      experienceYears,
      organization,
      clusterLocation,
      role: 'artisan',
    });

    await newArtisan.save();

    const token = jwt.sign({ id: newArtisan._id, role: newArtisan.role }, JWT_SECRET, { expiresIn: '7d' });

    // Exclude password from response
    const artisanObj = newArtisan.toObject() as any;
    delete artisanObj.password;
    
    // Send back id mapping to _id for backward compatibility
    artisanObj.id = artisanObj._id.toString();

    res.status(201).json({ success: true, artisan: artisanObj, token });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Register Buyer
router.post('/register-buyer', async (req, res) => {
  try {
    const { name, email, password, phone, location, state, district, organization, businessType } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ error: 'Name, email, password, and phone are required.' });
    }

    const existingBuyer = await Buyer.findOne({ email });
    if (existingBuyer) {
      return res.status(400).json({ error: 'Email is already registered as a buyer.' });
    }

    const newBuyer = new Buyer({
      name,
      email,
      password,
      phone,
      location,
      state,
      district,
      organization,
      businessType,
      role: 'buyer',
    });

    await newBuyer.save();

    const token = jwt.sign({ id: newBuyer._id, role: newBuyer.role }, JWT_SECRET, { expiresIn: '7d' });

    // Exclude password from response
    const buyerObj = newBuyer.toObject() as any;
    delete buyerObj.password;

    // Send back id mapping to _id for backward compatibility
    buyerObj.id = buyerObj._id.toString();

    res.status(201).json({ success: true, buyer: buyerObj, token });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ error: 'Email, password, and role are required.' });
    }

    let user: any = null;
    
    if (role === 'artisan') {
      user = await Artisan.findOne({ email });
    } else if (role === 'buyer') {
      user = await Buyer.findOne({ email });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    const userObj = user.toObject() as any;
    delete userObj.password;
    userObj.id = userObj._id.toString();

    res.json({ success: true, user: userObj, token });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Verify token route
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'No token provided' });

    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    let user: any = null;
    if (decoded.role === 'artisan') {
      user = await Artisan.findById(decoded.id);
    } else if (decoded.role === 'buyer') {
      user = await Buyer.findById(decoded.id);
    }

    if (!user) return res.status(404).json({ error: 'User not found' });

    const userObj = user.toObject() as any;
    delete userObj.password;
    userObj.id = userObj._id.toString();

    res.json({ success: true, user: userObj });
  } catch (err: any) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
});

export { router as authRouter, JWT_SECRET };
