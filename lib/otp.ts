import { prisma } from './prisma'
import { createTransport } from 'nodemailer'

// In-memory OTP storage for development (when database is not available)
const inMemoryOTPs = new Map<string, { code: string; expires: Date; used: boolean }>()

// Generate 6-digit OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// Check if database is available with retry
async function isDatabaseAvailable(): Promise<boolean> {
  try {
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
      return false
    }
    // Quick connection check with timeout
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 3000))
    ])
    return true
  } catch {
    // Silently fail - will use mock database
    return false
  }
}

// Create email transporter
function createEmailTransporter() {
  return createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  })
}

// Send OTP via email
export async function sendOTPEmail(email: string, code: string): Promise<boolean> {
  try {
    // Try multiple email service configurations
    const emailConfigs = [
      // Gmail with App Password
      {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER || process.env.GMAIL_USER,
          pass: process.env.SMTP_PASSWORD || process.env.GMAIL_APP_PASSWORD,
        },
      },
      // Outlook/Hotmail
      {
        host: 'smtp-mail.outlook.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      },
      // Custom SMTP
      {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      },
    ]

    let lastError: any = null

    for (const config of emailConfigs) {
      if (!config.auth.user || !config.auth.pass) {
        continue
      }

      try {
        const transporter = createTransport({
          ...config,
          tls: {
            rejectUnauthorized: false,
          },
        })

        const mailOptions = {
          from: `"MANAM MART" <${config.auth.user}>`,
          to: email,
          subject: 'Your Login OTP - MANAM MART',
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 20px;">
                <tr>
                  <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0" style="background-color: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                      <!-- Header -->
                      <tr>
                        <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
                          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">MANAM MART</h1>
                          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 14px;">Your Trusted Shopping Partner</p>
                        </td>
                      </tr>
                      <!-- Content -->
                      <tr>
                        <td style="padding: 40px 30px;">
                          <h2 style="color: #333; margin: 0 0 20px 0; font-size: 24px;">Your Login OTP</h2>
                          <p style="color: #666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
                            Use the following One-Time Password (OTP) to complete your login:
                          </p>
                          <div style="background: linear-gradient(135deg, #f0f9ff 0%, #fdf4ff 100%); padding: 30px; border-radius: 8px; text-align: center; margin: 30px 0; border: 2px dashed #667eea;">
                            <div style="font-size: 42px; font-weight: bold; color: #667eea; letter-spacing: 12px; font-family: 'Courier New', monospace;">
                              ${code}
                            </div>
                          </div>
                          <p style="color: #999; font-size: 14px; text-align: center; margin: 20px 0;">
                            ⏰ This code will expire in <strong>10 minutes</strong>
                          </p>
                          <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 30px 0; border-radius: 4px;">
                            <p style="color: #856404; font-size: 13px; margin: 0;">
                              <strong>Security Tip:</strong> Never share this OTP with anyone. MANAM MART will never ask for your OTP.
                            </p>
                          </div>
                        </td>
                      </tr>
                      <!-- Footer -->
                      <tr>
                        <td style="background-color: #f9f9f9; padding: 20px; text-align: center; border-top: 1px solid #eee;">
                          <p style="color: #999; font-size: 12px; margin: 0 0 10px 0;">
                            If you didn't request this code, please ignore this email or contact support.
                          </p>
                          <p style="color: #bbb; font-size: 11px; margin: 0;">
                            © ${new Date().getFullYear()} MANAM MART. All rights reserved.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
          `,
          text: `Your MANAM MART Login OTP is: ${code}\n\nThis code will expire in 10 minutes.\n\nIf you didn't request this code, please ignore this email.`,
        }

        await transporter.sendMail(mailOptions)
        console.log(`✅ OTP email sent successfully to ${email}`)
        return true
      } catch (error: any) {
        lastError = error
        console.warn(`Failed to send email with config ${config.host}:`, error.message)
        continue
      }
    }

    // If all configs failed, log the error
    if (lastError) {
      console.error('❌ All email configurations failed. Last error:', lastError)
    } else {
      console.warn('⚠️ No email configuration found.')
    }
    
    // OTP is already logged in send-otp route for test accounts
    // This is a fallback log
    console.log(`📧 OTP Code for ${email}: ${code}`)
    console.log('💡 To enable email sending, configure SMTP settings in .env file')

    return false
  } catch (error) {
    console.error('Error sending OTP email:', error)
    return false
  }
}

// Store OTP in database or memory
export async function storeOTP(email: string, code: string): Promise<void> {
  const expiresAt = new Date()
  expiresAt.setMinutes(expiresAt.getMinutes() + 10) // OTP expires in 10 minutes

  const dbAvailable = await isDatabaseAvailable()

  if (dbAvailable) {
    try {
      // Delete old OTPs for this email
      await prisma.oTP.deleteMany({
        where: {
          email,
          OR: [
            { used: true },
            { expires: { lt: new Date() } },
          ],
        },
      })

      // Create new OTP
      await prisma.oTP.create({
        data: {
          email,
          code,
          expires: expiresAt,
        },
      })
      return
    } catch (error) {
      console.warn('Database OTP storage failed, using in-memory storage:', error)
    }
  }

  // Fallback to in-memory storage
  inMemoryOTPs.set(email, {
    code,
    expires: expiresAt,
    used: false,
  })

  // Clean up expired OTPs from memory
  for (const [key, value] of inMemoryOTPs.entries()) {
    if (value.expires < new Date()) {
      inMemoryOTPs.delete(key)
    }
  }
}

// Verify OTP
export async function verifyOTP(email: string, code: string): Promise<boolean> {
  const dbAvailable = await isDatabaseAvailable()

  if (dbAvailable) {
    try {
      const otp = await prisma.oTP.findFirst({
        where: {
          email,
          code,
          used: false,
          expires: {
            gt: new Date(),
          },
        },
      })

      if (!otp) {
        // Check in-memory as fallback
        return verifyInMemoryOTP(email, code)
      }

      // Mark OTP as used
      await prisma.oTP.update({
        where: { id: otp.id },
        data: { used: true },
      })

      return true
    } catch (error) {
      console.warn('Database OTP verification failed, checking in-memory:', error)
      return verifyInMemoryOTP(email, code)
    }
  }

  // Use in-memory storage
  return verifyInMemoryOTP(email, code)
}

// Verify OTP from in-memory storage
function verifyInMemoryOTP(email: string, code: string): boolean {
  const stored = inMemoryOTPs.get(email)
  
  if (!stored) {
    return false
  }

  if (stored.used) {
    return false
  }

  if (stored.expires < new Date()) {
    inMemoryOTPs.delete(email)
    return false
  }

  if (stored.code !== code) {
    return false
  }

  // Mark as used
  stored.used = true
  return true
}

// Clean up expired OTPs
export async function cleanupExpiredOTPs(): Promise<void> {
  try {
    await prisma.oTP.deleteMany({
      where: {
        expires: {
          lt: new Date(),
        },
      },
    })
  } catch (error) {
    console.error('Error cleaning up OTPs:', error)
  }
}

