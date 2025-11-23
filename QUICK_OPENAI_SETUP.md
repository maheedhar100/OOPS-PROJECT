# 🚀 Quick OpenAI API Key Setup

## Step 1: Get Your OpenAI API Key

1. Go to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click **"Create new secret key"**
4. Give it a name (e.g., "Live MART Chatbot")
5. **Copy the key immediately** - you won't see it again!

## Step 2: Install OpenAI Package

```bash
npm install openai
```

## Step 3: Add to .env File

Open your `.env` file in the project root and add:

```env
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-3.5-turbo
```

**Important**: 
- Replace `sk-your-api-key-here` with your actual API key
- Don't use quotes around the value
- The key should start with `sk-`

### Example .env file:

```env
# Database
DATABASE_URL=your-database-url

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret

# OpenAI (Add these lines)
OPENAI_API_KEY=sk-proj-abc123xyz789def456ghi012jkl345mno678pqr901stu234vwx567
OPENAI_MODEL=gpt-3.5-turbo

# Other existing variables...
```

## Step 4: Restart Server

After adding the API key:

1. **Stop** your development server (Ctrl+C)
2. **Start** it again:
   ```bash
   npm run dev
   ```

## Step 5: Test It

1. Open your website
2. Click the chat button (bottom-right)
3. Send a message
4. You should get intelligent AI responses!

---

## ⚠️ Important Notes

### If You Don't Have an OpenAI Account:

1. **Sign up** at [https://platform.openai.com/signup](https://platform.openai.com/signup)
2. **Add payment method** (required, but you get $5 free credit)
3. **Generate API key** as described above

### If API Key Doesn't Work:

- ✅ Check there are no extra spaces in `.env`
- ✅ Make sure the key starts with `sk-`
- ✅ Restart the server after adding the key
- ✅ Check browser console (F12) for errors

### Cost Information:

- **GPT-3.5-turbo**: ~$0.0001 per conversation (very cheap!)
- **Free credit**: $5 for new accounts
- **Monitor usage**: [https://platform.openai.com/usage](https://platform.openai.com/usage)

---

## ✅ That's It!

The chatbot will automatically:
- Use OpenAI when the key is configured
- Fall back to basic responses if not configured
- Handle errors gracefully

**No other changes needed!** The API route and chatbot component are already set up.

---

For detailed setup instructions, see `OPENAI_CHATBOT_SETUP.md`

