import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI('AIzaSyBKWTXOkdpfm9mqlMDCLXy176ExYxi4o5Y');

async function listModels() {
  try {
    console.log('Fetching available Gemini models...\n');
    
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyBKWTXOkdpfm9mqlMDCLXy176ExYxi4o5Y');
    const data = await response.json();
    
    if (data.models) {
      console.log('Available models:');
      data.models.forEach(model => {
        console.log(`\n- ${model.name}`);
        console.log(`  Display Name: ${model.displayName}`);
        console.log(`  Supported Methods: ${model.supportedGenerationMethods?.join(', ') || 'N/A'}`);
      });
    } else {
      console.log('No models found or error:', data);
    }
  } catch (error) {
    console.error('Error listing models:', error.message);
  }
}

listModels();
