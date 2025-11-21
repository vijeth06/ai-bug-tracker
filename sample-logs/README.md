# Sample Log Files for Testing

This directory contains sample log files for testing the AI Bug Tracker application.

## Files

### 1. error-nullpointer.log
- **Type**: Java NullPointerException
- **Severity**: High
- **Description**: Classic null pointer error in user authentication

### 2. error-database.log
- **Type**: Database Connection Timeout
- **Severity**: Critical
- **Description**: MongoDB connection failure in payment service

### 3. error-api.json
- **Type**: API Request Timeout
- **Severity**: High
- **Description**: External payment gateway timeout in JSON format

## Testing Scenarios

### Scenario 1: Basic Upload
Upload any of these files to see AI analysis.

### Scenario 2: Duplicate Detection
1. Upload `error-nullpointer.log`
2. Upload the same file again
3. You should see "Duplicate Detected" message

### Scenario 3: Smart Caching
1. Upload `error-database.log`
2. Modify a few words in the file (keep the structure)
3. Upload the modified version
4. If similarity > 85%, cached analysis will be used

### Scenario 4: Data Redaction
1. Upload any file
2. Click "View" in the history table
3. Compare "Original" vs "Redacted" versions
4. Verify sensitive data is removed

## Sensitive Data Included

These logs intentionally contain sensitive data for testing redaction:
- ✅ IP addresses (IPv4)
- ✅ Email addresses
- ✅ API keys and tokens
- ✅ File paths (Windows & Unix)
- ✅ Database credentials
- ✅ Session IDs
- ✅ URLs
- ✅ Timestamps

All should be automatically redacted before AI analysis.
