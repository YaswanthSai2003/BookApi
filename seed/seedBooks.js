const { sequelize } = require('../config/db');
const Book = require('../models/book');

async function seed() {
  try {
    await Book.bulkCreate([
      { title: 'Atomic Habits', author: 'James Clear', description: 'A practical guide to building good habits.' },
      { title: 'Deep Work', author: 'Cal Newport', description: 'Rules for focused success in a distracted world.' },
      { title: 'The Alchemist', author: 'Paulo Coelho', description: 'A story about following your dreams.' }
    ]);

    console.log('Books seeded successfully');
    process.exit(0);
  } catch (err) {
    console.log('Seed error:', err.message);
    process.exit(1);
  }
}

seed();