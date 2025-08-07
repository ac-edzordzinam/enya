export const config = {
  // Xion Blockchain API Configuration
  xion: {
    apiKey: process.env.EXPO_PUBLIC_XION_API_KEY,
    apiEndpoint: process.env.EXPO_PUBLIC_XION_API_ENDPOINT || "https://api.xion.network",
    rpcEndpoint: process.env.EXPO_PUBLIC_XION_RPC_ENDPOINT || "https://rpc.xion.network",
    restEndpoint: process.env.EXPO_PUBLIC_XION_REST_ENDPOINT || "https://rest.xion.network",
    explorerUrl: process.env.EXPO_PUBLIC_XION_EXPLORER_URL || "https://explorer.xion.network",
  },

  // Reclaim Protocol Configuration
  reclaim: {
    applicationId: process.env.EXPO_PUBLIC_RECLAIM_APPLICATION_ID,
    applicationSecret: process.env.EXPO_PUBLIC_RECLAIM_APPLICATION_SECRET,
    apiUrl: process.env.EXPO_PUBLIC_RECLAIM_API_URL || "https://api.reclaimprotocol.org",
  },

  // Contract Addresses
  contracts: {
    signatureContract: process.env.EXPO_PUBLIC_SIGNATURE_CONTRACT_ADDRESS|| "mock_signature_contract_address",
    treasuryContract: process.env.EXPO_PUBLIC_TREASURY_CONTRACT_ADDRESS|| "mock_treasury_contract_address",
  },

  // App Configuration
  app: {
    name: process.env.EXPO_PUBLIC_APP_NAME || "Xion Image Validator",
    version: process.env.EXPO_PUBLIC_APP_VERSION || "1.0.0",
  },

  // Feature flags
  features: {
    useMockApi: !process.env.EXPO_PUBLIC_XION_API_KEY,
    enableReclaim: true,
  },
};

// Helper function to check if API is configured
export const isApiConfigured = (): boolean => {
  return !!config.xion.apiKey;
};

// Helper function to check if Reclaim is configured
export const isReclaimConfigured = (): boolean => {
  return !!(config.reclaim.applicationId && config.reclaim.applicationSecret);
};

// Helper function to get API configuration
export const getApiConfig = () => {
  return {
    endpoint: config.xion.apiEndpoint,
    apiKey: config.xion.apiKey,
    useMock: config.features.useMockApi,
  };
};

// Helper function to get Reclaim configuration
export const getReclaimConfig = () => {
  return {
    applicationId: config.reclaim.applicationId,
    applicationSecret: config.reclaim.applicationSecret,
    apiUrl: config.reclaim.apiUrl,
    isConfigured: isReclaimConfigured(),
  };
};

