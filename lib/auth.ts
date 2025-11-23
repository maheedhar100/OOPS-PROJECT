import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import FacebookProvider from 'next-auth/providers/facebook'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Invalid credentials')
        }

        try {
          const { isDatabaseAvailable } = await import('./prisma')
          const { mockDb } = await import('./mock-db')
          
          const dbAvailable = await isDatabaseAvailable()
          
          // Try to get user from database or mock
          let user = null
          
          if (dbAvailable) {
            try {
              user = await prisma.user.findUnique({
                where: { email: credentials.email },
              })
            } catch (dbError: any) {
              if (dbError.code === 'P1001' || dbError.message?.includes('connect')) {
                // Fall back to mock
                user = await mockDb.users.findUnique({ where: { email: credentials.email } })
              } else {
                throw dbError
              }
            }
          } else {
            // Use mock database
            user = await mockDb.users.findUnique({ where: { email: credentials.email } })
          }

          if (!user || !user.password) {
            throw new Error('Invalid credentials')
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          )

          if (!isPasswordValid) {
            throw new Error('Invalid credentials')
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            image: user.image,
          }
        } catch (error: any) {
          // Check for database connection errors
          if (error.code === 'P1001' || error.message?.includes('connect') || error.message?.includes('ECONNREFUSED')) {
            // Try mock database as fallback
            try {
              const { mockDb } = await import('./mock-db')
              const user = await mockDb.users.findUnique({ where: { email: credentials.email } })
              if (user) {
                const isPasswordValid = await bcrypt.compare(credentials.password, user.password)
                if (isPasswordValid) {
                  return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    image: user.image,
                  }
                }
              }
            } catch {
              // Mock also failed, show error
            }
            throw new Error('Database connection failed. Please set up your database first. See DATABASE_SETUP_QUICK.md for instructions.')
          }
          // Re-throw other errors
          throw error
        }
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            authorization: {
              params: {
                prompt: "consent",
                access_type: "offline",
                response_type: "code"
              }
            }
          }),
        ]
      : []),
    ...(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET
      ? [
          FacebookProvider({
            clientId: process.env.FACEBOOK_CLIENT_ID,
            clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google' || account?.provider === 'facebook') {
        try {
          // Check if database is available
          if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
            console.warn('Database not configured. OAuth login requires database setup.')
            // Allow sign-in but user won't be persisted
            return true
          }

          const existingUser = await prisma.user.findUnique({
            where: { email: user.email! },
          })

          if (!existingUser) {
            // Create new user with default CUSTOMER role
            await prisma.user.create({
              data: {
                email: user.email!,
                name: user.name || 'User',
                image: user.image,
                role: 'CUSTOMER',
                emailVerified: new Date(),
              },
            })
          } else {
            // Update user info if needed
            await prisma.user.update({
              where: { id: existingUser.id },
              data: {
                name: user.name || existingUser.name,
                image: user.image || existingUser.image,
              },
            })
          }
        } catch (error: any) {
          console.error('Error in OAuth signIn callback:', error)
          
          // If database connection fails, still allow sign-in but log warning
          if (error.code === 'P1001' || error.message?.includes('connect') || error.message?.includes('ECONNREFUSED') || error.message?.includes('Can\'t reach')) {
            console.warn('Database connection failed during OAuth. User sign-in allowed but not persisted.')
            return true // Allow sign-in even if database fails
          }
          
          // For database constraint errors (like duplicate email), allow sign-in (user might already exist)
          if (error.code === 'P2002' || error.message?.includes('Unique constraint')) {
            console.warn('User might already exist. Allowing sign-in.')
            return true
          }
          
          // For other errors, deny sign-in
          console.error('OAuth sign-in denied due to error:', error)
          return false
        }
      }
      return true
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.role = user.role || 'CUSTOMER' // Default to CUSTOMER if role not set
        token.id = user.id
        token.email = user.email
      }
      
      // If OAuth login and we have user email, try to get role from database
      if (account && (account.provider === 'google' || account.provider === 'facebook') && token.email) {
        try {
          if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('user:password')) {
            const dbUser = await prisma.user.findUnique({
              where: { email: token.email as string },
              select: { role: true, id: true },
            })
            if (dbUser) {
              token.role = dbUser.role
              token.id = dbUser.id
            }
          }
        } catch (error) {
          // If database query fails, use default role
          console.warn('Could not fetch user role from database, using default')
          token.role = token.role || 'CUSTOMER'
        }
      }
      
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = (token.role as string) || 'CUSTOMER'
        session.user.id = (token.id as string) || ''
        session.user.email = (token.email as string) || session.user.email
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
    signUp: '/auth/signup',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
}

