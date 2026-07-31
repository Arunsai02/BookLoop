/**
 * Seed script — inserts a demo user plus 10 sample book listings.
 * Run with: npm run seed
 * Safe to re-run: it clears previous seed data (demo user + their listings/books) first.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('../config');
const User = require('../models/User.model');
const Book = require('../models/Book.model');
const Listing = require('../models/Listing.model');

const DEMO_EMAIL = 'demo@bookloop.test';

const sampleBooks = [
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'self-help',
    condition: 'good',
    type: 'sell',
    price: 350,
    description: 'A proven framework for improving every day. Lightly used, no markings.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/0735211299-L.jpg',
    city: 'Bengaluru',
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    genre: 'non-fiction',
    condition: 'like-new',
    type: 'sell',
    price: 420,
    description: 'A sweeping look at the history of our species. Barely touched.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/0062316095-L.jpg',
    city: 'Mumbai',
  },
  {
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    genre: 'fiction',
    condition: 'fair',
    type: 'exchange',
    exchangePreference: 'Looking for other fantasy or sci-fi novels',
    description: 'Well-loved copy, some cover wear but pages intact.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/054792822X-L.jpg',
    city: 'Delhi',
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    genre: 'sci-fi',
    condition: 'good',
    type: 'sell',
    price: 400,
    description: 'Classic sci-fi epic in great condition.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/0441013597-L.jpg',
    city: 'Bengaluru',
  },
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    genre: 'romance',
    condition: 'new',
    type: 'sell',
    price: 250,
    description: 'Brand new copy, never opened.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/1503290566-L.jpg',
    city: 'Pune',
  },
  {
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    genre: 'non-fiction',
    condition: 'good',
    type: 'sell',
    price: 380,
    description: 'A deep dive into the two systems that drive the way we think.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/0374533555-L.jpg',
    city: 'Hyderabad',
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    genre: 'fiction',
    condition: 'like-new',
    type: 'exchange',
    exchangePreference: 'Open to any inspirational or philosophical fiction',
    description: 'A modern classic about following your dreams.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/0062315005-L.jpg',
    city: 'Chennai',
  },
  {
    title: 'Educated',
    author: 'Tara Westover',
    genre: 'biography',
    condition: 'good',
    type: 'exchange',
    exchangePreference: 'Looking for other memoirs or non-fiction',
    description: 'A powerful memoir about the transformative power of education.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/0399590501-L.jpg',
    city: 'Bengaluru',
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    genre: 'academic',
    condition: 'fair',
    type: 'sell',
    price: 600,
    description: 'CLRS — the standard algorithms textbook. Some highlighting inside.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/0262033844-L.jpg',
    city: 'Kolkata',
  },
  {
    title: '1984',
    author: 'George Orwell',
    genre: 'fiction',
    condition: 'good',
    type: 'sell',
    price: 220,
    description: 'The dystopian classic. Good condition, spine intact.',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/0451524934-L.jpg',
    city: 'Mumbai',
  },
];

const seed = async () => {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB for seeding...');

  // Clean up any previous seed run so this script is safely re-runnable
  const existingDemoUser = await User.findOne({ email: DEMO_EMAIL });
  if (existingDemoUser) {
    const oldListings = await Listing.find({ owner: existingDemoUser._id });
    const bookIds = oldListings.map((l) => l.book);
    await Listing.deleteMany({ owner: existingDemoUser._id });
    await Book.deleteMany({ _id: { $in: bookIds } });
    await User.deleteOne({ _id: existingDemoUser._id });
    console.log('Cleared previous seed data.');
  }

  const hashedPassword = await bcrypt.hash('Password123', 12);
  const demoUser = await User.create({
    name: 'Demo Seller',
    email: DEMO_EMAIL,
    password: hashedPassword,
    bio: 'This account was created by the BookLoop seed script.',
    location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    favoriteGenres: ['fiction', 'sci-fi', 'non-fiction'],
  });
  console.log(`Created demo user: ${demoUser.email} (password: Password123)`);

  for (const item of sampleBooks) {
    const book = await Book.create({
      title: item.title,
      author: item.author,
      genre: item.genre,
      description: item.description,
      coverImageUrl: item.coverImageUrl,
      isbn: '',
      images: [],
    });

    await Listing.create({
      book: book._id,
      owner: demoUser._id,
      type: item.type,
      condition: item.condition,
      price: item.price,
      exchangePreference: item.exchangePreference || '',
      location: { city: item.city, state: '' },
      status: 'active',
    });

    console.log(`  + ${item.title}`);
  }

  console.log(`\nDone — seeded ${sampleBooks.length} listings.`);
  console.log(`Log in as ${DEMO_EMAIL} / Password123 to manage these listings, or just browse them as any user.`);

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
