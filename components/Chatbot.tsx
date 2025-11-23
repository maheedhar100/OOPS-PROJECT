'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Bot, User } from 'lucide-react'

interface Message {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! 👋 Welcome to MANAM MART! I\'m your shopping assistant.\n\nI can help you with:\n• 📱 Best electronics recommendations\n• 🛒 Best grocery suggestions\n• 📦 Order tracking\n• 💳 Payment assistance\n• ❓ General questions\n\nTry asking me:\n• "What are the best electronics?"\n• "Recommend grocery products"\n• "How to track my order?"\n• "What payment methods do you accept?"\n• "Tell me about delivery"\n\nHow can I assist you today?',
      sender: 'bot',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  const getBotResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase().trim()

    // Greetings
    if (message.match(/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/)) {
      return 'Hello! 👋 Welcome to MANAM MART! How can I assist you today?\n\nI can help you with:\n• Best product recommendations\n• Order tracking\n• Payment assistance\n• Product information\n\nWhat would you like to know?'
    }

    // Best Electronics Products
    if (message.match(/(best.*electronic|top.*electronic|recommend.*electronic|electronic.*product|phone|mobile|smartphone|laptop|headphone|earphone|best.*phone|best.*mobile|what.*electronic|show.*electronic)/)) {
      return '📱 **Best Electronics Products at MANAM MART:**\n\n🔥 **Top 5 Recommendations:**\n\n**1. Samsung Galaxy S24 Ultra** - ₹1,24,999\n   ✨ Latest flagship with 200MP camera\n   💾 12GB RAM, 256GB storage\n   🎯 Premium build quality\n   ⭐ Rating: 4.8/5\n\n**2. OnePlus 12** - ₹64,999\n   ⚡ Snapdragon 8 Gen 3 processor\n   📸 50MP triple camera system\n   🔋 Fast charging technology\n   ⭐ Rating: 4.7/5\n\n**3. Boat Airdopes 141** - ₹1,299\n   🎧 Wireless earbuds with 40hrs battery\n   🔇 ENx noise cancellation\n   🎵 Great sound quality\n   ⭐ Rating: 4.6/5\n\n**4. Apple iPhone 15 Pro** - ₹1,34,900\n   🚀 A17 Pro chip\n   📷 ProRAW photography\n   💎 Titanium design\n   ⭐ Rating: 4.9/5\n\n**5. Sony WH-1000XM5 Headphones** - ₹34,990\n   🎧 Industry-leading noise cancellation\n   🔋 30hrs battery life\n   🎼 Premium audio quality\n   ⭐ Rating: 4.8/5\n\n💡 **Pro Tip:** Check out our "Today\'s Deals" section for special discounts up to 30% off!\n\n🛒 **Ready to buy?** Browse all electronics in our Products section.\n\nWould you like details on any specific product?'
    }

    // Best Grocery Products
    if (message.match(/(best.*grocery|top.*grocery|recommend.*grocery|grocery.*product|best.*food|rice|dal|pulses|spices|oil|flour|best.*rice|best.*dal|what.*grocery|show.*grocery|grocery.*recommend)/)) {
      return '🛒 **Best Grocery Products at MANAM MART:**\n\n🥘 **Top 6 Recommendations:**\n\n**1. Basmati Rice 5kg** - ₹599\n   🌾 Premium long-grain rice\n   🍚 Aromatic and fluffy texture\n   🍛 Perfect for biryani and pulao\n   ⭐ Most popular choice!\n\n**2. Toor Dal 1kg** - ₹149\n   💪 High protein content\n   ✨ Fresh and clean\n   🍲 Essential for Indian cooking\n   ⭐ Best seller!\n\n**3. Fortune Sunflower Oil 5L** - ₹699\n   ❤️ Heart-healthy cooking oil\n   🌻 Rich in Vitamin E\n   🚫 Zero cholesterol\n   ⭐ Healthy choice!\n\n**4. Aashirvaad Whole Wheat Atta 5kg** - ₹249\n   🌾 100% whole wheat\n   🥖 Rich in fiber\n   🫓 Perfect for rotis and parathas\n   ⭐ Family favorite!\n\n**5. Tata Tea Gold 500g** - ₹199\n   ☕ Premium tea blend\n   🌿 Rich flavor and aroma\n   ☀️ Morning freshness guaranteed\n   ⭐ Best quality!\n\n**6. Haldiram\'s Namkeen Mix 500g** - ₹149\n   🍿 Assorted snacks\n   🎉 Crispy and tasty\n   🫖 Perfect for tea time\n   ⭐ Customer favorite!\n\n💡 **Money Saving Tip:** Order groceries in bulk to save more! Free delivery on orders above ₹500.\n\n🛒 **Shop Now:** Browse all grocery items in our Products section.\n\nNeed help with anything else?'
    }

    // Help
    if (message.match(/(help|support|assistance|what can you do)/)) {
      return 'I can help you with:\n\n📦 **Product Recommendations**\n• Best electronics products\n• Best grocery items\n• Category-wise suggestions\n\n📋 **Order Management**\n• Track your orders\n• Check order status\n• View order history\n\n💳 **Payment & Billing**\n• Payment methods\n• Refund queries\n• Transaction issues\n\n👤 **Account Help**\n• Profile settings\n• Address management\n• Account information\n\n🔄 **Returns & Refunds**\n• Return policy\n• Refund process\n• Exchange options\n\nWhat would you like help with?'
    }

    // Products
    if (message.match(/(product|item|buy|purchase|shop|shopping|search)/)) {
      return '🛍️ **Shopping at MANAM MART:**\n\nYou can browse products by:\n• Using the search bar on the homepage\n• Filtering by category, price, or location\n• Checking product details and reviews\n• Viewing "Today\'s Deals" for discounts\n\n**Popular Categories:**\n• 📱 Electronics (Phones, Laptops, Headphones)\n• 🛒 Grocery (Rice, Dal, Spices, Oil)\n• 👕 Clothing & Fashion\n• 🏠 Home & Kitchen\n\nWould you like:\n• Best electronics recommendations?\n• Best grocery suggestions?\n• Help finding a specific product?'
    }

    // Orders
    if (message.match(/(order|track|delivery|shipping|status|when will|where is|my order|order.*track|track.*order)/)) {
      return '📦 **Order Tracking & Delivery Information:**\n\n**How to Track Your Orders:**\n1️⃣ Go to "Your Orders" in your dashboard\n2️⃣ Click on any order to see detailed tracking\n3️⃣ View real-time status updates\n4️⃣ Track delivery progress step-by-step\n\n**Order Status Guide:**\n✅ **PENDING** - Order received, processing\n📦 **CONFIRMED** - Order confirmed, preparing\n🚚 **SHIPPED** - Package on the way\n🏠 **DELIVERED** - Delivered successfully\n\n**Delivery Information:**\n⏱️ **Standard Delivery:** 2-5 business days\n⚡ **Express Delivery:** 1-2 business days\n🚚 **Free Delivery:** On orders above ₹500\n📍 **Location-Based:** We deliver to all major Indian cities\n\n**Need Help?**\n• Check your order history in the dashboard\n• Contact support with your order number\n• View delivery address and tracking details\n\nDo you have an order number I can help with?'
    }

    // Payment
    if (message.match(/(payment|pay|card|refund|money|transaction|billing|how.*pay|payment.*method|what.*payment)/)) {
      return '💳 **Payment Methods & Information:**\n\n**Accepted Payment Methods:**\n💳 **Credit/Debit Cards** - Visa, Mastercard, RuPay\n📱 **UPI** - All UPI apps supported\n🏦 **Net Banking** - All major banks\n💰 **Cash on Delivery (COD)** - Pay when delivered\n\n**Payment Security:**\n🔒 All payments are processed securely via Razorpay\n✅ PCI-DSS compliant\n🛡️ 256-bit SSL encryption\n\n**Refund Policy:**\n⏱️ Refunds processed within 5-7 business days\n📧 Contact support with your order number\n✅ 100% refund for cancelled orders\n\n**Payment Issues?**\n• Check your card/bank account balance\n• Ensure card expiry date is valid (future date)\n• Try a different payment method\n• Contact support for assistance\n\nIs there a specific payment issue I can help with?'
    }

    // Account
    if (message.match(/(account|profile|settings|change|update|edit)/)) {
      return 'To manage your account:\n• Go to your dashboard\n• Update profile, address, or payment methods\n• View order history and wishlist\n\nWhat would you like to update?'
    }

    // Returns/Refunds
    if (message.match(/(return|refund|cancel|exchange|replace)/)) {
      return 'For returns and refunds:\n• You can cancel orders before they\'re shipped\n• Go to "Your Orders" and click "Cancel Order"\n• For delivered items, contact customer support\n• Refunds are processed within 5-7 business days\n\nDo you need to cancel or return an order?'
    }

    // Contact
    if (message.match(/(contact|email|phone|support|customer service|talk to|speak)/)) {
      return 'You can reach us:\n• Email: support@manammart.com\n• Phone: 1800-MANAMMART\n• Live chat: Available 24/7 (that\'s me!)\n\nHow can I help you right now?'
    }

    // Location/Delivery
    if (message.match(/(location|deliver|address|where|city|nearby|distance)/)) {
      return 'We deliver to:\n• All major cities in India\n• Use location filters to find nearby shops\n• Delivery time: 2-5 business days\n• Free delivery on orders above ₹500\n\nWould you like to check delivery to your area?'
    }

    // Price/Discount
    if (message.match(/(price|cost|discount|offer|deal|sale|cheap|expensive)/)) {
      return 'We offer:\n• Competitive prices on all products\n• Regular discounts and deals\n• Check "Today\'s Deals" on the homepage\n• Prices are in Indian Rupees (₹)\n\nLooking for something specific?'
    }

    // Stock
    if (message.match(/(stock|available|in stock|out of stock|when available)/)) {
      return 'Stock information:\n• Check product pages for real-time stock status\n• Stock updates automatically after orders\n• Out of stock items will show "Notify Me" option\n\nWhich product are you interested in?'
    }

    // Thank you
    if (message.match(/(thank|thanks|appreciate|grateful)/)) {
      return 'You\'re welcome! 😊 Is there anything else I can help you with?'
    }

    // Goodbye
    if (message.match(/(bye|goodbye|see you|later|exit|quit|close)/)) {
      return 'Thank you for using MANAM MART! Have a great day! 👋 Feel free to come back anytime.'
    }

    // Default response with suggestions
    return 'I understand you\'re asking about: "' + userMessage + '"\n\nLet me help you! Here are some things I can assist with:\n\n**Popular Questions:**\n• "What are the best electronics?" - Get top electronics recommendations\n• "Recommend grocery products" - See best grocery items\n• "How to track my order?" - Order tracking help\n• "What payment methods do you accept?" - Payment information\n• "Tell me about delivery" - Delivery & shipping info\n\n**Or I can help with:**\n• 📦 Product recommendations\n• 📋 Order tracking\n• 💳 Payment assistance\n• 🚚 Delivery information\n• 🔄 Returns & refunds\n• 👤 Account help\n\nWhat would you like to know more about?'
  }

  const handleSend = async (customMessage?: string) => {
    const messageToSend = customMessage || input.trim()
    if (!messageToSend || isTyping) return

    const userMessage = messageToSend
    if (!customMessage) {
      setInput('')
    }

    // Add user message
    const newUserMessage: Message = {
      id: Date.now().toString(),
      text: userMessage,
      sender: 'user',
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, newUserMessage])

    // Show typing indicator
    setIsTyping(true)

    try {
      // Prepare conversation history (last 10 messages for context)
      const conversationHistory = messages
        .slice(-10)
        .map((msg) => ({
          sender: msg.sender,
          text: msg.text,
        }))

      // Try to get response from OpenAI API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          conversationHistory,
        }),
      })

      const data = await response.json()

      // If OpenAI is configured and working, use AI response
      if (data.response && !data.fallback) {
        const newBotMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.response,
          sender: 'bot',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, newBotMessage])
      } else {
        // Fallback to basic responses if OpenAI is not configured or failed
        const botResponse = getBotResponse(userMessage)
        const newBotMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: botResponse,
          sender: 'bot',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, newBotMessage])
      }
    } catch (error) {
      console.error('Error getting bot response:', error)
      // Fallback to basic response on error
      const botResponse = getBotResponse(userMessage)
      const newBotMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: 'bot',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, newBotMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-gray-900 hover:bg-gray-800 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
          aria-label="Open chat"
        >
          <MessageCircle className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white animate-pulse"></span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-xl shadow-2xl flex flex-col border border-slate-800 backdrop-blur-sm">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-4 rounded-t-xl flex items-center justify-between border-b border-slate-700 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600/30 to-blue-700/30 rounded-full flex items-center justify-center border border-blue-500/20">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold">MANAM MART Assistant</h3>
                <p className="text-xs text-gray-300">We're here to help</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 rounded-full p-1 transition-colors"
              aria-label="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
            {/* Quick Action Buttons - Show only on first message */}
            {messages.length === 1 && (
              <div className="space-y-2 mb-4">
                <p className="text-xs text-slate-400 mb-2">💡 Quick questions you can ask:</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Best electronics?',
                    'Best grocery?',
                    'Track order',
                    'Payment methods',
                    'Delivery info'
                  ].map((quickQuestion) => (
                    <button
                      key={quickQuestion}
                      onClick={(e) => {
                        e.preventDefault()
                        void handleSend(quickQuestion)
                      }}
                      className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 rounded-lg transition-all hover:border-blue-500/50"
                    >
                      {quickQuestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.sender === 'bot' && (
                  <div className="w-8 h-8 bg-gradient-to-br from-slate-800 to-slate-700 rounded-full flex items-center justify-center flex-shrink-0 border border-slate-600 shadow-md">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[75%] rounded-xl px-4 py-2.5 ${
                    message.sender === 'user'
                      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-900/30'
                      : 'bg-gradient-to-br from-slate-800 to-slate-700 text-slate-100 border border-slate-600 shadow-md'
                  }`}
                >
                  <p className="text-sm whitespace-pre-line leading-relaxed text-white">{message.text}</p>
                  <p className={`text-xs mt-1.5 ${
                    message.sender === 'user' ? 'text-blue-100' : 'text-slate-400'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {message.sender === 'user' && (
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center flex-shrink-0 shadow-md border border-blue-500/30">
                    <User className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 bg-gradient-to-br from-slate-800 to-slate-700 rounded-full flex items-center justify-center flex-shrink-0 border border-slate-600 shadow-md">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="bg-gradient-to-br from-slate-800 to-slate-700 border border-slate-600 rounded-xl px-4 py-2.5 shadow-md">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-slate-700 p-4 bg-gradient-to-r from-slate-900 to-slate-800 rounded-b-xl shadow-lg">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2.5 bg-slate-800 border border-slate-600 text-white placeholder-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-inner"
                disabled={isTyping}
              />
              <button
                onClick={() => void handleSend()}
                disabled={!input.trim() || isTyping}
                className="bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg px-4 py-2.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-xl shadow-blue-900/30"
                aria-label="Send message"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center">
              Press Enter to send • Live chat support
            </p>
          </div>
        </div>
      )}
    </>
  )
}

