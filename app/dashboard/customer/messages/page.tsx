'use client'

export default function MessagesPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-8 py-12 max-w-7xl">
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2 text-black tracking-tight uppercase">Messages</h1>
        </div>
        <div className="text-center py-16">
          <p className="text-xl text-gray-600 mb-4">NO MESSAGES</p>
          <p className="text-gray-500">You haven't received any messages yet. Once you receive a message, it will appear here.</p>
        </div>
      </div>
    </div>
  )
}

