# Xion Image Validator

A React Native app that allows users to upload or take pictures and validate them using the Xion blockchain API signature service.

## Features

- 📸 Take photos using the device camera
- 📁 Upload images from the device gallery
- 🔐 Validate images with Xion blockchain cryptographic signatures
- 📋 View transaction hashes and signatures
- 🔍 Link to Xion blockchain explorer for verification

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   npm run setup
   ```
   This will create a `.env` file with template values. Edit the file and add your actual Xion blockchain API credentials.

   **Required environment variables:**
   ```
   EXPO_PUBLIC_XION_API_KEY=your_actual_api_key_here
   EXPO_PUBLIC_XION_API_ENDPOINT=https://api.xion.network
   EXPO_PUBLIC_XION_RPC_ENDPOINT=https://rpc.xion.network
   EXPO_PUBLIC_XION_REST_ENDPOINT=https://rest.xion.network
   EXPO_PUBLIC_XION_EXPLORER_URL=https://explorer.xion.network
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Run on device/simulator:**
   - Press `a` for Android
   - Press `i` for iOS
   - Press `w` for web

## Project Structure

```
test 2/
├── app/
│   ├── _layout.tsx          # Root layout with navigation
│   ├── index.tsx            # Main screen with image selection
│   ├── camera.tsx           # Camera screen for taking photos
│   └── result.tsx           # Results screen showing validation
├── package.json             # Dependencies and scripts
├── app.json                 # Expo configuration
├── tsconfig.json            # TypeScript configuration
└── README.md               # This file
```

## Dependencies

- **expo**: React Native development platform
- **expo-router**: File-based routing for Expo
- **expo-image-picker**: Image selection from gallery
- **expo-camera**: Camera functionality
- **expo-file-system**: File system operations
- **expo-crypto**: Cryptographic functions for hashing
- **axios**: HTTP client for API calls

## Usage

1. **Select Image:**
   - Tap "Upload from Gallery" to choose an existing image
   - Tap "Take Photo" to capture a new image with the camera

2. **Validate:**
   - Once an image is selected, tap "Validate with Xion"
   - The app will generate a SHA-256 hash of the image
   - Send the hash to Xion blockchain API for signature

3. **View Results:**
   - See the blockchain signature and transaction hash
   - Copy signature/hash to clipboard
   - View transaction on Xion blockchain explorer

## API Integration

The app integrates with Xion blockchain API for:
- Cryptographic signature generation
- Transaction recording
- Blockchain verification


## Permissions

The app requires:
- Camera permission for taking photos
- Media library permission for accessing gallery
- File system access for reading images

## Development

- Built with Expo SDK 53
- TypeScript for type safety
- Modern React Native patterns
- Responsive design for various screen sizes

## License

This project is for demonstration purposes. Please ensure compliance with Xion blockchain API terms of service when using in production. 