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
      text: 'Hello! 👋 Welcome to MANAM MART! I\'m your shopping assistant.\n\nI can help you with:\n• 📱 Best electronics recommendations\n• 🛒 Best grocery suggestions\n• 📦 Order tracking\n• 💳 Payment assistance\n• ❓ General questions\n\nHow can I assist you today?',
      sender: 'bot',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isTyping])

  // Focus input
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  // 🔥 Smarter intent matching
  const getBotResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase().trim()
    const hasWords = (words: string[]) => words.some(word => message.includes(word))

    if (hasWords(['hi', 'hello', 'hey'])) {
      return 'Hello! 👋 Welcome to MANAM MART! How can I assist you today?'
    }

    if (hasWords(['electronic', 'phone', 'laptop', 'headphone'])) {
      return '📱 **Top Electronics:**\n\n• Samsung Galaxy S24 Ultra\n• OnePlus 12\n• Boat Airdopes 141\n• iPhone 15 Pro\n• Sony XM5\n\nWant details on any?'
    }

    if (hasWords(['grocery', 'rice', 'dal', 'oil', 'atta'])) {
      return '🛒 **Top Groceries:**\n\n• Basmati Rice\n• Toor Dal\n• Sunflower Oil\n• Aashirvaad Atta\n• Tata Tea\n\nNeed recommendations?'
    }

    if (hasWords(['order', 'track', 'delivery'])) {
      return '📦 Track orders via "Your Orders" → View status → Delivery updates.\n\nDelivery: 2–5 days 🚚'
    }

    if (hasWords(['payment', 'upi', 'card'])) {
      return '💳 We accept UPI, Cards, Net Banking, COD.\nSecure via Razorpay 🔒'
    }

    if (hasWords(['thanks', 'thank'])) {
      return 'You’re welcome! 😊'
    }

    if (hasWords(['bye'])) {
      return 'Thanks for visiting MANAM MART! 👋'
    }

    return `I understand: "${userMessage}"\n\nTry asking:\n• Best electronics\n• Grocery recommendations\n• Track order\n• Payment methods`
  }

  const handleSend = async (customMessage?: string) => {
    const messageToSend = customMessage || input.trim()
    if (!messageToSend || isTyping) return

    // Prevent duplicate messages
    if (messages.length > 0 && messages[messages.length - 1].text === messageToSend) return

    if (!customMessage) setInput('')

    const newUserMessage: Message = {
      id: Date.now().toString(),
      text: messageToSend,
      sender: 'user',
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, newUserMessage])
    setIsTyping(true)

    try {
      // ⏳ Realistic delay
      await new Promise(res => setTimeout(res, 500 + Math.random() * 700))

      const conversationHistory = [...messages].slice(-10).map(msg => ({
        sender: msg.sender,
        text: msg.text,
      }))

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageToSend, conversationHistory }),
      })

      const data = await response.json()

      const botReply = data.response && !data.fallback
        ? data.response
        : getBotResponse(messageToSend)

      const newBotMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botReply,
        sender: 'bot',
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, newBotMessage])
    } catch (error) {
      console.error(error)

      const fallback = getBotResponse(messageToSend)

      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: fallback,
          sender: 'bot',
          timestamp: new Date(),
        },
      ])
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
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white rounded-full p-4 shadow-lg"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-slate-900 rounded-xl flex flex-col border border-slate-800">
          
          {/* Header */}
          <div className="p-4 flex justify-between border-b border-slate-700">
            <div className="flex gap-2 items-center">
              <Bot className="w-5 h-5 text-white" />
              <span className="text-white font-semibold">MANAM MART</span>
            </div>
            <button onClick={() => setIsOpen(false)}>
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-4 py-2 rounded-xl max-w-[75%] ${
                  msg.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-white'
                }`}>
                  <p className="text-sm whitespace-pre-line">{msg.text}</p>
                  <p className="text-xs mt-1 flex items-center gap-1 opacity-70">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {msg.sender === 'user' && <span className="text-[10px]">✓</span>}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="text-gray-400 text-sm">Typing...</div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-slate-700 flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type..."
              className="flex-1 px-3 py-2 bg-slate-800 text-white rounded-lg outline-none"
              disabled={isTyping}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="bg-blue-600 px-3 rounded-lg disabled:opacity-40"
            >
              <Send className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
