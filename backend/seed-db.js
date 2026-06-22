const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// MongoDB connection
const MONGODB_URI = 'mongodb+srv://shaficentrric_db_user:YqRJf91Q9iQEXC9R@cluster0.comxdvq.mongodb.net/cogniqr?retryWrites=true&w=majority&appName=Cluster0';

// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  restaurantId: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Restaurant Schema
const restaurantSchema = new mongoose.Schema({
  name: String,
  description: String,
  address: String,
  city: String,
  state: String,
  zipCode: String,
  phone: String,
  email: String,
  website: String,
  isActive: Boolean,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Product Schema
const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  image: String,
  category: String,
  isRecommended: Boolean,
  isBestSeller: Boolean,
  isAvailable: Boolean,
  restaurantId: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Table Schema
const tableSchema = new mongoose.Schema({
  number: String,
  capacity: Number,
  isActive: Boolean,
  restaurantId: String,
  qrCode: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const orderSchema = new mongoose.Schema({
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true }
  }],
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'],
    default: 'pending' 
  },
  customerName: String,
  customerPhone: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Restaurant = mongoose.model('Restaurant', restaurantSchema);
const Product = mongoose.model('Product', productSchema);
const Table = mongoose.model('Table', tableSchema);
const Order = mongoose.model('Order', orderSchema);

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create restaurant
    let restaurant = await Restaurant.findOne({ name: 'CogniQR Restaurant' });
    if (!restaurant) {
      restaurant = new Restaurant({
        name: 'CogniQR Restaurant',
        description: 'A modern restaurant with digital ordering',
        address: '123 Main Street',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        phone: '+1 (555) 123-4567',
        email: 'info@cogniqr.com',
        website: 'https://cogniqr.com',
        isActive: true
      });
      await restaurant.save();
      console.log('✅ Restaurant created');
    }

    // Create admin user
    let adminUser = await User.findOne({ email: 'admin@cogniqr.com' });
    if (!adminUser) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      adminUser = new User({
        name: 'Admin User',
        email: 'admin@cogniqr.com',
        password: hashedPassword,
        role: 'admin',
        restaurantId: restaurant._id.toString()
      });
      await adminUser.save();
      console.log('✅ Admin user created');
    }

    // Create sample products
    const existingProducts = await Product.countDocuments();
    if (existingProducts === 0) {
      const products = [
        {
          name: 'Signature Burger',
          description: 'Juicy beef patty with fresh lettuce, tomato, and our special sauce',
          price: 15.99,
          image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
          category: 'mains',
          isRecommended: true,
          isBestSeller: false,
          isAvailable: true,
          restaurantId: restaurant._id.toString()
        },
        {
          name: 'Truffle Pasta',
          description: 'Creamy pasta with truffle oil and parmesan cheese',
          price: 18.50,
          image: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=400&h=300&fit=crop',
          category: 'mains',
          isRecommended: true,
          isBestSeller: true,
          isAvailable: true,
          restaurantId: restaurant._id.toString()
        },
        {
          name: 'Caesar Salad',
          description: 'Fresh romaine lettuce with caesar dressing and croutons',
          price: 12.99,
          image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400&h=300&fit=crop',
          category: 'salads',
          isRecommended: false,
          isBestSeller: false,
          isAvailable: true,
          restaurantId: restaurant._id.toString()
        },
        {
          name: 'Chocolate Lava Cake',
          description: 'Warm chocolate cake with molten center and vanilla ice cream',
          price: 8.99,
          image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop',
          category: 'desserts',
          isRecommended: false,
          isBestSeller: true,
          isAvailable: true,
          restaurantId: restaurant._id.toString()
        }
      ];

      await Product.insertMany(products);
      console.log('✅ Products created');
    }

    // Create sample tables
    const existingTables = await Table.countDocuments();
    if (existingTables === 0) {
      const tables = [
        {
          number: '1',
          capacity: 4,
          isActive: true,
          restaurantId: restaurant._id.toString()
        },
        {
          number: '2',
          capacity: 2,
          isActive: true,
          restaurantId: restaurant._id.toString()
        },
        {
          number: '3',
          capacity: 6,
          isActive: true,
          restaurantId: restaurant._id.toString()
        },
        {
          number: '4',
          capacity: 4,
          isActive: false,
          restaurantId: restaurant._id.toString()
        },
        {
          number: '5',
          capacity: 8,
          isActive: true,
          restaurantId: restaurant._id.toString()
        },
        {
          number: '6',
          capacity: 2,
          isActive: true,
          restaurantId: restaurant._id.toString()
        }
      ];

      await Table.insertMany(tables);
      console.log('✅ Tables created');
    }

    // Create sample orders
    const existingOrders = await Order.countDocuments();
    if (existingOrders === 0) {
      const dbTables = await Table.find();
      const dbProducts = await Product.find();
      
      if (dbTables.length > 0 && dbProducts.length >= 5) {
        const orders = [
          {
            tableId: dbTables[0]._id,
            items: [
              { productId: dbProducts[0]._id, quantity: 2, price: 15.99 },
              { productId: dbProducts[1]._id, quantity: 1, price: 18.50 }
            ],
          totalAmount: 50.48,
          status: 'pending',
          customerName: 'John Doe',
          customerPhone: '+1234567890',
          notes: 'Extra sauce on burger',
          createdAt: new Date()
        },
        {
          tableId: dbTables[1]._id,
          items: [
            { productId: dbProducts[2]._id, quantity: 1, price: 12.99 },
            { productId: dbProducts[3]._id, quantity: 1, price: 8.99 }
          ],
          totalAmount: 21.98,
          status: 'confirmed',
          customerName: 'Jane Smith',
          customerPhone: '+1234567891',
          notes: '',
          createdAt: new Date(Date.now() - 1000 * 60 * 30)
        },
        {
          tableId: dbTables[2]._id,
          items: [
            { productId: dbProducts[0]._id, quantity: 1, price: 15.99 },
            { productId: dbProducts[3]._id, quantity: 2, price: 5.50 }
          ],
          totalAmount: 26.99,
          status: 'preparing',
          customerName: 'Mike Johnson',
          customerPhone: '+1234567892',
          notes: 'No onions',
          createdAt: new Date(Date.now() - 1000 * 60 * 15)
        }
      ];

      await Order.insertMany(orders);
      console.log('✅ Orders created');
      }
    }

    console.log('🎉 Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
