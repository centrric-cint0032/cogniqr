// Single-file backend server for CogniQR
// This is a simplified version that can be run as a single file

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const { BlobServiceClient, StorageSharedKeyCredential } = require('@azure/storage-blob');

const app = express();
const PORT = process.env.PORT || 3001;

// Environment variables
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://aisha:Cognifyr%40Aisha@cluster1.inin5k7.mongodb.net/cogniqr?retryWrites=true&w=majority&appName=Cluster1';
const JWT_SECRET = process.env.JWT_SECRET || 'cogniqr-super-secret-jwt-key-2024';
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '7d';
const AZURE_STORAGE_ACCOUNT = process.env.AZURE_STORAGE_ACCOUNT || 'cogniqr';
const AZURE_STORAGE_KEY = process.env.AZURE_STORAGE_KEY || 'your_azure_storage_key';
const AZURE_CONTAINER_NAME = process.env.AZURE_CONTAINER_NAME || 'uploads';
const CORS_ORIGINS = process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:3002,http://localhost:3003';

// Middleware
app.use(helmet());
app.use(cors({
  origin: CORS_ORIGINS.split(','),
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/auth', limiter);

// MongoDB connection
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Schemas
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ['admin', 'user'], default: 'user' },
  restaurantId: { type: String },
}, { timestamps: true });

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  logo: String,
  address: String,
  phone: String,
  ownerId: { type: String, required: true },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  image: String,
  category: { type: String, required: true },
  isRecommended: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  restaurantId: { type: String, required: true },
}, { timestamps: true });

const tableSchema = new mongoose.Schema({
  number: { type: String, required: true },
  capacity: { type: Number, required: true },
  restaurantId: { type: String, required: true },
  qrCode: String,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema({
  tableId: { type: String, required: true },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    required: true, 
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'],
    default: 'pending'
  },
  customerName: String,
  customerPhone: String,
  notes: String,
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Restaurant = mongoose.model('Restaurant', restaurantSchema);
const Product = mongoose.model('Product', productSchema);
const Table = mongoose.model('Table', tableSchema);
const Order = mongoose.model('Order', orderSchema);

// Azure Blob Storage setup
const sharedKeyCredential = new StorageSharedKeyCredential(AZURE_STORAGE_ACCOUNT, AZURE_STORAGE_KEY);
const blobServiceClient = new BlobServiceClient(
  `https://${AZURE_STORAGE_ACCOUNT}.blob.core.windows.net`,
  sharedKeyCredential
);

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role = 'user' } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { email: user.email, sub: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );

    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { email: user.email, sub: user._id, role: user.role, restaurantId: user.restaurantId },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );

    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        restaurantId: user.restaurantId,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Products routes
app.get('/api/products', async (req, res) => {
  try {
    const { restaurantId } = req.query;
    const filter = restaurantId ? { restaurantId } : {};
    const products = await Product.find(filter);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/products/recommended', async (req, res) => {
  try {
    const { restaurantId } = req.query;
    const filter = restaurantId ? { isRecommended: true, restaurantId } : { isRecommended: true };
    const products = await Product.find(filter);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/products/best-sellers', async (req, res) => {
  try {
    const { restaurantId } = req.query;
    const filter = restaurantId ? { isBestSeller: true, restaurantId } : { isBestSeller: true };
    const products = await Product.find(filter);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/products', authenticateToken, async (req, res) => {
  try {
    const productData = {
      ...req.body,
      restaurantId: req.user.restaurantId || req.body.restaurantId,
    };
    const product = new Product(productData);
    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tables routes
app.get('/api/tables', async (req, res) => {
  try {
    const { restaurantId } = req.query;
    const filter = restaurantId ? { restaurantId } : {};
    const tables = await Table.find(filter);
    res.json(tables);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tables', authenticateToken, async (req, res) => {
  try {
    const tableData = {
      ...req.body,
      restaurantId: req.user.restaurantId || req.body.restaurantId,
    };
    const table = new Table(tableData);
    await table.save();

    // Generate QR code
    const qrCodeUrl = `http://localhost:3003/table/${table._id}`;
    const qrCode = await QRCode.toDataURL(qrCodeUrl);
    table.qrCode = qrCode;
    await table.save();

    res.json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'Test endpoint working' });
});

// Orders routes
app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('tableId')
      .populate('items.productId')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { tableId, items, customerName, customerPhone, notes } = req.body;

    // Verify table exists
    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    // Get products and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ error: `Product with ID ${item.productId} not found` });
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
      });
    }

    const order = new Order({
      tableId,
      items: orderItems,
      totalAmount,
      customerName,
      customerPhone,
      notes,
    });

    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload route
app.post('/api/upload', authenticateToken, async (req, res) => {
  try {
    // This is a simplified upload - in production, you'd use multer
    res.json({ 
      success: true, 
      message: 'Upload endpoint ready - implement with multer for file uploads',
      url: 'https://example.com/uploaded-file.jpg'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 CogniQR Backend Server running on port ${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
  console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;


