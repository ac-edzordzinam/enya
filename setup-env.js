#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const envTemplate = `# Xion Blockchain API Configuration
# Copy this file to .env and fill in your actual values

EXPO_PUBLIC_XION_API_KEY=your_xion_api_key_here
EXPO_PUBLIC_XION_API_ENDPOINT=https://api.xion.network
EXPO_PUBLIC_XION_RPC_ENDPOINT=https://rpc.xion.network
EXPO_PUBLIC_XION_REST_ENDPOINT=https://rest.xion.network
EXPO_PUBLIC_XION_EXPLORER_URL=https://explorer.xion.network

# Contract Addresses (if needed for signature service)
EXPO_PUBLIC_SIGNATURE_CONTRACT_ADDRESS=your_signature_contract_address_here
EXPO_PUBLIC_TREASURY_CONTRACT_ADDRESS=your_treasury_contract_address_here

# App Configuration
EXPO_PUBLIC_APP_NAME=Xion Image Validator
EXPO_PUBLIC_APP_VERSION=1.0.0
`;

const envPath = path.join(__dirname, '.env');

console.log('🚀 Setting up environment variables for Xion Image Validator...\n');

if (fs.existsSync(envPath)) {
  console.log('⚠️  .env file already exists. Skipping creation.');
  console.log('   If you want to reset it, delete the existing .env file and run this script again.\n');
} else {
  fs.writeFileSync(envPath, envTemplate);
  console.log('✅ Created .env file with template values.');
  console.log('📝 Please edit the .env file and add your actual Xion API credentials.\n');
}

console.log('📋 Next steps:');
console.log('   1. Edit the .env file and replace placeholder values with your actual credentials');
console.log('   2. Run "npm install" to install dependencies');
console.log('   3. Run "npm start" to start the development server');
console.log('   4. Make sure you have Expo Go app updated to support SDK 53');
console.log('\n🔗 For more information, see the README.md file'); 