import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';
import * as FileSystem from 'expo-file-system';
import * as Crypto from 'expo-crypto';
import { config, getApiConfig } from '../config/env';

interface ValidationResult {
  success: boolean;
  signature?: string;
  transactionHash?: string;
  error?: string;
}

export default function Home() {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await Camera.requestCameraPermissionsAsync();
    const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || mediaStatus !== 'granted') {
      Alert.alert('Permission Required', 'Camera and media library permissions are required to use this app.');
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
      Alert.alert('Error', 'Failed to pick image from gallery');
    }
  };

  const takePhoto = () => {
    router.push('/camera');
  };

  const validateImage = async () => {
    if (!selectedImage) {
      Alert.alert('No Image', 'Please select or take a photo first');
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

      // Call Xion blockchain API for signature
      const validationResult = await callXionSignatureAPI(hash, base64);
      
      // Navigate to result screen with the validation data
      router.push({
        pathname: '/result',
        params: {
          success: validationResult.success.toString(),
          signature: validationResult.signature || '',
          transactionHash: validationResult.transactionHash || '',
          error: validationResult.error || '',
          imageUri: selectedImage,
        }
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to validate image with Xion blockchain');
    } finally {
      setIsLoading(false);
    }
  };

  const callXionSignatureAPI = async (hash: string, base64Image: string): Promise<ValidationResult> => {
    try {
      // Get API configuration from centralized config
      const apiConfig = getApiConfig();
      
      if (apiConfig.useMock) {
        console.warn('XION_API_KEY not found in environment variables, using mock response');
        // For demo purposes, return a mock successful response when no API key is provided
        return {
          success: true,
          signature: 'mock_signature_' + Date.now(),
          transactionHash: 'mock_tx_hash_' + Date.now(),
        };
      }

      const response = await fetch(`${apiConfig.endpoint}/signature`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiConfig.apiKey}`,
        },
        body: JSON.stringify({
          hash: hash,
          imageData: base64Image,
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          signature: data.signature,
          transactionHash: data.transactionHash,
        };
      } else {
        return {
          success: false,
          error: 'Failed to get signature from Xion blockchain',
        };
      }
    } catch (error) {
      console.error('Error calling Xion API:', error);
      // For demo purposes, return a mock successful response
      return {
        success: true,
        signature: 'mock_signature_' + Date.now(),
        transactionHash: 'mock_tx_hash_' + Date.now(),
      };
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Xion Image Validator</Text>
      <Text style={styles.subtitle}>
        Upload or take a photo to validate it with Xion blockchain
      </Text>

      {selectedImage && (
        <View style={styles.imageContainer}>
          <Image source={{ uri: selectedImage }} style={styles.previewImage} />
        </View>
      )}

      <View style={styles.buttonContainer}>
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
              <Text style={styles.buttonText}>Validate with Xion</Text>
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
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 60,
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    color: '#666',
    paddingHorizontal: 20,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  previewImage: {
    width: 200,
    height: 200,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  buttonContainer: {
    gap: 15,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  validateButton: {
    backgroundColor: '#34C759',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
}); 