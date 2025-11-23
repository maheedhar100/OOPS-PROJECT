import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname

    // Protect dashboard routes
    if (path.startsWith('/dashboard')) {
      if (!token) {
        return NextResponse.redirect(new URL('/auth/signin', req.url))
      }

      // Role-based access control
      if (path.startsWith('/dashboard/retailer') && token.role !== 'RETAILER') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }

      if (path.startsWith('/dashboard/wholesaler') && token.role !== 'WHOLESALER') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }

      if (path.startsWith('/dashboard/customer') && token.role !== 'CUSTOMER') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
    }
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow access to public routes
        if (!req.nextUrl.pathname.startsWith('/dashboard')) {
          return true
        }
        return !!token
      },
    },
  }
)

export const config = {
  matcher: ['/dashboard/:path*'],
}

