import { ReclaimProofRequest } from "@reclaimprotocol/js-sdk";
import { getReclaimConfig } from "../config/env";

export interface ReclaimProof {
  sessionId: string;
  provider: string;
  identifier: string;
  claimData: any;
  context: string;
  parameters: any;
  timestampS: number;
  witnesses: string[];
  extractedParameterValues: any;
}

export interface ReclaimProofRequestConfig {
  title: string;
  description: string;
  providers: Array<{
    provider: string;
    params?: any;
  }>;
}

export class ReclaimService {
  private config: ReturnType<typeof getReclaimConfig>;

  constructor() {
    this.config = getReclaimConfig();

    if (!this.config.isConfigured) {
      throw new Error(
        "Reclaim Protocol is not configured. Please check your environment variables."
      );
    }
  }

  async createProofRequest(config: ReclaimProofRequestConfig): Promise<string> {
    try {
      // Use the first provider for initialization
      const primaryProvider = config.providers[0];

      const reclaim = await ReclaimProofRequest.init(
        this.config.applicationId,
        this.config.applicationSecret,
        primaryProvider.provider
      );

      // Set metadata (title, description)
      reclaim.setMetadata({
        name: config.title,
        description: config.description,
      });

      // Add all providers
      for (const providerConfig of config.providers) {
        reclaim.addProvider(providerConfig.provider, providerConfig.params);
      }

      // Optional: Set mobile callback
      reclaim.setSuccessCallbackUrl("reclaimprotocol://success");

      const requestUrl = await reclaim.getRequestUrl();
      return requestUrl;
    } catch (error) {
      console.error("Error creating Reclaim proof request:", error);
      throw new Error("Failed to create proof request");
    }
  }

  async verifyProof(proof: ReclaimProof): Promise<boolean> {
    try {
      if (!proof.sessionId || !proof.provider || !proof.claimData) {
        return false;
      }

      const currentTime = Math.floor(Date.now() / 1000);
      const timeDiff = currentTime - proof.timestampS;
      if (timeDiff > 24 * 60 * 60) {
        console.warn("Proof is older than 24 hours");
        return false;
      }

      return true;
    } catch (error) {
      console.error("Error verifying Reclaim proof:", error);
      return false;
    }
  }

  extractProofData(proof: ReclaimProof): {
    provider: string;
    userId?: string;
    username?: string;
    email?: string;
    verifiedData: any;
    timestamp: Date;
  } {
    return {
      provider: proof.provider,
      userId: proof.extractedParameterValues?.userId,
      username: proof.extractedParameterValues?.username,
      email: proof.extractedParameterValues?.email,
      verifiedData: proof.claimData,
      timestamp: new Date(proof.timestampS * 1000),
    };
  }

  getIdentityProviders(): Array<{
    id: string;
    name: string;
    description: string;
    icon?: string;
  }> {
    return [
      {
        id: "google-login",
        name: "Google",
        description: "Verify your identity with Google account",
        icon: "🔍",
      },
      {
        id: "github-stats",
        name: "GitHub",
        description: "Verify your GitHub profile and contributions",
        icon: "⚡",
      },
      {
        id: "twitter-stats",
        name: "Twitter/X",
        description: "Verify your Twitter account and activity",
        icon: "🐦",
      },
      {
        id: "linkedin-profile",
        name: "LinkedIn",
        description: "Verify your professional LinkedIn profile",
        icon: "💼",
      },
      {
        id: "reddit-karma",
        name: "Reddit",
        description: "Verify your Reddit account and karma",
        icon: "🔮",
      },
    ];
  }

  async startVerification(providerId: string): Promise<string> {
    const provider = this.getIdentityProviders().find(
      (p) => p.id === providerId
    );
    if (!provider) {
      throw new Error(`Unknown provider: ${providerId}`);
    }

    const proofConfig: ReclaimProofRequestConfig = {
      title: `Verify ${provider.name} Identity`,
      description: `Generate a zkTLS proof of your ${provider.name} account to verify your identity.`,
      providers: [
        {
          provider: providerId,
          params: {},
        },
      ],
    };

    return await this.createProofRequest(proofConfig);
  }
}

// Export singleton instance
export const reclaimService = new ReclaimService();
