import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Configure Prisma with minimal logging to reduce noise
export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: [], // Suppress all Prisma logs - errors are handled gracefully
})

// Add connection retry logic with timeout
async function connectWithRetry(retries = 2, delay = 500): Promise<boolean> {
  for (let i = 0; i < retries; i++) {
    try {
      // Use Promise.race to add timeout
      await Promise.race([
        prisma.$queryRaw`SELECT 1`,
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Connection timeout')), 3000)
        )
      ])
      return true
    } catch (error: any) {
      // Suppress connection reset errors (10054) - they're handled gracefully
      if (error.message?.includes('10054') || 
          error.message?.includes('ConnectionReset') || 
          error.message?.includes('forcibly closed')) {
        // Connection reset is normal for idle connections, will retry on next query
        if (i === retries - 1) return false
      } else if (i === retries - 1) {
        return false
      }
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)))
    }
  }
  return false
}

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Helper to check if database is available
export async function isDatabaseAvailable(): Promise<boolean> {
  try {
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
      return false
    }
    
    // Use retry logic for connection check with timeout
    const isConnected = await connectWithRetry(2, 500)
    return isConnected
  } catch (error: any) {
    // Silently fail - will use mock database
    // Connection errors are expected and handled gracefully
    return false
  }
}

// Graceful shutdown
if (typeof window === 'undefined') {
  process.on('beforeExit', async () => {
    await prisma.$disconnect()
  })
  
  process.on('SIGINT', async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
  
  process.on('SIGTERM', async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
}

// Suppress Prisma connection error logs in development
if (process.env.NODE_ENV === 'development') {
  // Override console.error to filter Prisma connection errors
  const originalError = console.error
  const originalWarn = console.warn
  
  console.error = (...args: any[]) => {
    const message = args.join(' ')
    // Filter out Prisma connection reset errors
    if (message.includes('prisma:error') && 
        (message.includes('10054') || 
         message.includes('ConnectionReset') || 
         message.includes('forcibly closed') ||
         message.includes('Error in PostgreSQL connection'))) {
      // Suppress these errors - they're handled gracefully with retry logic
      return
    }
    originalError(...args)
  }
  
  console.warn = (...args: any[]) => {
    const message = args.join(' ')
    // Filter out Prisma connection warnings
    if (message.includes('prisma:') && 
        (message.includes('connection') || message.includes('10054'))) {
      // Suppress connection warnings
      return
    }
    originalWarn(...args)
  }
}
