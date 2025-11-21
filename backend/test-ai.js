import { analyzeLog } from './services/aiService.js';

const testLog = `ERROR: NullPointerException at line 42
java.lang.NullPointerException
    at com.example.App.main(App.java:42)`;

console.log('Testing Gemini AI integration...\n');

analyzeLog(testLog).then(result => {
  console.log('Result:', JSON.stringify(result, null, 2));
  process.exit(0);
}).catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
