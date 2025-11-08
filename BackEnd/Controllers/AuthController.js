// File: backend/controllers/authController.js

import User from '../models/User.Model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Helper function to generate token and set cookie
const generateTokenAndSetCookie = (res, userId, userRole) => {
  let token = jwt.sign({ userId, role: userRole }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });

  // Set JWT as an HTTP-Only cookie
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'strict', // Prevent CSRF attacks
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });
};

/**
 registerUser
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'user', // Default to 'user' if no role is provided//ok agar role nhi aaya to user hi rahega its default 
    });

    if (user) {
      // Generate token and set cookie
      generateTokenAndSetCookie(res, user._id, user.role);

      // Send user data back
      res.status(201).json({
        success:true,
        message:"Registration successfull",
        data:{
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePictureUrl: user.profilePictureUrl,
        headline: user.headline,
        skills: user.skills,
        location: user.location,
        }
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
loginUser
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email }).select('+password');

    // Check if user exists and password matches
    if (user && (await bcrypt.compare(password, user.password))) {
      // Generate token and set cookie
      generateTokenAndSetCookie(res, user._id, user.role);

      // Send user data back
      res.status(200).json({
        success:true,
        message:`${user.name} logged in successfully`,
        data:{
        _id: user._id,//here we send this data as a login to the frontend
        name: user.name,
        email: user.email,
        role: user.role,
        profilePictureUrl: user.profilePictureUrl,
        headline: user.headline,
        skills: user.skills,
        location: user.location,
        }
      });
    } else {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 LogOut user
 */
export const logoutUser = async (req, res) => {
  try {
    // Clear the cookie
    res.cookie('token', '', {
      httpOnly: true,
      expires: new Date(0), // Set expiry to a past date
    });
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};