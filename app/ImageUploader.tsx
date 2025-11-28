// src/components/ImageUploader.tsx
import * as Application from "expo-application";
import * as Device from "expo-device";
import * as SecureStore from "expo-secure-store";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const API_URL = "https://api.eenadu.net/EenaduQuizApi/api/imagecrack";

interface ImageUploaderProps {
  visible: boolean;
  imageUri: string | null;
  imageBase64: string | null;
  deviceId: string;
  uniqueId: string;
  captureDate: string;
  onClose: () => void;
  onSuccess: (msg: any) => void;
  onError: (err: string) => void;
}

export default function ImageUploader({
  visible,
  imageUri,
  imageBase64,
  deviceId,
  uniqueId,
  captureDate,
  onClose,
  onSuccess,
  onError,
}: ImageUploaderProps) {
  const [submitting, setSubmitting] = useState(false);
  const [responseModal, setResponseModal] = useState(false);
  const [responseMsg, setResponseMsg] = useState<any>(null);
  const [responseErr, setResponseErr] = useState<string | null>(null);

  // -------------------------
  // Device utils included here
  // -------------------------
  const generateUniqueId = async (): Promise<string> => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const prefix =
      letters[Math.floor(Math.random() * letters.length)] +
      letters[Math.floor(Math.random() * letters.length)];
    const numbers = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}${numbers}`;
  };

  const getDeviceId = async (): Promise<string> => {
    try {
      let id: string | null = null;
      if (Platform.OS === "android") {
        // expo-application provides getAndroidId
        id = (Application as any).getAndroidId ? await (Application as any).getAndroidId() : null;
      } else if (Platform.OS === "ios") {
        // expo-device provides getIdfvAsync
        id = (Device as any).getIdfvAsync ? await (Device as any).getIdfvAsync() : null;
      }

      if (!id || id === "unknown" || id === "") {
        let stored = await SecureStore.getItemAsync("deviceId");
        if (!stored) {
          stored = `id-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          await SecureStore.setItemAsync("deviceId", stored);
        }
        id = stored;
      }

      return id;
    } catch {
      return "Error";
    }
  };

  const formatCaptureDate = (): string => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const MM = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    return `${dd}-${MM}-${yyyy} ${hh}:${mm}:${ss}`;
  };

  // -------------------------
  // Upload logic
  // -------------------------
  const uploadImage = async () => {
    if (!imageBase64) {
      Alert.alert("Validation", "No image to upload.");
      return;
    }

    setSubmitting(true);
    setResponseMsg(null);
    setResponseErr(null);

    // If the parent did not provide deviceId/uniqueId/captureDate, generate them here
    let finalDeviceId = deviceId && deviceId !== "Loading..." ? deviceId : "";
    let finalUniqueId = uniqueId || "";
    let finalCaptureDate = captureDate || "";

    try {
      if (!finalDeviceId) finalDeviceId = await getDeviceId();
      if (!finalUniqueId) finalUniqueId = await generateUniqueId();
      if (!finalCaptureDate) finalCaptureDate = formatCaptureDate();
    } catch (err) {
      console.log("Device utils error:", err);
    }

    // Trim to be safe
    finalDeviceId = (finalDeviceId || "").trim();
    finalUniqueId = (finalUniqueId || "").trim();

    const payload = {
      device_id: finalDeviceId,
      unique_id: finalUniqueId,
      capturedate: finalCaptureDate,
      image: imageBase64,
    };

    // Debug log (remove in production)
    console.log("📤 FINAL PAYLOAD:", JSON.stringify(payload, null, 2));

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload), // RAW JSON body — NO `params` wrapper
      });

      const raw = await res.text();
      console.log("📥 Raw API Response:", raw);

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new Error("Invalid JSON response");
      }

      if (parsed.status === "1" || parsed.status === 1) {
        setResponseMsg(parsed.message || "Success");
        onSuccess(parsed.message);
      } else {
        setResponseErr(parsed.message || "Failed");
        onError(parsed.message);
      }
    } catch (err: any) {
      const msg = err.message || "Network Error";
      setResponseErr(msg);
      onError(msg);
    } finally {
      setSubmitting(false);
      setResponseModal(true);
    }
  };

  const handleClose = () => {
    setResponseModal(false);
    onClose();
  };

  return (
    <>
      {/* Main Submit Modal */}
      <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Submit Image</Text>

            {imageUri && <Image source={{ uri: imageUri }} style={styles.croppedImage} />}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelBtn]}
                onPress={onClose}
                disabled={submitting}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.submitBtn]}
                onPress={uploadImage}
                disabled={submitting}
              >
                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalBtnText}>Submit</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Response Modal */}
      <Modal animationType="fade" transparent visible={responseModal} onRequestClose={handleClose}>
        <View style={styles.modalOverlay}>
          <View style={styles.responseModal}>
            <Text style={[styles.responseTitle, responseErr ? styles.errTitle : styles.okTitle]}>
              {responseErr ? "Error" : "Success"}
            </Text>

            <ScrollView style={styles.responseScroll}>
              <Text selectable style={styles.responseText}>
                {responseErr ? responseErr : responseMsg}
              </Text>
            </ScrollView>

            <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

// Styles (UNCHANGED from your provided file)
const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    width: "90%",
    maxWidth: 400,
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  croppedImage: {
    width: 250,
    height: 250,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  modalButtons: { flexDirection: "row", width: "100%" },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 6,
    alignItems: "center",
  },
  cancelBtn: { backgroundColor: "#aaa" },
  submitBtn: { backgroundColor: "#28a745" },
  modalBtnText: { color: "#fff", fontWeight: "600" },
  responseModal: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    width: "90%",
    maxWidth: 400,
    maxHeight: "80%",
    alignItems: "center",
  },
  responseTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  errTitle: { color: "#d00" },
  okTitle: { color: "#28a745" },
  responseScroll: { width: "100%", maxHeight: 400, marginBottom: 16 },
  responseText: { fontFamily: "monospace", fontSize: 13, lineHeight: 18 },
  closeBtn: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  closeBtnText: { color: "#fff", fontWeight: "600" },
});
