import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { config } from "../config/env";

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const success = params.success === "true";
  const signature = params.signature as string;
  const transactionHash = params.transactionHash as string;
  const error = params.error as string;
  const imageUri = params.imageUri as string;
  const hasIdentityVerification = params.hasIdentityVerification === "true";
  const identityProvider = params.identityProvider as string;
  const identityUsername = params.identityUsername as string;
  const identityTimestamp = params.identityTimestamp as string;

  const copyToClipboard = (text: string, label: string) => {
    // In a real app, you would use Clipboard API
    Alert.alert("Copied!", `${label} copied to clipboard`);
  };

  const viewOnExplorer = () => {
    if (transactionHash) {
      const fullUrl = `${config.xion.explorerUrl}/tx/${transactionHash}`;
      Alert.alert("Blockchain Explorer", `Would open: ${fullUrl}`);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
          {success ? "✅ Validation Successful" : "❌ Validation Failed"}
        </Text>

        {hasIdentityVerification && (
          <Text style={styles.subtitle}>
            🔐 Identity Verified via zkTLS: {identityProvider} (
            {identityUsername})
          </Text>
        )}

        {imageUri && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUri }} style={styles.image} />
          </View>
        )}

        {success ? (
          <View style={styles.successContainer}>
            {hasIdentityVerification && (
              <>
                <Text style={styles.sectionTitle}>
                  🔐 Identity Verification (zkTLS)
                </Text>
                <View style={styles.identitySection}>
                  <View style={styles.dataContainer}>
                    <Text style={styles.label}>Provider:</Text>
                    <View style={styles.dataBox}>
                      <Text style={styles.dataText}>{identityProvider}</Text>
                    </View>
                  </View>

                  <View style={styles.dataContainer}>
                    <Text style={styles.label}>Username:</Text>
                    <View style={styles.dataBox}>
                      <Text style={styles.dataText}>
                        {identityUsername || "Anonymous"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.dataContainer}>
                    <Text style={styles.label}>Verified At:</Text>
                    <View style={styles.dataBox}>
                      <Text style={styles.dataText}>
                        {identityTimestamp
                          ? new Date(identityTimestamp).toLocaleString()
                          : "N/A"}
                      </Text>
                    </View>
                  </View>
                </View>
              </>
            )}

            <Text style={styles.sectionTitle}>Blockchain Signature</Text>
            <View style={styles.dataContainer}>
              <Text style={styles.label}>Signature:</Text>
              <TouchableOpacity
                style={styles.dataBox}
                onPress={() => copyToClipboard(signature, "Signature")}
              >
                <Text style={styles.dataText} numberOfLines={3}>
                  {signature}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.dataContainer}>
              <Text style={styles.label}>Transaction Hash:</Text>
              <TouchableOpacity
                style={styles.dataBox}
                onPress={() =>
                  copyToClipboard(transactionHash, "Transaction Hash")
                }
              >
                <Text style={styles.dataText} numberOfLines={3}>
                  {transactionHash}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.explorerButton}
              onPress={viewOnExplorer}
            >
              <Text style={styles.explorerButtonText}>
                View on Xion Explorer
              </Text>
            </TouchableOpacity>

            <View style={styles.infoContainer}>
              <Text style={styles.infoTitle}>What this means:</Text>
              {hasIdentityVerification && (
                <>
                  <Text style={styles.infoText}>
                    • Your identity was verified using zkTLS (Zero-Knowledge
                    Transport Layer Security)
                  </Text>
                  <Text style={styles.infoText}>
                    • The verification proves you own the {identityProvider}{" "}
                    account without revealing sensitive data
                  </Text>
                </>
              )}
              <Text style={styles.infoText}>
                • Your image has been cryptographically signed and stored on the
                Xion blockchain
              </Text>
              <Text style={styles.infoText}>
                • The signature proves the image's authenticity and timestamp
              </Text>
              <Text style={styles.infoText}>
                • Anyone can verify this signature using the transaction hash
              </Text>
              {hasIdentityVerification && (
                <Text style={styles.infoText}>
                  • The combination provides both image authenticity and
                  verified user identity
                </Text>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error: {error}</Text>
            <Text style={styles.errorInfo}>
              The image could not be validated with the Xion blockchain. Please
              try again.
            </Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/")}
          >
            <Text style={styles.buttonText}>Validate Another Image</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    color: "#666",
    backgroundColor: "#f0f8ff",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#9C27B0",
  },
  imageContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#ddd",
  },
  successContainer: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  dataContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 5,
    color: "#666",
  },
  dataBox: {
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  dataText: {
    fontSize: 12,
    fontFamily: "monospace",
    color: "#495057",
  },
  explorerButton: {
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
  },
  explorerButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  infoContainer: {
    backgroundColor: "#e3f2fd",
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#2196f3",
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#1976d2",
  },
  infoText: {
    fontSize: 14,
    color: "#1565c0",
    marginBottom: 5,
  },
  errorContainer: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#f44336",
  },
  errorText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#f44336",
    marginBottom: 10,
  },
  errorInfo: {
    fontSize: 14,
    color: "#666",
  },
  buttonContainer: {
    marginTop: 20,
  },
  button: {
    backgroundColor: "#34C759",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  identitySection: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#9C27B0",
  },
});
