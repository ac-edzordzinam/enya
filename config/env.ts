// Environment configuration for Xion Image Validator
export const config = {
  // Xion Blockchain API Configuration
  xion: {
    apiKey: process.env.EXPO_PUBLIC_XION_API_KEY,
    apiEndpoint: process.env.EXPO_PUBLIC_XION_API_ENDPOINT || 'https://api.xion.network',
    rpcEndpoint: process.env.EXPO_PUBLIC_XION_RPC_ENDPOINT || 'https://rpc.xion.network',
    restEndpoint: process.env.EXPO_PUBLIC_XION_REST_ENDPOINT || 'https://rest.xion.network',
    explorerUrl: process.env.EXPO_PUBLIC_XION_EXPLORER_URL || 'https://explorer.xion.network',
  },
  
  // Contract Addresses
  contracts: {
    signatureContract: process.env.EXPO_PUBLIC_SIGNATURE_CONTRACT_ADDRESS,
    treasuryContract: process.env.EXPO_PUBLIC_TREASURY_CONTRACT_ADDRESS,
  },
  
  // App Configuration
  app: {
    name: process.env.EXPO_PUBLIC_APP_NAME || 'Xion Image Validator',
    version: process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
  },
  
  // Feature flags
  features: {
    useMockApi: !process.env.EXPO_PUBLIC_XION_API_KEY,
  },
};

// Helper function to check if API is configured
export const isApiConfigured = (): boolean => {
  return !!config.xion.apiKey;
};

// Helper function to get API configuration
export const getApiConfig = () => {
  return {
    endpoint: config.xion.apiEndpoint,
    apiKey: config.xion.apiKey,
    useMock: config.features.useMockApi,
  };
}; 