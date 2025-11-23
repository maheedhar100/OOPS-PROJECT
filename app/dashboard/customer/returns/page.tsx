'use client'

export default function ReturnsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-8 py-12 max-w-7xl">
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2 text-black tracking-tight uppercase">Returns</h1>
        </div>
        <div className="text-center py-16">
          <p className="text-xl text-gray-600 mb-4">NO RETURNS</p>
          <p className="text-gray-500">You haven't requested any returns yet. Once you request a return, it will appear here.</p>
        </div>
      </div>
    </div>
  )
}

