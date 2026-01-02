# Quick Start Guide

## 🚀 Getting Started

1. **Navigate to the folder:**
   ```bash
   cd excel-merge-tool
   ```

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Open your browser:**
   ```
   http://localhost:3000
   ```

4. **Upload your files:**
   - Click on each file upload area
   - Select your CSV files:
     - Winner file
     - Prizes file  
     - Coupons file

5. **Click "Merge Files"**

6. **Download the result:**
   - View the statistics
   - Click "Download Merged File"

## 📁 File Structure

```
excel-merge-tool/
├── public/           # Frontend files
│   ├── index.html   # Dashboard UI
│   ├── style.css    # Styling
│   └── script.js    # Frontend logic
├── server.js        # Backend server
├── mergeLogic.js    # Merge processing logic
├── package.json     # Dependencies
└── README.md        # Full documentation
```

## ✨ Features

- ✅ Drag & drop file uploads
- ✅ Real-time processing
- ✅ Statistics display
- ✅ One-click download
- ✅ Clean, modern UI

## 🛠️ Troubleshooting

**Port 3000 already in use?**
- Change the PORT in `server.js` to a different number (e.g., 3001)

**Files not uploading?**
- Make sure files are CSV format
- Check file size (should be reasonable)

**Merge errors?**
- Verify all three files are uploaded
- Check that column names match expected format

