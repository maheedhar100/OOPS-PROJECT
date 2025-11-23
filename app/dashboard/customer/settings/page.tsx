'use client'

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-8 py-12 max-w-7xl">
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2 text-black tracking-tight uppercase">Settings</h1>
        </div>
        <div className="max-w-2xl">
          <p className="text-gray-600 mb-8">Manage your account settings and preferences.</p>
          <div className="space-y-6">
            <div className="border border-gray-200 p-6">
              <h2 className="text-xl font-bold mb-4 text-black uppercase tracking-wide">Account Information</h2>
              <p className="text-gray-600">Update your account details and personal information.</p>
            </div>
            <div className="border border-gray-200 p-6">
              <h2 className="text-xl font-bold mb-4 text-black uppercase tracking-wide">Privacy Settings</h2>
              <p className="text-gray-600">Manage your privacy and security preferences.</p>
            </div>
            <div className="border border-gray-200 p-6">
              <h2 className="text-xl font-bold mb-4 text-black uppercase tracking-wide">Notifications</h2>
              <p className="text-gray-600">Control how you receive notifications.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

