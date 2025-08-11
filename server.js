import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import path from 'path';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/ott-platform', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('Connected to MongoDB');
}).catch((err) => {
  console.error('MongoDB connection error:', err);
});

// Content Schema
const contentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  releaseDate: { type: Date, required: true },
  characters: { type: [String], required: true },
  category: { type: String, required: true },
  rating: { type: Number, required: true },
  scenes: { type: [String], required: true },
  imagePath: { type: String, required: true },
  videoPath: { type: String, required: true },
});

const Content = mongoose.model('Content', contentSchema);

// User Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' },
  subscription: { type: Boolean, default: false },
});

const User = mongoose.model('User', userSchema);

// Seed Movies Data
const seedMovies = async () => {
  try {
    const movies = [
      {
        title: 'Inception',
        description: 'A thief who steals corporate secrets through dream infiltration.',
        releaseDate: new Date('2010-07-16'),
        characters: ['Leonardo DiCaprio', 'Ellen Page'],
        category: 'trending',
        rating: 8.8,
        scenes: ['Dream within a dream', 'Spinning top ending'],
        imagePath: 'placeholder/inception.jpg',
        videoPath: 'placeholder/inception.mp4',
      },
      {
        title: 'The Dark Knight',
        description: 'Batman faces the Joker in a battle for Gotham.',
        releaseDate: new Date('2008-07-18'),
        characters: ['Christian Bale', 'Heath Ledger'],
        category: 'trending',
        rating: 9.0,
        scenes: ['Joker interrogation', 'Hospital explosion'],
        imagePath: 'placeholder/dark-knight.jpg',
        videoPath: 'placeholder/dark-knight.mp4',
      },
    ];

    const existingMovies = await Content.find();
    if (existingMovies.length === 0) {
      console.log('Seeding movies...');
      await Content.insertMany(movies);
      console.log('Movies seeded successfully');
    } else {
      console.log('Movies already seeded, skipping...');
    }
  } catch (err) {
    console.error('Seed movies error:', err);
  }
};

// Seed Admin Users
const seedAdminUsers = async () => {
  try {
    const adminUsers = [
      { email: 'admin@gmail.com', password: 'Admin#123', role: 'admin', subscription: true },
      { email: 'madhu@gmail.com', password: 'Madhu#22$16', role: 'admin', subscription: true },
    ];

    for (const admin of adminUsers) {
      const existingUser = await User.findOne({ email: admin.email });
      if (!existingUser) {
        console.log(`Seeding admin user: ${admin.email}...`);
        const hashedPassword = await bcrypt.hash(admin.password, 10);
        const newUser = new User({
          email: admin.email,
          password: hashedPassword,
          role: admin.role,
          subscription: admin.subscription,
        });
        await newUser.save();
        console.log(`Admin user seeded successfully: ${admin.email}`);
      } else {
        console.log(`Admin user already exists, skipping: ${admin.email}`);
      }
    }
  } catch (err) {
    console.error('Seed admin users error:', err);
  }
};

// Call the seed functions
seedMovies();
seedAdminUsers();

// Routes
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Login request:', { email, password });

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, 'your_jwt_secret', { expiresIn: '1h' });
    res.json({ token, role: user.role });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});