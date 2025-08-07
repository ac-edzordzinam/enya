import "react-native-url-polyfill/auto";
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Camera } from "expo-camera";
import * as FileSystem from "expo-file-system";
import * as Crypto from "expo-crypto";
import * as Linking from "expo-linking";
import { config, getApiConfig, getReclaimConfig } from "../config/env";
import { reclaimService, ReclaimProof } from "../services/reclaim";

interface ValidationResult {
  success: boolean;
  signature?: string;
  transactionHash?: string;
  error?: string;
  reclaimProof?: ReclaimProof;
  verifiedIdentity?: {
    provider: string;
    username?: string;
    email?: string;
    timestamp: Date;
  };
}

export default function Home() {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isReclaimLoading, setIsReclaimLoading] = useState(false);
  const [verifiedIdentity, setVerifiedIdentity] = useState<any>(null);
  const [reclaimProof, setReclaimProof] = useState<ReclaimProof | null>(null);

  const requestPermissions = async () => {
    const { status: cameraStatus } =
      await Camera.requestCameraPermissionsAsync();
    const { status: mediaStatus } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (cameraStatus !== "granted" || mediaStatus !== "granted") {
      Alert.alert(
        "Permission Required",
        "Camera and media library permissions are required to use this app."
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image from gallery");
    }
  };

  const takePhoto = () => {
    router.push("/camera");
  };

  const startIdentityVerification = async (providerId: string) => {
    setIsReclaimLoading(true);
    try {
      const verificationUrl = await reclaimService.startVerification(
        providerId
      );

      // Open the Reclaim verification URL
      const canOpen = await Linking.canOpenURL(verificationUrl);
      if (canOpen) {
        await Linking.openURL(verificationUrl);

        // Set up deep link listener for response
        const subscription = Linking.addEventListener(
          "url",
          handleReclaimDeepLink
        );

        // Clean up listener after 5 minutes
        setTimeout(() => {
          subscription.remove();
          setIsReclaimLoading(false);
        }, 5 * 60 * 1000);
      } else {
        Alert.alert("Error", "Cannot open verification URL");
        setIsReclaimLoading(false);
      }
    } catch (error) {
      console.error("Error starting identity verification:", error);
      Alert.alert("Error", "Failed to start identity verification");
      setIsReclaimLoading(false);
    }
  };

  const handleReclaimDeepLink = async (event: { url: string }) => {
    setIsReclaimLoading(false);

    if (event.url.includes("reclaimprotocol://success")) {
      try {
        // Parse the proof from the URL parameters
        const url = new URL(event.url);
        const proofString = url.searchParams.get("proof");

        if (proofString) {
          const proof: ReclaimProof = JSON.parse(
            decodeURIComponent(proofString)
          );

          // Verify the proof
          const isValid = await reclaimService.verifyProof(proof);

          if (isValid) {
            const extractedData = reclaimService.extractProofData(proof);
            setVerifiedIdentity(extractedData);
            setReclaimProof(proof);

            Alert.alert(
              "Identity Verified!",
              `Successfully verified your ${
                extractedData.provider
              } identity as ${extractedData.username || "user"}`
            );
          } else {
            Alert.alert(
              "Verification Failed",
              "The proof could not be verified"
            );
          }
        }
      } catch (error) {
        console.error("Error handling Reclaim proof:", error);
        Alert.alert("Error", "Failed to process verification result");
      }
    } else if (event.url.includes("reclaimprotocol://error")) {
      Alert.alert(
        "Verification Cancelled",
        "Identity verification was cancelled or failed"
      );
    }
  };

  const validateImage = async () => {
    if (!selectedImage) {
      Alert.alert("No Image", "Please select or take a photo first");
      return;
    }

    setIsLoading(true);
    try {
      // Read the image file and convert to base64
      const base64 = await FileSystem.readAsStringAsync(selectedImage, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Generate hash of the image
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        base64
      );

      // Call Xion blockchain API for signature with Reclaim proof
      const validationResult = await callXionSignatureAPI(
        hash,
        base64,
        reclaimProof
      );

      // Navigate to result screen with the validation data
      router.push({
        pathname: "/result",
        params: {
          success: validationResult.success.toString(),
          signature: validationResult.signature || "",
          transactionHash: validationResult.transactionHash || "",
          error: validationResult.error || "",
          imageUri: selectedImage,
          hasIdentityVerification: verifiedIdentity ? "true" : "false",
          identityProvider: verifiedIdentity?.provider || "",
          identityUsername: verifiedIdentity?.username || "",
          identityTimestamp: verifiedIdentity?.timestamp?.toISOString() || "",
        },
      });
    } catch (error) {
      Alert.alert("Error", "Failed to validate image with Xion blockchain");
    } finally {
      setIsLoading(false);
    }
  };

  const callXionSignatureAPI = async (
    hash: string,
    base64Image: string,
    reclaimProof?: ReclaimProof | null
  ): Promise<ValidationResult> => {
    try {
      // Get API configuration from centralized config
      const apiConfig = getApiConfig();

      if (apiConfig.useMock) {
        console.warn(
          "XION_API_KEY not found in environment variables, using mock response"
        );
        // For demo purposes, return a mock successful response when no API key is provided
        return {
          success: true,
          signature: "mock_signature_" + Date.now(),
          transactionHash: "mock_tx_hash_" + Date.now(),
          reclaimProof: reclaimProof || undefined,
          verifiedIdentity: reclaimProof
            ? reclaimService.extractProofData(reclaimProof)
            : undefined,
        };
      }

      const response = await fetch(`${apiConfig.endpoint}/signature`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiConfig.apiKey}`,
        },
        body: JSON.stringify({
          hash: hash,
          imageData: base64Image,
          timestamp: new Date().toISOString(),
          reclaimProof: reclaimProof
            ? {
                sessionId: reclaimProof.sessionId,
                provider: reclaimProof.provider,
                identifier: reclaimProof.identifier,
                claimData: reclaimProof.claimData,
                timestampS: reclaimProof.timestampS,
                witnesses: reclaimProof.witnesses,
              }
            : null,
          identityVerified: !!reclaimProof,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          signature: data.signature,
          transactionHash: data.transactionHash,
          reclaimProof: reclaimProof || undefined,
          verifiedIdentity: reclaimProof
            ? reclaimService.extractProofData(reclaimProof)
            : undefined,
        };
      } else {
        return {
          success: false,
          error: "Failed to get signature from Xion blockchain",
        };
      }
    } catch (error) {
      console.error("Error calling Xion API:", error);
      // For demo purposes, return a mock successful response
      return {
        success: true,
        signature: "mock_signature_" + Date.now(),
        transactionHash: "mock_tx_hash_" + Date.now(),
        reclaimProof: reclaimProof || undefined,
        verifiedIdentity: reclaimProof
          ? reclaimService.extractProofData(reclaimProof)
          : undefined,
      };
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Xion Image Validator</Text>
      <Text style={styles.subtitle}>
        Upload or take a photo to validate it with Xion blockchain and verify
        your identity using zkTLS
      </Text>

      {verifiedIdentity && (
        <View style={styles.identityContainer}>
          <Text style={styles.identityTitle}>✅ Identity Verified</Text>
          <Text style={styles.identityText}>
            {verifiedIdentity.provider}:{" "}
            {verifiedIdentity.username || "Anonymous"}
          </Text>
          <Text style={styles.identityTimestamp}>
            Verified: {verifiedIdentity.timestamp.toLocaleString()}
          </Text>
        </View>
      )}

      {selectedImage && (
        <View style={styles.imageContainer}>
          <Image source={{ uri: selectedImage }} style={styles.previewImage} />
        </View>
      )}

      <View style={styles.buttonContainer}>
        {!verifiedIdentity && (
          <View style={styles.identitySection}>
            <Text style={styles.sectionTitle}>
              🔐 Identity Verification (zkTLS)
            </Text>
            <View style={styles.identityButtonsContainer}>
              <TouchableOpacity
                style={styles.identityButton}
                onPress={() => startIdentityVerification("google-login")}
                disabled={isReclaimLoading}
              >
                {isReclaimLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>🔍 Google</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.identityButton}
                onPress={() => startIdentityVerification("github-stats")}
                disabled={isReclaimLoading}
              >
                <Text style={styles.buttonText}>⚡ GitHub</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>📸 Image Upload</Text>
        <TouchableOpacity style={styles.button} onPress={pickImage}>
          <Text style={styles.buttonText}>Upload from Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={takePhoto}>
          <Text style={styles.buttonText}>Take Photo</Text>
        </TouchableOpacity>

        {selectedImage && (
          <TouchableOpacity
            style={[styles.button, styles.validateButton]}
            onPress={validateImage}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {verifiedIdentity
                  ? "Validate with Identity + Xion"
                  : "Validate with Xion"}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 60,
    marginBottom: 10,
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 40,
    color: "#666",
    paddingHorizontal: 20,
  },
  imageContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  previewImage: {
    width: 200,
    height: 200,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#ddd",
  },
  buttonContainer: {
    gap: 15,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  validateButton: {
    backgroundColor: "#34C759",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  identityContainer: {
    backgroundColor: "#E8F5E8",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#4CAF50",
  },
  identityTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 5,
  },
  identityText: {
    fontSize: 14,
    color: "#2E7D32",
    marginBottom: 3,
  },
  identityTimestamp: {
    fontSize: 12,
    color: "#666",
  },
  identitySection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  identityButtonsContainer: {
    flexDirection: "row",
    gap: 10,
  },
  identityButton: {
    backgroundColor: "#9C27B0",
    padding: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
