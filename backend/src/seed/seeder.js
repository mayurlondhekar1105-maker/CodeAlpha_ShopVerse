import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';

dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@shopify.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'john1234',
    role: 'user',
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'jane1234',
    role: 'user',
  },
];

const products = [
  {
    name: 'Apple MacBook Pro 16"',
    description: 'Supercharged by Apple M3 Pro or M3 Max chip. The most powerful MacBook Pro ever.',
    price: 2499.99,
    comparePrice: 2799.99,
    category: 'Electronics',
    brand: 'Apple',
    stock: 25,
    images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500', alt: 'MacBook Pro' }],
    isFeatured: true,
    rating: 4.8,
    numReviews: 124,
    tags: ['laptop', 'apple', 'macbook'],
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading noise canceling with Auto NC Optimizer for crystal clear sound.',
    price: 379.99,
    comparePrice: 449.99,
    category: 'Electronics',
    brand: 'Sony',
    stock: 50,
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', alt: 'Sony Headphones' }],
    isFeatured: true,
    rating: 4.7,
    numReviews: 89,
    tags: ['headphones', 'sony', 'wireless'],
  },
  {
    name: 'Samsung 65" 4K QLED TV',
    description: 'Quantum HDR 32X with 4K AI Upscaling. Experience color beyond imagination.',
    price: 1299.99,
    comparePrice: 1599.99,
    category: 'Electronics',
    brand: 'Samsung',
    stock: 15,
    images: [{ url: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=500', alt: 'Samsung TV' }],
    isFeatured: true,
    rating: 4.5,
    numReviews: 67,
    tags: ['tv', 'samsung', '4k'],
  },
  {
    name: 'Nike Air Max 2024 Sneakers',
    description: 'Ultra-lightweight and breathable, perfect for everyday wear. Maximum cushioning comfort.',
    price: 129.99,
    comparePrice: 159.99,
    category: 'Clothing',
    brand: 'Nike',
    stock: 100,
    images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500', alt: 'Nike Sneakers' }],
    isFeatured: true,
    rating: 4.6,
    numReviews: 203,
    tags: ['shoes', 'nike', 'sneakers'],
  },
  {
    name: 'Levi\'s 501 Original Jeans',
    description: 'The original blue jeans. The original straight fit from thigh to ankle.',
    price: 79.99,
    comparePrice: 99.99,
    category: 'Clothing',
    brand: 'Levi\'s',
    stock: 80,
    images: [{ url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500', alt: 'Levi Jeans' }],
    isFeatured: false,
    rating: 4.4,
    numReviews: 156,
    tags: ['jeans', 'levis', 'denim'],
  },
  {
    name: 'The Lean Startup (Book)',
    description: 'How Today\'s Entrepreneurs Use Continuous Innovation to Create Radically Successful Businesses.',
    price: 19.99,
    comparePrice: 24.99,
    category: 'Books',
    brand: 'Crown Business',
    stock: 200,
    images: [{ url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=500', alt: 'Book' }],
    isFeatured: false,
    rating: 4.5,
    numReviews: 312,
    tags: ['book', 'startup', 'business'],
  },
  {
    name: 'Dyson V15 Detect Vacuum',
    description: 'Laser Detect technology reveals hidden dust. Up to 60 minutes of powerful suction.',
    price: 749.99,
    comparePrice: 899.99,
    category: 'Home & Garden',
    brand: 'Dyson',
    stock: 30,
    images: [{ url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500', alt: 'Dyson Vacuum' }],
    isFeatured: true,
    rating: 4.9,
    numReviews: 78,
    tags: ['vacuum', 'dyson', 'cleaning'],
  },
  {
    name: 'Instant Pot Duo 7-in-1',
    description: 'Replaces 7 appliances: pressure cooker, slow cooker, rice cooker, steamer, sauté, yogurt maker, and food warmer.',
    price: 89.99,
    comparePrice: 119.99,
    category: 'Home & Garden',
    brand: 'Instant Pot',
    stock: 65,
    images: [{ url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=500', alt: 'Instant Pot' }],
    isFeatured: false,
    rating: 4.7,
    numReviews: 445,
    tags: ['kitchen', 'cooking', 'appliance'],
  },
  {
    name: 'Adidas Ultraboost Running Shoes',
    description: 'Responsive cushioning returns energy with every stride. Flexible Torsion System for stability.',
    price: 189.99,
    comparePrice: 220.00,
    category: 'Sports',
    brand: 'Adidas',
    stock: 75,
    images: [{ url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500', alt: 'Adidas Shoes' }],
    isFeatured: true,
    rating: 4.6,
    numReviews: 234,
    tags: ['running', 'adidas', 'sports'],
  },
  {
    name: 'CeraVe Moisturizing Cream',
    description: 'Provides 24-hour hydration and helps restore the protective skin barrier.',
    price: 16.99,
    comparePrice: 21.99,
    category: 'Beauty',
    brand: 'CeraVe',
    stock: 300,
    images: [{ url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500', alt: 'CeraVe Cream' }],
    isFeatured: false,
    rating: 4.8,
    numReviews: 892,
    tags: ['skincare', 'moisturizer', 'beauty'],
  },
  {
    name: 'iPhone 15 Pro Max',
    description: 'Titanium design. A17 Pro chip. Pro camera system with 5x optical zoom.',
    price: 1199.99,
    comparePrice: 1299.99,
    category: 'Electronics',
    brand: 'Apple',
    stock: 40,
    images: [{ url: 'https://images.unsplash.com/photo-1696426091551-ce94a40b9d28?w=500', alt: 'iPhone 15 Pro' }],
    isFeatured: true,
    rating: 4.9,
    numReviews: 567,
    tags: ['iphone', 'apple', 'smartphone'],
  },
  {
    name: 'LEGO Star Wars Millennium Falcon',
    description: 'Build the iconic Millennium Falcon with 7,541 pieces. Perfect for adult fans.',
    price: 849.99,
    comparePrice: 999.99,
    category: 'Toys',
    brand: 'LEGO',
    stock: 20,
    images: [{ url: 'https://images.unsplash.com/photo-1578652520385-c05f6f3c2a57?w=500', alt: 'LEGO' }],
    isFeatured: false,
    rating: 4.9,
    numReviews: 143,
    tags: ['lego', 'starwars', 'toys'],
  },
];

const importData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Order.deleteMany();
    await Product.deleteMany();
    await Cart.deleteMany();
    await User.deleteMany();

    // Insert users
    const createdUsers = await User.insertMany(users);
    console.log(`✅ ${createdUsers.length} users created`);

    // Insert products
    const createdProducts = await Product.insertMany(products);
    console.log(`✅ ${createdProducts.length} products created`);

    console.log('\n🎉 Data imported successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('  Admin: admin@shopify.com / admin123');
    console.log('  User:  john@example.com / john1234');
    console.log('  User:  jane@example.com / jane1234');

    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();

    await Order.deleteMany();
    await Product.deleteMany();
    await Cart.deleteMany();
    await User.deleteMany();

    console.log('🗑️  Data destroyed!');
    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '--destroy') {
  destroyData();
} else {
  importData();
}
