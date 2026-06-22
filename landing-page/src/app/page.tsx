'use client'

import { motion } from 'framer-motion'
import { 
  QrCode, 
  Smartphone, 
  Clock, 
  Users, 
  BarChart3, 
  Shield, 
  CheckCircle,
  ArrowRight,
  Star,
  Menu,
  CreditCard,
  Headphones
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-white">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-cream-200 sticky top-0 z-50">
        <div className="container-max section-padding">
          <div className="flex items-center justify-between">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-3"
            >
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <QrCode className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-navy-800">CogniQR</span>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="hidden md:flex items-center space-x-8"
            >
              <Link href="#features" className="text-navy-600 hover:text-primary-600 transition-colors">Features</Link>
              <Link href="#how-it-works" className="text-navy-600 hover:text-primary-600 transition-colors">How It Works</Link>
              <Link href="#pricing" className="text-navy-600 hover:text-primary-600 transition-colors">Pricing</Link>
              <Link href="/admin-dashboard" className="btn-secondary">Admin Login</Link>
              <Link href="/user-dashboard" className="btn-primary">Get Started</Link>
            </motion.div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="section-padding">
        <div className="container-max">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl lg:text-6xl font-bold text-navy-800 leading-tight mb-6">
                Revolutionize Your
                <span className="text-primary-600 block">Restaurant Experience</span>
              </h1>
              <p className="text-xl text-navy-600 mb-8 leading-relaxed">
                Transform your restaurant with our intelligent QR-based booking and ordering system. 
                Streamline operations, enhance customer experience, and boost your revenue.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/user-dashboard" className="btn-primary text-lg px-8 py-4">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2 inline" />
                </Link>
                <Link href="#demo" className="btn-secondary text-lg px-8 py-4">
                  Watch Demo
                </Link>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-primary-100 to-primary-200 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                    <QrCode className="w-6 h-6 text-navy-600" />
                  </div>
                  <div className="text-center">
                    <h3 className="text-xl font-semibold text-navy-800 mb-2">Scan to Order</h3>
                    <div className="w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                      <QrCode className="w-24 h-24 text-gray-400" />
                    </div>
                    <p className="text-navy-600">Point your camera at the QR code</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="section-padding bg-white">
        <div className="container-max">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-navy-800 mb-6">Powerful Features</h2>
            <p className="text-xl text-navy-600 max-w-3xl mx-auto">
              Everything you need to modernize your restaurant and provide an exceptional customer experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <QrCode className="w-8 h-8" />,
                title: "QR Code Ordering",
                description: "Customers scan QR codes to access digital menus and place orders instantly."
              },
              {
                icon: <Smartphone className="w-8 h-8" />,
                title: "Mobile-First Design",
                description: "Responsive design that works perfectly on all devices and screen sizes."
              },
              {
                icon: <Clock className="w-8 h-8" />,
                title: "Real-Time Updates",
                description: "Live order tracking and instant notifications for both staff and customers."
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: "Table Management",
                description: "Efficient table assignment and capacity management with QR code generation."
              },
              {
                icon: <BarChart3 className="w-8 h-8" />,
                title: "Analytics Dashboard",
                description: "Comprehensive insights into sales, popular items, and customer behavior."
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: "Secure & Reliable",
                description: "Enterprise-grade security with 99.9% uptime guarantee."
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-cream-50 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300"
              >
                <div className="text-primary-600 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-navy-800 mb-3">{feature.title}</h3>
                <p className="text-navy-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="section-padding bg-gradient-to-br from-primary-50 to-cream-50">
        <div className="container-max">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-navy-800 mb-6">How It Works</h2>
            <p className="text-xl text-navy-600 max-w-3xl mx-auto">
              Get started in minutes with our simple 3-step process.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Set Up Your Restaurant",
                description: "Create your restaurant profile, add menu items, and configure table settings.",
                icon: <Menu className="w-12 h-12" />
              },
              {
                step: "02",
                title: "Generate QR Codes",
                description: "Generate custom QR codes for each table with your restaurant branding.",
                icon: <QrCode className="w-12 h-12" />
              },
              {
                step: "03",
                title: "Start Taking Orders",
                description: "Customers scan QR codes, browse your menu, and place orders seamlessly.",
                icon: <CheckCircle className="w-12 h-12" />
              }
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="text-center"
              >
                <div className="bg-primary-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
                  {step.step}
                </div>
                <div className="text-primary-600 mb-4 flex justify-center">{step.icon}</div>
                <h3 className="text-2xl font-semibold text-navy-800 mb-4">{step.title}</h3>
                <p className="text-navy-600 text-lg">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl font-bold text-navy-800 mb-6">
                Why Choose CogniQR?
              </h2>
              <p className="text-xl text-navy-600 mb-8">
                Join thousands of restaurants already using CogniQR to transform their operations and delight their customers.
              </p>
              
              <div className="space-y-6">
                {[
                  "Reduce wait times by 40%",
                  "Increase average order value by 25%",
                  "Eliminate paper menus and reduce costs",
                  "Real-time order tracking and management",
                  "24/7 customer support",
                  "Easy integration with existing POS systems"
                ].map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="flex items-center space-x-3"
                  >
                    <CheckCircle className="w-6 h-6 text-primary-600 flex-shrink-0" />
                    <span className="text-navy-700 text-lg">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-primary-100 to-primary-200 rounded-3xl p-8"
            >
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h3 className="text-2xl font-semibold text-navy-800 mb-6 text-center">Customer Reviews</h3>
                <div className="space-y-6">
                  {[
                    {
                      name: "Sarah Johnson",
                      role: "Restaurant Owner",
                      rating: 5,
                      comment: "CogniQR transformed our restaurant operations. Orders are faster, customers are happier, and our revenue increased by 30%!"
                    },
                    {
                      name: "Mike Chen",
                      role: "Manager",
                      rating: 5,
                      comment: "The QR system is incredibly easy to use. Our staff loves the real-time order tracking and customers love the convenience."
                    }
                  ].map((review, index) => (
                    <div key={index} className="border-l-4 border-primary-600 pl-4">
                      <div className="flex items-center mb-2">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                        ))}
                      </div>
                      <p className="text-navy-700 mb-2">"{review.comment}"</p>
                      <p className="text-sm text-navy-600 font-medium">{review.name} - {review.role}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="container-max text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Transform Your Restaurant?
            </h2>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Join thousands of restaurants already using CogniQR. Start your free trial today and see the difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/user-dashboard" className="bg-white text-primary-600 hover:bg-cream-50 font-medium py-4 px-8 rounded-lg transition-colors duration-200 text-lg">
                Start Free Trial
              </Link>
              <Link href="/admin-dashboard" className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-medium py-4 px-8 rounded-lg transition-colors duration-200 text-lg">
                Admin Login
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-800 text-white section-padding">
        <div className="container-max">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                  <QrCode className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold">CogniQR</span>
              </div>
              <p className="text-navy-300">
                Revolutionizing restaurant operations with intelligent QR-based solutions.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-navy-300">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="#demo" className="hover:text-white transition-colors">Demo</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-navy-300">
                <li><Link href="#" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Documentation</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-navy-300">
                <li><Link href="#" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-navy-700 mt-12 pt-8 text-center text-navy-300">
            <p>&copy; 2024 CogniQR. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}


