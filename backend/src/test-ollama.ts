/**
 * Test script to run Ollama examples
 * Run with: npx ts-node src/test-ollama.ts
 */

import dotenv from 'dotenv';
import {
  exampleHealthCheck,
  exampleJSON,
  exampleText,
  exampleAnalyzeProposal
} from './examples/ollama-usage.example';

// Load environment variables
dotenv.config();

async function runTests() {
  console.log('='.repeat(60));
  console.log('🧪 Testing Ollama Service');
  console.log('='.repeat(60));
  console.log();

  // Test 1: Health Check
  console.log('Test 1: Health Check');
  console.log('-'.repeat(60));
  await exampleHealthCheck();
  console.log();

  // Test 2: Generate JSON (RFP extraction)
  console.log('Test 2: Extract RFP Structure (JSON)');
  console.log('-'.repeat(60));
  await exampleJSON();
  console.log();

  // Test 3: Generate Text (Email generation)
  console.log('Test 3: Generate Email Body (Text)');
  console.log('-'.repeat(60));
  await exampleText();
  console.log();

  // Test 4: Analyze Proposal
  console.log('Test 4: Analyze Vendor Proposal');
  console.log('-'.repeat(60));
  await exampleAnalyzeProposal();
  console.log();

  console.log('='.repeat(60));
  console.log('All tests completed!');
  console.log('='.repeat(60));
}

// Run all tests
runTests().catch((error) => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});

