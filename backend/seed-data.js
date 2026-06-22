const mongoose = require('mongoose');

// Connect to MongoDB
const MONGODB_URI = 'mongodb+srv://aisha:Cognifyr%40Aisha@cluster1.inin5k7.mongodb.net/cogniqr?retryWrites=true&w=majority&appName=Cluster1';

mongoose.connect(MONGODB_URI);

// Define schemas
const userSchema = new mongoose.Schema({
  email: String,
  name: String,
  password: String,
  role: String,
  restaurantId: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const restaurantSchema = new mongoose.Schema({
  name: String,
  description: String,
  address: String,
  phone: String,
  email: String,
  logo: String,
  website: String,
  operatingHours: Object,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const tableSchema = new mongoose.Schema({
  number: String,
  capacity: Number,
  qrCode: String,
  isActive: Boolean,
  restaurantId: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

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

const orderItemSchema = new mongoose.Schema({
  productId: String,
  product: Object,
  quantity: Number,
  price: Number
});

const orderSchema = new mongoose.Schema({
  tableId: String,
  tableNumber: String,
  items: [orderItemSchema],
  totalAmount: Number,
  status: String,
  customerName: String,
  customerPhone: String,
  notes: String,
  restaurantId: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Restaurant = mongoose.model('Restaurant', restaurantSchema);
const Table = mongoose.model('Table', tableSchema);
const Product = mongoose.model('Product', productSchema);
const Order = mongoose.model('Order', orderSchema);

async function seedData() {
  try {
    console.log('🌱 Seeding database with sample data...');

    // Create restaurant
    const restaurant = new Restaurant({
      name: 'CogniQR Restaurant',
      description: 'A modern restaurant with digital ordering system',
      address: '123 Main Street, City, State 12345',
      phone: '+1 (555) 123-4567',
      email: 'info@cogniqr.com',
      logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop',
      website: 'https://cogniqr.com',
      operatingHours: {
        monday: '9:00 AM - 10:00 PM',
        tuesday: '9:00 AM - 10:00 PM',
        wednesday: '9:00 AM - 10:00 PM',
        thursday: '9:00 AM - 10:00 PM',
        friday: '9:00 AM - 11:00 PM',
        saturday: '10:00 AM - 11:00 PM',
        sunday: '10:00 AM - 9:00 PM'
      }
    });
    await restaurant.save();
    console.log('✅ Restaurant created');

    // Create admin user
    const adminUser = new User({
      email: 'admin@cogniqr.com',
      name: 'Admin User',
      password: 'hashedpassword123',
      role: 'admin',
      restaurantId: restaurant._id.toString()
    });
    await adminUser.save();
    console.log('✅ Admin user created');

    // Create tables
    const tables = [
      { number: '1', capacity: 4, isActive: true },
      { number: '2', capacity: 2, isActive: true },
      { number: '3', capacity: 6, isActive: true },
      { number: '4', capacity: 8, isActive: true },
      { number: '5', capacity: 4, isActive: true },
      { number: '6', capacity: 2, isActive: false }
    ];

    for (const tableData of tables) {
      const table = new Table({
        ...tableData,
        restaurantId: restaurant._id.toString()
      });
      await table.save();
    }
    console.log('✅ Tables created');

    // Create products
    const products = [
      {
        name: 'Signature Burger',
        description: 'Juicy beef patty with fresh lettuce, tomato, and our special sauce',
        price: 15.99,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
        category: 'mains',
        isRecommended: true,
        isBestSeller: false,
        isAvailable: true
      },
      {
        name: 'Truffle Pasta',
        description: 'Creamy pasta with truffle oil and parmesan cheese',
        price: 18.50,
        image: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=400&h=300&fit=crop',
        category: 'mains',
        isRecommended: true,
        isBestSeller: true,
        isAvailable: true
      },
      {
        name: 'Caesar Salad',
        description: 'Fresh romaine lettuce with caesar dressing and croutons',
        price: 12.99,
        image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400&h=300&fit=crop',
        category: 'salads',
        isRecommended: false,
        isBestSeller: false,
        isAvailable: true
      },
      {
        name: 'Chocolate Lava Cake',
        description: 'Warm chocolate cake with molten center and vanilla ice cream',
        price: 8.99,
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop',
        category: 'desserts',
        isRecommended: false,
        isBestSeller: true,
        isAvailable: true
      },
      {
        name: 'Fish & Chips',
        description: 'Crispy battered fish with golden fries and tartar sauce',
        price: 14.99,
        image: 'https://images.unsplash.com/photo-1544982503-9f984c14501a?w=400&h=300&fit=crop',
        category: 'mains',
        isRecommended: false,
        isBestSeller: false,
        isAvailable: true
      },
      {
        name: 'Margherita Pizza',
        description: 'Classic pizza with tomato sauce, mozzarella, and fresh basil',
        price: 16.99,
        image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400&h=300&fit=crop',
        category: 'mains',
        isRecommended: false,
        isBestSeller: false,
        isAvailable: true
      }
    ];

    for (const productData of products) {
      const product = new Product({
        ...productData,
        restaurantId: restaurant._id.toString()
      });
      await product.save();
    }
    console.log('✅ Products created');

    // Create sample orders
    const orders = [
      {
        tableId: tables[0].number,
        tableNumber: tables[0].number,
        items: [
          { productId: products[0].name, product: { name: products[0].name, price: products[0].price }, quantity: 2, price: products[0].price },
          { productId: products[2].name, product: { name: products[2].name, price: products[2].price }, quantity: 1, price: products[2].price }
        ],
        totalAmount: (products[0].price * 2) + products[2].price,
        status: 'preparing',
        customerName: 'John Doe',
        customerPhone: '+1 234-567-8900',
        notes: 'Extra sauce on burger'
      },
      {
        tableId: tables[1].number,
        tableNumber: tables[1].number,
        items: [
          { productId: products[1].name, product: { name: products[1].name, price: products[1].price }, quantity: 1, price: products[1].price },
          { productId: products[3].name, product: { name: products[3].name, price: products[3].price }, quantity: 1, price: products[3].price }
        ],
        totalAmount: products[1].price + products[3].price,
        status: 'ready',
        customerName: 'Jane Smith',
        customerPhone: '+1 234-567-8901',
        notes: ''
      },
      {
        tableId: tables[2].number,
        tableNumber: tables[2].number,
        items: [
          { productId: products[4].name, product: { name: products[4].name, price: products[4].price }, quantity: 3, price: products[4].price },
          { productId: products[2].name, product: { name: products[2].name, price: products[2].price }, quantity: 2, price: products[2].price }
        ],
        totalAmount: (products[4].price * 3) + (products[2].price * 2),
        status: 'pending',
        customerName: 'Mike Johnson',
        customerPhone: '+1 234-567-8902',
        notes: 'No salt on fish'
      }
    ];

    for (const orderData of orders) {
      const order = new Order({
        ...orderData,
        restaurantId: restaurant._id.toString()
      });
      await order.save();
    }
    console.log('✅ Orders created');

    console.log('🎉 Database seeded successfully!');
    console.log(`Restaurant ID: ${restaurant._id}`);
    console.log(`Admin User: admin@cogniqr.com`);
    console.log(`Tables: ${tables.length}`);
    console.log(`Products: ${products.length}`);
    console.log(`Orders: ${orders.length}`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    mongoose.connection.close();
  }
}

seedData();
