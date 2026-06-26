'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  Menu, 
  QrCode, 
  ShoppingCart, 
  Settings, 
  LogOut,
  X,
  ChevronLeft,
  Receipt
} from 'lucide-react'
import Image from 'next/image'

interface SidebarProps {
  children: React.ReactNode
}

interface SidebarLinkProps {
  href: string
  icon: React.ReactNode
  label: string
  isActive: boolean
}

const SidebarLink = ({ href, icon, label, isActive }: SidebarLinkProps) => {
  return (
    <Link
      href={href}
      className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
        isActive
          ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-600'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      <span className="flex-shrink-0">{icon}</span>
      <span className="font-medium">{label}</span>
    </Link>
  )
}

const Logo = () => (
  <div className="flex items-center space-x-3 px-4 py-4">
    <div className="h-10 w-10 rounded-lg flex items-center justify-center overflow-hidden bg-primary-100">
      <Image
        src="/logo.png"
        alt="CogniQR Logo"
        width={40}
        height={40}
        className="object-contain"
      />
    </div>
    <div>
      <h1 className="text-xl font-bold text-navy-800">CogniQR</h1>
      <p className="text-sm text-gray-500">Admin Dashboard</p>
    </div>
  </div>
)

const LogoIcon = () => (
  <div className="flex items-center justify-center px-4 py-4">
    <div className="h-10 w-10 rounded-lg flex items-center justify-center overflow-hidden bg-primary-100">
      <Image
        src="/logo.png"
        alt="CogniQR Logo"
        width={40}
        height={40}
        className="object-contain"
      />
    </div>
  </div>
)

export default function Sidebar({ children }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const pathname = usePathname()

  const links = [
    {
      href: '/',
      icon: <LayoutDashboard className="h-5 w-5" />,
      label: 'Dashboard'
    },
    {
      href: '/menu',
      icon: <Menu className="h-5 w-5" />,
      label: 'Menu Management'
    },
    {
      href: '/tables',
      icon: <QrCode className="h-5 w-5" />,
      label: 'Table Management'
    },
    {
      href: '/orders',
      icon: <ShoppingCart className="h-5 w-5" />,
      label: 'Orders'
    },
    {
      href: '/billing',
      icon: <Receipt className="h-5 w-5" />,
      label: 'Tables & Billing'
    },
    {
      href: '/settings',
      icon: <Settings className="h-5 w-5" />,
      label: 'Settings'
    }
  ]

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <motion.div
        className={`hidden md:flex flex-col bg-white shadow-lg transition-all duration-300 ${
          isCollapsed ? 'w-16' : 'w-64'
        }`}
        animate={{ width: isCollapsed ? 64 : 256 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {!isCollapsed && <Logo />}
          {isCollapsed && <LogoIcon />}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft 
              className={`h-4 w-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} 
            />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {links.map((link) => (
            <SidebarLink
              key={link.href}
              href={link.href}
              icon={link.icon}
              label={link.label}
              isActive={pathname === link.href}
            />
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 px-4 py-3 w-full text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
          >
            <LogOut className="h-5 w-5" />
            {!isCollapsed && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </motion.div>

      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-50 bg-white"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <Logo />
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="px-4 py-6 space-y-2">
                {links.map((link) => (
                  <SidebarLink
                    key={link.href}
                    href={link.href}
                    icon={link.icon}
                    label={link.label}
                    isActive={pathname === link.href}
                  />
                ))}
              </nav>

              {/* Logout */}
              <div className="p-4 border-t border-gray-200">
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-3 px-4 py-3 w-full text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 bg-white shadow-sm border-b border-gray-200">
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="h-6 w-6" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">CogniQR Admin</h1>
          <div className="w-10" /> {/* Spacer */}
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  )
}

