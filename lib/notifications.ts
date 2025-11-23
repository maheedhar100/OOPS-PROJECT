import { createTransport } from 'nodemailer'

// Email notification service
export async function sendEmailNotification(
  to: string,
  subject: string,
  htmlContent: string,
  textContent?: string
): Promise<boolean> {
  try {
    const emailConfigs = [
      {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      },
    ]

    for (const config of emailConfigs) {
      if (!config.auth.user || !config.auth.pass) {
        console.warn('⚠️ Email not configured, skipping email notification')
        return false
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
          to,
          subject,
          html: htmlContent,
          text: textContent || htmlContent.replace(/<[^>]*>/g, ''),
        }

        await transporter.sendMail(mailOptions)
        console.log(`✅ Email notification sent to ${to}`)
        return true
      } catch (error: any) {
        console.error('Error sending email notification:', error)
        return false
      }
    }

    return false
  } catch (error) {
    console.error('Error in email notification service:', error)
    return false
  }
}

// SMS notification service (using Twilio or similar)
export async function sendSMSNotification(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  try {
    // Check if Twilio is configured
    const accountSid = process.env.TWILIO_ACCOUNT_SID
    const authToken = process.env.TWILIO_AUTH_TOKEN
    const fromNumber = process.env.TWILIO_PHONE_NUMBER

    if (!accountSid || !authToken || !fromNumber) {
      console.warn('⚠️ SMS not configured (Twilio credentials missing), skipping SMS notification')
      console.log(`📱 SMS would be sent to ${phoneNumber}: ${message}`)
      return false
    }

    // For now, we'll use a mock implementation
    // In production, uncomment and install twilio package:
    // const twilio = require('twilio')
    // const client = twilio(accountSid, authToken)
    // await client.messages.create({
    //   body: message,
    //   from: fromNumber,
    //   to: phoneNumber,
    // })

    console.log(`📱 SMS notification (mock): ${phoneNumber} - ${message}`)
    return true
  } catch (error) {
    console.error('Error sending SMS notification:', error)
    return false
  }
}

// Delivery confirmation notification
export async function sendDeliveryConfirmation(
  order: any,
  customer: any
): Promise<{ emailSent: boolean; smsSent: boolean }> {
  const orderNumber = order.orderNumber || order.id
  const deliveryDate = order.deliveryDate 
    ? new Date(order.deliveryDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })

  const emailSubject = `Order Delivered - ${orderNumber}`
  const emailHtml = `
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
                  <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 14px;">Order Delivered Successfully!</p>
                </td>
              </tr>
              <!-- Content -->
              <tr>
                <td style="padding: 40px 30px;">
                  <h2 style="color: #333; margin: 0 0 20px 0; font-size: 24px;">Your Order Has Been Delivered! 🎉</h2>
                  <p style="color: #666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                    Dear ${customer.name || 'Customer'},
                  </p>
                  <p style="color: #666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
                    We're excited to inform you that your order <strong>${orderNumber}</strong> has been successfully delivered on ${deliveryDate}.
                  </p>
                  <div style="background: linear-gradient(135deg, #f0f9ff 0%, #fdf4ff 100%); padding: 20px; border-radius: 8px; margin: 30px 0;">
                    <p style="color: #333; font-size: 14px; margin: 5px 0;"><strong>Order Number:</strong> ${orderNumber}</p>
                    <p style="color: #333; font-size: 14px; margin: 5px 0;"><strong>Delivery Date:</strong> ${deliveryDate}</p>
                    <p style="color: #333; font-size: 14px; margin: 5px 0;"><strong>Total Amount:</strong> ₹${order.totalAmount?.toFixed(2) || '0.00'}</p>
                  </div>
                  <p style="color: #666; font-size: 16px; line-height: 1.6; margin: 30px 0 20px 0;">
                    We hope you're satisfied with your purchase! If you have any questions or concerns, please don't hesitate to contact our support team.
                  </p>
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/orders/${order.id}" 
                       style="display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">
                      View Order Details
                    </a>
                  </div>
                  <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 30px 0; border-radius: 4px;">
                    <p style="color: #856404; font-size: 13px; margin: 0;">
                      <strong>💡 Tip:</strong> Share your feedback and help other customers make informed decisions!
                    </p>
                  </div>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="background-color: #f9f9f9; padding: 20px; text-align: center; border-top: 1px solid #eee;">
                  <p style="color: #999; font-size: 12px; margin: 0 0 10px 0;">
                    Thank you for shopping with MANAM MART!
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
  `

  const smsMessage = `Your order ${orderNumber} has been delivered on ${deliveryDate}. Total: ₹${order.totalAmount?.toFixed(2) || '0.00'}. Thank you for shopping with MANAM MART!`

  const emailSent = customer.email 
    ? await sendEmailNotification(customer.email, emailSubject, emailHtml)
    : false

  const smsSent = customer.phone 
    ? await sendSMSNotification(customer.phone, smsMessage)
    : false

  return { emailSent, smsSent }
}

// Order status update notification
export async function sendOrderStatusUpdate(
  order: any,
  customer: any,
  status: string,
  message?: string
): Promise<boolean> {
  const orderNumber = order.orderNumber || order.id
  const statusMessages: Record<string, string> = {
    PENDING: 'Your order has been placed and is pending confirmation.',
    CONFIRMED: 'Your order has been confirmed and is being processed.',
    PROCESSING: 'Your order is being prepared for shipment.',
    SHIPPED: 'Your order has been shipped and is on its way!',
    DELIVERED: 'Your order has been delivered successfully!',
    CANCELLED: 'Your order has been cancelled.',
  }

  const statusMessage = message || statusMessages[status] || 'Your order status has been updated.'

  const emailSubject = `Order Status Update - ${orderNumber}`
  const emailHtml = `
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
              <tr>
                <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
                  <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">MANAM MART</h1>
                  <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 14px;">Order Status Update</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px 30px;">
                  <h2 style="color: #333; margin: 0 0 20px 0; font-size: 24px;">Order Status: ${status}</h2>
                  <p style="color: #666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                    Dear ${customer.name || 'Customer'},
                  </p>
                  <p style="color: #666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
                    ${statusMessage}
                  </p>
                  <div style="background: linear-gradient(135deg, #f0f9ff 0%, #fdf4ff 100%); padding: 20px; border-radius: 8px; margin: 30px 0;">
                    <p style="color: #333; font-size: 14px; margin: 5px 0;"><strong>Order Number:</strong> ${orderNumber}</p>
                    <p style="color: #333; font-size: 14px; margin: 5px 0;"><strong>Status:</strong> ${status}</p>
                  </div>
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/orders/${order.id}" 
                       style="display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">
                      Track Your Order
                    </a>
                  </div>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f9f9f9; padding: 20px; text-align: center; border-top: 1px solid #eee;">
                  <p style="color: #999; font-size: 12px; margin: 0;">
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
  `

  if (customer.email) {
    return await sendEmailNotification(customer.email, emailSubject, emailHtml)
  }

  return false
}

