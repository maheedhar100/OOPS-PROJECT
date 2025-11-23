'use client'

import Link from 'next/link'
import { ShoppingBag, Facebook, Instagram, Mail, Twitter } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Section - Tendril Style */}
          <div>
            <Link href="/" className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900 tracking-tight">MANAM MART</span>
            </Link>
            <p className="text-gray-600 text-sm mb-6 leading-relaxed">
              Seamless e-commerce platform connecting Customers, Retailers, and Wholesalers. 
              Shop smarter, grow better.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors" aria-label="Facebook">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors" aria-label="Instagram">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors" aria-label="Twitter">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors" aria-label="Email">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Company - Tendril Style */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-6 text-sm tracking-wider uppercase">COMPANY</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="text-gray-600 hover:text-gray-900 text-sm transition-colors tracking-tight">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/affiliate" className="text-gray-600 hover:text-gray-900 text-sm transition-colors tracking-tight">
                  Affiliate Program
                </Link>
              </li>
              <li>
                <Link href="/wholesale" className="text-gray-600 hover:text-gray-900 text-sm transition-colors tracking-tight">
                  Wholesale
                </Link>
              </li>
              <li>
                <Link href="/careers" className="text-gray-600 hover:text-gray-900 text-sm transition-colors tracking-tight">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Support - Tendril Style */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-6 text-sm tracking-wider uppercase">SUPPORT</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/terms" className="text-gray-600 hover:text-gray-900 text-sm transition-colors tracking-tight">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/returns" className="text-gray-600 hover:text-gray-900 text-sm transition-colors tracking-tight">
                  Returns & Exchanges
                </Link>
              </li>
              <li>
                <Link href="/orders" className="text-gray-600 hover:text-gray-900 text-sm transition-colors tracking-tight">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-600 hover:text-gray-900 text-sm transition-colors tracking-tight">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-gray-600 hover:text-gray-900 text-sm transition-colors tracking-tight">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter - Tendril Style */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-6 text-sm tracking-wider uppercase">Stay Connected</h3>
            <p className="text-gray-600 text-sm mb-6 leading-relaxed">
              Subscribe to get updates on new products, special offers, and more.
            </p>
            <form className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder="Your email"
                className="input-tendril flex-1"
              />
              <button
                type="submit"
                className="btn-tendril btn-tendril-primary px-6 py-2 text-sm font-semibold whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar - Tendril Style */}
        <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-600 text-sm tracking-tight">
            © {new Date().getFullYear()} MANAM MART. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-gray-600 tracking-tight">
            <span>Visa</span>
            <span>Mastercard</span>
            <span>PayPal</span>
            <span>UPI</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

