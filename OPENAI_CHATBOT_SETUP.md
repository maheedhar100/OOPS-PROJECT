# 🤖 OpenAI Chatbot Setup Guide

This guide will help you integrate OpenAI's GPT API into the Live MART chatbot for intelligent, context-aware responses.

**✨ Good News**: The chatbot works perfectly without OpenAI! It uses intelligent keyword-based responses as a fallback. Adding OpenAI makes it even smarter with context-aware conversations.

---

## 🚀 Quick Start (Optional)

The chatbot is **already functional** with basic responses. To enable AI-powered responses:

1. Get OpenAI API key (see Step 1)
2. Install package: `npm install openai`
3. Add to `.env`: `OPENAI_API_KEY=sk-your-key-here`
4. Restart server: `npm run dev`

That's it! The chatbot will automatically use OpenAI when configured, or fall back to basic responses if not.

---

## 📋 Prerequisites

1. **OpenAI Account**: You need an OpenAI account with API access
2. **API Key**: An OpenAI API key (paid or free tier)
3. **Node.js Package**: `openai` package installed

---

## 🔑 Step 1: Get Your OpenAI API Key

### Option A: New OpenAI Account

1. **Sign Up**:
   - Go to [https://platform.openai.com/signup](https://platform.openai.com/signup)
   - Create an account with your email
   - Verify your email address

2. **Add Payment Method** (Required for API access):
   - Go to [https://platform.openai.com/account/billing](https://platform.openai.com/account/billing)
   - Add a payment method (credit/debit card)
   - Note: OpenAI provides $5 free credit for new accounts

3. **Generate API Key**:
   - Go to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - Click **"Create new secret key"**
   - Give it a name (e.g., "Live MART Chatbot")
   - **Copy the key immediately** - you won't be able to see it again!
   - Store it securely

### Option B: Existing OpenAI Account

1. Log in to [https://platform.openai.com](https://platform.openai.com)
2. Navigate to **API Keys** section
3. Click **"Create new secret key"**
4. Copy and save the key

---

## 📦 Step 2: Install OpenAI Package

Run this command in your project directory:

```bash
npm install openai
```

Or if using yarn:

```bash
yarn add openai
```

**Note**: If you get TypeScript errors, you may also need to install types:

```bash
npm install --save-dev @types/node
```

---

## ⚙️ Step 3: Configure Environment Variables

Add your OpenAI API key to your `.env` file:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-3.5-turbo
```

### Environment Variables Explained:

- **`OPENAI_API_KEY`**: Your OpenAI API secret key (starts with `sk-`)
- **`OPENAI_MODEL`**: The GPT model to use (optional, defaults to `gpt-3.5-turbo`)
  - `gpt-3.5-turbo` - Fast and cost-effective (recommended)
  - `gpt-4` - More capable but slower and more expensive
  - `gpt-4-turbo` - Latest GPT-4 with better performance

### Example `.env` file:

```env
# Database
DATABASE_URL=your-database-url

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret

# OpenAI
OPENAI_API_KEY=sk-proj-abc123xyz789...
OPENAI_MODEL=gpt-3.5-turbo

# Other existing variables...
```

---

## 🔧 Step 4: Create OpenAI API Route

The chatbot will use a Next.js API route to communicate with OpenAI securely (keeping your API key on the server).

### Create `app/api/chat/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: Request) {
  try {
    const { message, conversationHistory } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    // Check if OpenAI is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Build conversation context
    const messages = [
      {
        role: 'system' as const,
        content: `You are a helpful customer service assistant for Live MART, an e-commerce platform. 
        You help customers with:
        - Finding products
        - Order tracking
        - Payment issues
        - Account management
        - Returns and refunds
        - General questions
        
        Be friendly, professional, and concise. If you don't know something, direct them to contact support at support@livemart.com.
        
        Current date: ${new Date().toLocaleDateString()}`,
      },
      // Add conversation history
      ...(conversationHistory || []).map((msg: any) => ({
        role: msg.sender === 'user' ? 'user' as const : 'assistant' as const,
        content: msg.text,
      })),
      // Add current message
      {
        role: 'user' as const,
        content: message,
      },
    ]

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: messages as any,
      temperature: 0.7,
      max_tokens: 500,
    })

    const botResponse = completion.choices[0]?.message?.content || 'I apologize, but I couldn\'t generate a response. Please try again.'

    return NextResponse.json({
      response: botResponse,
    })
  } catch (error: any) {
    console.error('OpenAI API error:', error)
    
    // Handle specific OpenAI errors
    if (error.status === 401) {
      return NextResponse.json(
        { error: 'Invalid OpenAI API key' },
        { status: 401 }
      )
    }
    
    if (error.status === 429) {
      return NextResponse.json(
        { error: 'OpenAI API rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to get response from AI' },
      { status: 500 }
    )
  }
}
```

---

## 🎨 Step 5: Update Chatbot Component

The chatbot component needs to be updated to use the OpenAI API. The updated version will:

1. Send messages to the API route
2. Handle conversation history
3. Fall back to basic responses if OpenAI is not configured
4. Show error messages appropriately

**Note**: The updated `Chatbot.tsx` component will be provided separately with OpenAI integration.

---

## 🧪 Step 6: Test the Integration

1. **Install the OpenAI package** (if not already installed):
   ```bash
   npm install openai
   ```

2. **Restart your development server**:
   ```bash
   npm run dev
   ```

3. **Open the website** and click the chat button

4. **Send a test message** like "Hello" or "Help me find products"

5. **Check the response**:
   - **With OpenAI**: You'll get intelligent, context-aware responses
   - **Without OpenAI**: You'll get helpful keyword-based responses (still works great!)

6. **Check the browser console** (F12) for any errors or warnings

### Testing Without OpenAI

The chatbot works perfectly without OpenAI! It will automatically use intelligent keyword-based responses. This is great for:
- Development and testing
- Avoiding API costs
- Ensuring the chatbot always works

### Testing With OpenAI

Once you add your API key, the chatbot will:
- Remember conversation context
- Provide more natural responses
- Handle complex questions better
- Understand intent more accurately

---

## 💰 Pricing & Usage

### OpenAI Pricing (as of 2024):

- **GPT-3.5-turbo**: 
  - Input: $0.50 per 1M tokens
  - Output: $1.50 per 1M tokens
  - Very cost-effective for chatbots

- **GPT-4**:
  - Input: $30 per 1M tokens
  - Output: $60 per 1M tokens
  - More expensive but more capable

### Cost Estimation:

For a typical chatbot conversation:
- Average message: ~50 tokens
- Average response: ~100 tokens
- **Cost per conversation**: ~$0.0001 (GPT-3.5-turbo)
- **~10,000 conversations**: ~$1

### Monitor Usage:

1. Go to [https://platform.openai.com/usage](https://platform.openai.com/usage)
2. Set up usage limits to prevent unexpected charges
3. Monitor your API usage regularly

---

## 🔒 Security Best Practices

1. **Never expose API key in client-side code**
   - ✅ Keep it in `.env` file (server-side only)
   - ✅ Use Next.js API routes to call OpenAI
   - ❌ Never put it in `NEXT_PUBLIC_*` variables

2. **Add rate limiting** (optional):
   - Limit requests per user/IP
   - Prevent abuse and reduce costs

3. **Set usage limits**:
   - Configure spending limits in OpenAI dashboard
   - Set up alerts for high usage

4. **Validate inputs**:
   - Sanitize user messages
   - Limit message length

---

## 🐛 Troubleshooting

### Error: "OpenAI API key not configured"
- **Solution**: Check that `OPENAI_API_KEY` is in your `.env` file
- Restart the development server after adding it

### Error: "Invalid OpenAI API key"
- **Solution**: Verify your API key is correct
- Make sure there are no extra spaces or quotes
- Generate a new key if needed

### Error: "Rate limit exceeded"
- **Solution**: 
  - You've hit OpenAI's rate limits
  - Wait a few minutes and try again
  - Consider upgrading your OpenAI plan

### Chatbot not responding
- **Check browser console** for errors
- **Check server logs** for API errors
- **Verify** the API route is accessible at `/api/chat`

### Fallback to basic responses
- If OpenAI is not configured, the chatbot will use basic keyword-based responses
- This is intentional - the chatbot works without OpenAI

---

## 🚀 Advanced Configuration

### Customize System Prompt

Edit the system message in `app/api/chat/route.ts` to customize the chatbot's personality and knowledge:

```typescript
content: `You are a helpful customer service assistant for Live MART...
// Add your custom instructions here
`,
```

### Adjust Temperature

Control creativity vs consistency:
- `temperature: 0.7` - Balanced (default)
- `temperature: 0.3` - More consistent, less creative
- `temperature: 1.0` - More creative, less consistent

### Adjust Max Tokens

Control response length:
- `max_tokens: 500` - Short responses (default)
- `max_tokens: 1000` - Longer responses
- `max_tokens: 2000` - Very detailed responses

---

## 📚 Additional Resources

- [OpenAI API Documentation](https://platform.openai.com/docs)
- [OpenAI Pricing](https://openai.com/pricing)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [OpenAI Node.js Library](https://github.com/openai/openai-node)

---

## ✅ Checklist

- [ ] Created OpenAI account
- [ ] Added payment method
- [ ] Generated API key
- [ ] Installed `openai` package
- [ ] Added `OPENAI_API_KEY` to `.env`
- [ ] Created `/api/chat` route
- [ ] Updated Chatbot component
- [ ] Tested chatbot responses
- [ ] Set up usage limits
- [ ] Monitored costs

---

**Need Help?** If you encounter any issues, check the troubleshooting section or review the OpenAI API documentation.

