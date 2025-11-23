import { NextResponse } from 'next/server'
import OpenAI from 'openai'

// Initialize OpenAI client (only if API key is configured)
let openai: OpenAI | null = null

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })
}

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
    if (!openai || !process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { 
          error: 'OpenAI API key not configured',
          fallback: true 
        },
        { status: 200 } // Return 200 so frontend can handle fallback
      )
    }

    // Build conversation context
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: `You are a helpful customer service assistant for MANAM MART, an e-commerce platform based in India. 
        You help customers with:
        - Finding products
        - Order tracking
        - Payment issues
        - Account management
        - Returns and refunds
        - General questions about the platform
        
        Be friendly, professional, and concise. Use Indian Rupee (₹) for prices. 
        If you don't know something specific, direct them to contact support at support@manammart.com.
        
        Current date: ${new Date().toLocaleDateString('en-IN', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}`,
      },
      // Add conversation history
      ...(conversationHistory || []).map((msg: any) => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text,
      })) as OpenAI.Chat.Completions.ChatCompletionMessageParam[],
      // Add current message
      {
        role: 'user',
        content: message,
      },
    ]

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: messages,
      temperature: 0.7,
      max_tokens: 500,
    })

    const botResponse = completion.choices[0]?.message?.content || 'I apologize, but I couldn\'t generate a response. Please try again.'

    return NextResponse.json({
      response: botResponse,
      model: completion.model,
    })
  } catch (error: any) {
    console.error('OpenAI API error:', error)
    
    // Handle specific OpenAI errors
    if (error.status === 401) {
      return NextResponse.json(
        { 
          error: 'Invalid OpenAI API key. Please check your configuration.',
          fallback: true 
        },
        { status: 200 }
      )
    }
    
    if (error.status === 429) {
      return NextResponse.json(
        { 
          error: 'OpenAI API rate limit exceeded. Please try again later.',
          fallback: true 
        },
        { status: 200 }
      )
    }

    if (error.status === 500) {
      return NextResponse.json(
        { 
          error: 'OpenAI service is temporarily unavailable. Please try again later.',
          fallback: true 
        },
        { status: 200 }
      )
    }

    // For other errors, return fallback
    return NextResponse.json(
      { 
        error: 'Failed to get response from AI. Using fallback responses.',
        fallback: true 
      },
      { status: 200 }
    )
  }
}

