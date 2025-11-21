# 🚀 AI Bug Tracker - Smart Debug Assistant

A full-stack web application that intelligently analyzes error logs using Groq AI, with automatic duplicate detection, smart caching, and comprehensive sensitive data redaction including financial and identity information.

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Design Decisions](#design-decisions)
- [Screenshots](#screenshots)
- [License](#license)

## 🎯 Overview

AI Bug Tracker is a production-ready web application that accepts log files, automatically redacts sensitive information, sends them to Groq AI (llama-3.3-70b-versatile) for analysis, and provides structured debugging insights with categorization and human-friendly summaries. The system includes intelligent duplicate detection and caching to minimize API costs and improve response times.

### Key Capabilities

- **AI-Powered Analysis**: Uses Groq AI's LLaMA 3.3 70B model for fast, accurate log analysis
- **Smart Categorization**: Automatic classification with 2-5 contextual tags per error
- **Human-Friendly Summaries**: Non-technical explanations for better understanding
- **Smart Duplicate Detection**: SHA-256 hashing prevents reprocessing identical logs
- **Intelligent Caching**: 85% text similarity matching reuses previous analyses
- **Comprehensive Redaction**: Removes sensitive data including financial and identity information
- **Interactive Dashboard**: Modern UI for uploading, viewing, and managing logs

## ✨ Features

### Core Features

✅ **Log Upload & Parsing**
- Supports `.log`, `.txt`, `.json` files (max 5MB)
- Drag-and-drop interface
- Real-time file validation
- File metadata display

✅ **Sensitive Data Redaction**
- IPv4 & IPv6 addresses
- File paths (Windows & Unix)
- Email addresses
- API keys & tokens
- URLs
- Usernames
- Timestamps
- Session IDs
- Phone numbers (international formats)
- Credit card numbers (13-16 digits)
- Aadhaar numbers (India)
- PAN numbers (India)

✅ **Duplicate Detection**
- SHA-256 content hashing
- Instant duplicate recognition
- Reuses previous analysis

✅ **Smart Caching**
- String similarity analysis (85% threshold)
- Compares with 10 most recent logs
- Reduces API costs significantly

✅ **AI Analysis**
- Issue Type identification
- Root Cause analysis
- Suggested Fix recommendations
- Severity Rating (Low/Medium/High/Critical)
- Categories (2-5 contextual tags)
- Summary (human-friendly explanation)

✅ **Dashboard & History**
- Upload history table
- Statistics overview
- Log viewer modal
- Delete functionality
- Real-time updates

✅ **Security**
- File type validation
- File size limits
- Filename sanitization
- API rate limiting (10 uploads/15min)
- CORS & Helmet security headers

## 🛠 Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Lucide React** - Icons
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Multer** - File upload
- **Groq SDK** - AI integration (llama-3.3-70b-versatile)
- **String Similarity** - Caching algorithm
- **Helmet** - Security middleware
- **Express Rate Limit** - Rate limiting

## 📦 Installation

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Groq API key (free tier available)

### Step 1: Clone the Repository

\`\`\`bash
git clone <repository-url>
cd ai-bug-tracker
\`\`\`

### Step 2: Backend Setup

\`\`\`bash
cd backend
npm install
\`\`\`

Create a `.env` file in the `backend` directory:

\`\`\`env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-bug-tracker
GROQ_API_KEY=your_groq_api_key_here
NODE_ENV=development
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=.log,.txt,.json
\`\`\`

### Step 3: Frontend Setup

\`\`\`bash
cd ../frontend
npm install
\`\`\`

### Step 4: Start MongoDB

Make sure MongoDB is running on your system.

**Local MongoDB:**
\`\`\`bash
mongod
\`\`\`

**MongoDB Atlas:**
Update the \`MONGODB_URI\` in your \`.env\` file with your Atlas connection string.

### Step 5: Run the Application

**Terminal 1 - Backend:**
\`\`\`bash
cd backend
npm start
\`\`\`

**Terminal 2 - Frontend:**
\`\`\`bash
cd frontend
npm run dev
\`\`\`

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🎮 Usage

### 1. Upload a Log File

- Click "Choose a file" or drag and drop a log file
- Supported formats: `.log`, `.txt`, `.json`
- Maximum size: 5MB

### 2. View Analysis

The AI will analyze the log and provide:
- **Summary**: Human-friendly explanation for non-technical users
- **Categories**: 2-5 contextual tags (e.g., "backend", "database", "crash")
- **Issue Type**: Brief name of the error
- **Root Cause**: Detailed explanation
- **Suggested Fix**: Step-by-step solution
- **Severity**: Low, Medium, High, or Critical

### 3. Browse History

- View all uploaded logs in the history table
- Click the eye icon to view log content
- Click the trash icon to delete a log
- See statistics on total, analyzed, and duplicate logs

### 4. Smart Features

- **Duplicate Detection**: If you upload the same log twice, it shows the previous analysis instantly
- **Smart Caching**: Similar logs (85%+ match) reuse cached analysis
- **Data Redaction**: Sensitive information is automatically removed before AI analysis

## 📚 API Documentation

### Endpoints

#### 1. Upload Log
\`\`\`
POST /api/logs/upload
Content-Type: multipart/form-data

Body:
- logFile: File

Response:
{
  "success": true,
  "message": "Log uploaded and analyzed successfully",
  "log": { ... },
  "usedCache": false,
  "redactionStats": { ... },
  "similarity": null
}
\`\`\`

#### 2. Get All Logs
\`\`\`
GET /api/logs

Response:
{
  "success": true,
  "count": 10,
  "logs": [ ... ]
}
\`\`\`

#### 3. Get Single Log
\`\`\`
GET /api/logs/:id

Response:
{
  "success": true,
  "log": { ... }
}
\`\`\`

#### 4. Delete Log
\`\`\`
DELETE /api/logs/:id

Response:
{
  "success": true,
  "message": "Log deleted successfully"
}
\`\`\`

#### 5. Get Statistics
\`\`\`
GET /api/logs/stats

Response:
{
  "success": true,
  "stats": {
    "total": 10,
    "analyzed": 9,
    "severityBreakdown": [ ... ],
    "recentLogs": [ ... ]
  }
}
\`\`\`

## 🏗 Design Decisions

### 1. **Architecture Choice**

**Decision**: Monorepo structure with separate frontend and backend
**Rationale**: 
- Clear separation of concerns
- Independent deployment capability
- Easier testing and maintenance

### 2. **Duplicate Detection - SHA-256 Hashing**

**Decision**: Use SHA-256 for exact duplicate detection
**Rationale**:
- Fast and reliable
- Cryptographically secure
- Minimal collision probability
- Works on normalized content (whitespace-agnostic)

### 3. **Smart Caching - String Similarity**

**Decision**: Use cosine similarity with 85% threshold
**Rationale**:
- Balances accuracy vs. false positives
- Reduces API costs for similar errors
- Compares against 10 most recent logs (performance optimization)
- 85% threshold ensures high relevance

### 4. **Redaction Strategy**

**Decision**: Regex-based pattern matching
**Rationale**:
- No external dependencies
- Fast execution
- Easy to extend with new patterns
- Runs before AI analysis (privacy-first)

### 5. **Database Choice - MongoDB**

**Decision**: MongoDB over SQL databases
**Rationale**:
- Flexible schema for varied log formats
- JSON-native storage
- Fast writes for high upload volume
- Easy to scale horizontally

### 6. **Frontend Framework - React + Vite**

**Decision**: React with Vite instead of Create React App
**Rationale**:
- Vite offers faster build times
- Better development experience
- Smaller bundle sizes
- Modern tooling

### 7. **Styling - Tailwind CSS**

**Decision**: Tailwind over traditional CSS/SCSS
**Rationale**:
- Rapid UI development
- Consistent design system
- Smaller CSS bundle (tree-shaking)
- Responsive design utilities

### 8. **Rate Limiting**

**Decision**: 10 uploads per 15 minutes per IP
**Rationale**:
- Prevents abuse
- Protects OpenAI API quota
- Reasonable for legitimate use
- Per-IP tracking prevents circumvention

### 9. **File Size Limit - 5MB**

**Decision**: Maximum 5MB per file
**Rationale**:
- Prevents memory issues
- Reasonable for most log files
- OpenAI token limit consideration
- Fast upload times

### 10. **AI Model - Groq LLaMA 3.3 70B**

**Decision**: Groq's llama-3.3-70b-versatile over OpenAI GPT-4
**Rationale**:
- Extremely fast inference times (lower latency)
- Cost-effective with generous free tier
- Better accuracy for code analysis
- Structured output support
- Open-source model with transparency

## 🎨 Project Structure

\`\`\`
ai-bug-tracker/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   └── logController.js     # Request handlers
│   ├── middleware/
│   │   ├── rateLimiter.js       # Rate limiting
│   │   └── upload.js            # File upload config
│   ├── models/
│   │   └── Log.js               # Mongoose schema
│   ├── routes/
│   │   └── logRoutes.js         # API routes
│   ├── services/
│   │   └── aiService.js         # Groq AI integration
│   ├── utils/
│   │   ├── errorExtraction.js   # Error extraction logic
│   │   ├── errorPatterns.js     # Error pattern definitions
│   │   ├── fileTypeDetector.js  # File type detection
│   │   ├── hashing.js           # SHA-256 hashing
│   │   ├── redaction.js         # Data redaction
│   │   └── similarity.js        # Text similarity
│   ├── .env.example             # Environment template
│   ├── package.json
│   └── server.js                # Entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnalysisDisplay.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── LogHistory.jsx
│   │   │   └── LogViewer.jsx
│   │   ├── services/
│   │   │   └── api.js           # API client
│   │   ├── utils/
│   │   │   └── helpers.js       # Utility functions
│   │   ├── App.jsx              # Main component
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Global styles
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── README.md
\`\`\`

## 🧪 Testing

### Sample Log Files

The project includes sample log files in the `sample-logs/` directory for testing:

1. **error-nullpointer.log** - NullPointerException
2. **error-database.log** - Database connection error
3. **error-api.json** - API timeout error

### Manual Testing Steps

1. **Upload Test**: Upload a sample log file
2. **Duplicate Test**: Upload the same file again
3. **Similarity Test**: Upload a slightly modified version
4. **Redaction Test**: Check log viewer for redacted data
5. **Delete Test**: Delete a log from history
6. **Rate Limit Test**: Upload 11 files within 15 minutes

## 🔒 Security Features

- ✅ File type validation (whitelist)
- ✅ File size limits
- ✅ Filename sanitization
- ✅ Rate limiting
- ✅ CORS configuration
- ✅ Helmet security headers
- ✅ Environment variable protection
- ✅ Input validation

## 📈 Performance Optimizations

- **Caching**: Reuses analysis for similar logs (saves API costs)
- **Hashing**: Quick duplicate detection
- **Indexing**: MongoDB indexes on hash and date fields
- **Lazy Loading**: Frontend components load on demand
- **Rate Limiting**: Prevents server overload

## 🐛 Troubleshooting

### MongoDB Connection Error
\`\`\`
Error: Cannot connect to MongoDB
\`\`\`
**Solution**: Ensure MongoDB is running and the connection string is correct.

### Groq API Error
\`\`\`
Error: Invalid API key
\`\`\`
**Solution**: Check your `.env` file and ensure `GROQ_API_KEY` is set correctly. Get your free API key from https://console.groq.com

### File Upload Error
\`\`\`
Error: File too large
\`\`\`
**Solution**: Ensure the file is under 5MB and has a valid extension.

## 🚀 Future Enhancements

- [ ] User authentication & authorization
- [ ] Team collaboration features
- [ ] Export analysis to PDF
- [ ] Integration with GitHub/GitLab
- [ ] Real-time log streaming
- [ ] Custom redaction rules
- [ ] Multi-language support
- [ ] Advanced analytics dashboard

## 📄 License

MIT License - feel free to use this project for learning or production purposes.

## 👨‍💻 Author

Built with ❤️ using React, Node.js, MongoDB, and Groq AI

---

**Note**: Remember to keep your Groq API key secure and never commit it to version control!
