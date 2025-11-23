// Mock database for development when real database is not available
// This allows the app to work without PostgreSQL

import { indianProducts } from './indian-products'

interface MockUser {
  id: string
  email: string
  password: string // hashed
  name: string
  role: 'CUSTOMER' | 'RETAILER' | 'WHOLESALER'
  phone?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  createdAt: Date
}

const mockUsers: MockUser[] = []
const mockCartItems: any[] = []
const mockFeedbacks: any[] = []
const mockShops: any[] = []

// Map category names to IDs
const categoryMap: { [key: string]: string } = {
  'Electronics': '1',
  'Clothing': '2',
  'Food & Beverages': '3',
  'Home & Garden': '4',
  'Books': '5',
  'Sports': '6',
  'Beauty': '7',
  'Toys': '8',
}

// Convert Indian products to mock format
const mockProducts: any[] = indianProducts.map((product, index) => {
  const categoryId = categoryMap[product.category] || '1'
  const shopId = index % 3 === 0 ? 'shop_1' : index % 3 === 1 ? 'shop_2' : 'shop_3'
  const shopNames = ['Tech Store', 'Fashion Hub', 'Local Market']
  
  return {
    id: `prod_${index + 1}`,
    name: product.name,
    description: product.description,
    price: product.price,
    stock: product.stock,
    image: product.image,
    categoryId: categoryId,
    isActive: true,
    isLocal: product.isLocal,
    category: { 
      id: categoryId, 
      name: product.category, 
      description: `${product.category} products` 
    },
    shop: { 
      id: shopId, 
      name: shopNames[index % 3], 
      city: 'Hyderabad', 
      state: 'Telangana' 
    },
  }
})
const mockOrders: any[] = []

export const mockDb = {
  users: {
    findUnique: async (params: { where: { email: string } }) => {
      return mockUsers.find(u => u.email === params.where.email) || null
    },
    create: async (data: Omit<MockUser, 'id' | 'createdAt'>) => {
      const newUser: MockUser = {
        id: `mock_${Date.now()}`,
        ...data,
        createdAt: new Date(),
      }
      mockUsers.push(newUser)
      return newUser
    },
    findMany: async () => mockUsers,
  },
  products: {
    findMany: async () => mockProducts,
    findUnique: async (params: { where: { id: string } }) => {
      return mockProducts.find(p => p.id === params.where.id) || null
    },
    update: async (params: { where: { id: string }, data: any }) => {
      const index = mockProducts.findIndex(p => p.id === params.where.id)
      if (index > -1) {
        // Handle decrement/increment operations
        if (params.data.stock?.decrement !== undefined) {
          mockProducts[index].stock = Math.max(0, (mockProducts[index].stock || 0) - params.data.stock.decrement)
        } else if (params.data.stock?.increment !== undefined) {
          mockProducts[index].stock = (mockProducts[index].stock || 0) + params.data.stock.increment
        } else {
          // Direct update
          mockProducts[index] = { ...mockProducts[index], ...params.data }
        }
        console.log(`Updated product ${params.where.id} stock to ${mockProducts[index].stock}`)
        return mockProducts[index]
      }
      return null
    },
  },
  orders: {
    findMany: async (params?: { where?: { customerId?: string } }) => {
      if (params?.where?.customerId) {
        return mockOrders.filter(o => o.customerId === params.where.customerId)
      }
      return mockOrders
    },
    findUnique: async (params: { where: { id: string } }) => {
      return mockOrders.find(o => o.id === params.where.id) || null
    },
    create: async (data: any) => {
      const newOrder = { 
        id: `order_${Date.now()}`, 
        ...data, 
        createdAt: new Date(),
        items: data.items || [],
        tracking: data.tracking || [],
      }
      mockOrders.push(newOrder)
      return newOrder
    },
    update: async (params: { where: { id: string }, data: any }) => {
      const index = mockOrders.findIndex(o => o.id === params.where.id)
      if (index > -1) {
        mockOrders[index] = { ...mockOrders[index], ...params.data, updatedAt: new Date() }
        return mockOrders[index]
      }
      return null
    },
  },
  cartItems: {
    findMany: async (params?: { where?: { userId?: string } }) => {
      if (params?.where?.userId) {
        return mockCartItems.filter(item => item.userId === params.where.userId)
      }
      return mockCartItems
    },
    findUnique: async (params: { where: { userId_productId: { userId: string, productId: string } } }) => {
      return mockCartItems.find(
        item => item.userId === params.where.userId_productId.userId && 
        item.productId === params.where.userId_productId.productId
      ) || null
    },
    create: async (data: any) => {
      const newItem = { 
        id: `cart_${Date.now()}`, 
        ...data,
        product: mockProducts.find(p => p.id === data.productId) || null,
      }
      mockCartItems.push(newItem)
      return newItem
    },
    upsert: async (params: {
      where: { userId_productId: { userId: string, productId: string } },
      update: { quantity?: { increment?: number } },
      create: any,
      include?: any
    }) => {
      const existing = mockCartItems.find(
        item => item.userId === params.where.userId_productId.userId && 
        item.productId === params.where.userId_productId.productId
      )
      
      if (existing) {
        existing.quantity = (existing.quantity || 0) + (params.update.quantity?.increment || 0)
        existing.product = mockProducts.find(p => p.id === existing.productId) || null
        return existing
      } else {
        const newItem = {
          id: `cart_${Date.now()}`,
          ...params.create,
          product: mockProducts.find(p => p.id === params.create.productId) || null,
        }
        mockCartItems.push(newItem)
        return newItem
      }
    },
    delete: async (params: { where: { userId_productId: { userId: string, productId: string } } }) => {
      const index = mockCartItems.findIndex(
        item => item.userId === params.where.userId_productId.userId && 
        item.productId === params.where.userId_productId.productId
      )
      if (index > -1) {
        mockCartItems.splice(index, 1)
      }
      return {}
    },
    deleteMany: async (params?: { where?: { userId?: string } }) => {
      let deletedCount = 0
      if (params?.where?.userId) {
        const initialLength = mockCartItems.length
        const filtered = mockCartItems.filter(item => item.userId !== params.where.userId)
        deletedCount = initialLength - filtered.length
        mockCartItems.length = 0
        mockCartItems.push(...filtered)
      } else {
        deletedCount = mockCartItems.length
        mockCartItems.length = 0
      }
      return { count: deletedCount }
    },
  },
  categories: {
    findMany: async () => [
      { id: '1', name: 'Electronics', description: 'Electronic devices' },
      { id: '2', name: 'Clothing', description: 'Fashion and apparel' },
      { id: '3', name: 'Food & Beverages', description: 'Food items' },
      { id: '4', name: 'Home & Garden', description: 'Home and garden products' },
      { id: '5', name: 'Books', description: 'Books and stationery' },
      { id: '6', name: 'Sports', description: 'Sports and fitness' },
      { id: '7', name: 'Beauty', description: 'Beauty and personal care' },
      { id: '8', name: 'Toys', description: 'Toys and games' },
    ],
  },
  feedback: {
    findMany: async (params?: { where?: { productId?: string; userId?: string } }) => {
      let filtered = mockFeedbacks
      if (params?.where?.productId) {
        filtered = filtered.filter(f => f.productId === params.where.productId)
      }
      if (params?.where?.userId) {
        filtered = filtered.filter(f => f.userId === params.where.userId)
      }
      return filtered
    },
    findUnique: async (params: { where: { id: string } }) => {
      return mockFeedbacks.find(f => f.id === params.where.id) || null
    },
    create: async (data: any) => {
      const newFeedback = {
        id: `feedback_${Date.now()}`,
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      mockFeedbacks.push(newFeedback)
      return newFeedback
    },
    delete: async (params: { where: { id: string } }) => {
      const index = mockFeedbacks.findIndex(f => f.id === params.where.id)
      if (index > -1) {
        mockFeedbacks.splice(index, 1)
        return { id: params.where.id }
      }
      return null
    },
  },
  shops: {
    findMany: async () => mockShops,
    findUnique: async (params: { where: { retailerId?: string, wholesalerId?: string, id?: string } }) => {
      if (params.where.retailerId) {
        return mockShops.find(s => s.retailerId === params.where.retailerId) || null
      }
      if (params.where.wholesalerId) {
        return mockShops.find(s => s.wholesalerId === params.where.wholesalerId) || null
      }
      if (params.where.id) {
        return mockShops.find(s => s.id === params.where.id) || null
      }
      return null
    },
    update: async (params: { where: { retailerId?: string, wholesalerId?: string, id?: string }, data: any }) => {
      let shop = null
      if (params.where.retailerId) {
        const index = mockShops.findIndex(s => s.retailerId === params.where.retailerId)
        if (index > -1) {
          mockShops[index] = { ...mockShops[index], ...params.data }
          shop = mockShops[index]
        }
      } else if (params.where.wholesalerId) {
        const index = mockShops.findIndex(s => s.wholesalerId === params.where.wholesalerId)
        if (index > -1) {
          mockShops[index] = { ...mockShops[index], ...params.data }
          shop = mockShops[index]
        }
      } else if (params.where.id) {
        const index = mockShops.findIndex(s => s.id === params.where.id)
        if (index > -1) {
          mockShops[index] = { ...mockShops[index], ...params.data }
          shop = mockShops[index]
        }
      }
      return shop
    },
  },
}

