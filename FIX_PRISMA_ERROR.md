# 🔧 Fix Prisma EPERM Error on Windows

## Error You're Seeing:
```
EPERM: operation not permitted, rename '...query_engine-windows.dll.node.tmp...' -> '...query_engine-windows.dll.node'
```

## Why This Happens:
This error occurs when:
- Your development server (`npm run dev`) is still running
- Another Node.js process is using the Prisma files
- Windows has locked the file

## ✅ Solutions (Try in Order):

### Solution 1: Stop All Node Processes (Recommended)

1. **Stop your development server:**
   - Go to the terminal where `npm run dev` is running
   - Press `Ctrl + C` to stop it
   - Wait a few seconds

2. **Kill all Node processes:**
   ```powershell
   # In PowerShell, run:
   Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
   ```

3. **Try again:**
   ```bash
   npm run db:generate
   ```

### Solution 2: Close VS Code/Editor and Retry

1. Close VS Code/Cursor completely
2. Reopen it
3. Run the command again:
   ```bash
   npm run db:generate
   ```

### Solution 3: Delete Prisma Client and Regenerate

1. **Delete the Prisma client folder:**
   ```powershell
   Remove-Item -Recurse -Force node_modules\.prisma -ErrorAction SilentlyContinue
   ```

2. **Regenerate:**
   ```bash
   npm run db:generate
   ```

### Solution 4: Run as Administrator

1. **Close all terminals**
2. **Right-click PowerShell/Command Prompt**
3. **Select "Run as Administrator"**
4. **Navigate to your project:**
   ```powershell
   cd C:\Users\Maheedhar\Desktop\live-mart
   ```
5. **Run:**
   ```bash
   npm run db:generate
   ```

### Solution 5: Restart Computer (Last Resort)

If nothing works:
1. Save all your work
2. Restart your computer
3. After restart, run:
   ```bash
   npm run db:generate
   ```

---

## 🚀 Quick Fix Script

Run this in PowerShell to automatically fix it:

```powershell
# Stop all Node processes
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# Wait 2 seconds
Start-Sleep -Seconds 2

# Delete Prisma client
Remove-Item -Recurse -Force node_modules\.prisma -ErrorAction SilentlyContinue

# Regenerate
npm run db:generate
```

---

## ✅ After Fixing, Complete Setup:

Once `npm run db:generate` works:

```bash
# Push schema to database
npm run db:push

# (Optional) Add sample data
npm run db:seed
```

---

## 🔍 Prevention Tips:

1. **Always stop the dev server before running Prisma commands:**
   - Press `Ctrl + C` in the terminal running `npm run dev`
   - Wait a few seconds
   - Then run `npm run db:generate`

2. **Use separate terminals:**
   - Terminal 1: `npm run dev` (keep running)
   - Terminal 2: For Prisma commands (stop dev server first)

3. **Check for running processes:**
   ```powershell
   Get-Process | Where-Object {$_.ProcessName -like "*node*"}
   ```

---

## 🆘 Still Not Working?

If you still get the error:

1. **Check if file is locked:**
   ```powershell
   # Try to delete the file manually
   Remove-Item node_modules\.prisma\client\query_engine-windows.dll.node -Force
   ```

2. **Check Windows Task Manager:**
   - Press `Ctrl + Shift + Esc`
   - Look for `node.exe` processes
   - End all Node.js processes
   - Try again

3. **Use Resource Monitor:**
   - Open Resource Monitor (search in Start menu)
   - Go to CPU tab
   - Search for `query_engine`
   - End any processes using it

---

**Most Common Fix: Just stop your dev server (`Ctrl + C`) and try again!** ✅

