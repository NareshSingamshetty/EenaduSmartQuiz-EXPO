// src/components/CameraCropper.tsx
import * as ImagePicker from "expo-image-picker";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity } from "react-native";

interface CameraCropperProps {
  onImageCaptured: (uri: string, base64: string) => void;
}

export default function CameraCropper({ onImageCaptured }: CameraCropperProps) {
  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Camera access is required.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      const uri = asset.uri;
      const base64 = asset.base64 ? `data:image/jpg;base64,${asset.base64}` : null;

      if (base64) {
        onImageCaptured(uri, base64);
      } else {
        Alert.alert("Error", "Failed to process image.");
      }
    }
  };

  return (
    <TouchableOpacity style={styles.button} onPress={openCamera}>
      <Text style={styles.buttonText}>Take & Crop Photo</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 260,
    marginTop: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
    textAlign: "center",
  },
});