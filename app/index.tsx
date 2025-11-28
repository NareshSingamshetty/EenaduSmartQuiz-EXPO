import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Application from "expo-application";
import * as Device from "expo-device";
import * as ImagePicker from "expo-image-picker";
import * as SecureStore from "expo-secure-store";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import LatestQuizCard from "./LatestQuizCard";

const API_URL = "https://api.eenadu.net/EenaduQuizApi/api/imagecrack";
const EENADU_IMAGE_SOURCE = require("../assets/images/eenadu.png");

// THEME COLORS
const lightColors = {
  background: "#ffffff",
  text: "#000000",
  card: "#ffffff",
  border: "#e0e0e0",
  modalBg: "#ffffff",
};
const darkColors = {
  background: "#000000",
  text: "#ffffff",
  card: "#1a1a1a",
  border: "#333",
  modalBg: "#222",
};

export default function LandingScreen() {
  const navigation = useNavigation();
  const scheme = useColorScheme();
  const COLORS = scheme === "dark" ? darkColors : lightColors;

  const [deviceId, setDeviceId] = useState("");
  const [uniqueId, setUniqueId] = useState("");
  const [captureDate, setCaptureDate] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [uploaderVisible, setUploaderVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // RESPONSE MODAL
  const [responseModal, setResponseModal] = useState(false);
  const [responseMsg, setResponseMsg] = useState<string | null>(null);
  const [responseErr, setResponseErr] = useState<string | null>(null);

  // GENERATE UNIQUE ID
  const generateUniqueId = async () => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const prefix =
      letters[Math.floor(Math.random() * letters.length)] +
      letters[Math.floor(Math.random() * letters.length)];
    const numbers = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}${numbers}`;
  };

  // GET DEVICE ID
  const getDeviceId = async (): Promise<string> => {
    try {
      let id: string | null = null;
      if (Platform.OS === "android") id = await Application.getAndroidId();
      else if (Platform.OS === "ios") id = await Device.getIdfvAsync();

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
      return "fallback-device-id";
    }
  };

  // FORMAT DATE
  const formatCaptureDate = () => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const hh = String(now.getHours()).padStart(2, "0");
    const MM = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const ss = String(now.getSeconds()).padStart(2, "0");
    return `${dd}-${MM}-${yyyy} ${hh}:${mm}:${ss}`;
  };

  // OPEN CAMERA
  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") return Alert.alert("Camera permission required");

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      base64: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0].base64) {
      const asset = result.assets[0];
      const prefixBase64 = `data:image/jpg;base64,${asset.base64}`;
      setImageBase64(prefixBase64);
      setImageUri(asset.uri);
      setUploaderVisible(true);
      console.log("📌 Base64 + Prefix Length:", prefixBase64.length);
    }
  };

  // UPLOAD IMAGE
const uploadImage = async () => {
  if (!imageBase64) return Alert.alert("No Image Found");

  setSubmitting(true);

  const finalDeviceId = deviceId || (await getDeviceId());
  const finalUniqueId = uniqueId || (await generateUniqueId());
  const finalCaptureDate = captureDate || formatCaptureDate();

  // Make sure prefix is exactly as backend expects
  const prefixBase64 = imageBase64.startsWith("data:image/jpg;base64,")
    ? imageBase64
    : `data:image/jpg;base64,${imageBase64.replace(/^data:image\/.*;base64,/, "")}`;

  const payload = {
    params: {
      device_id: finalDeviceId,
      unique_id: finalUniqueId,
      capturedate: finalCaptureDate,
      image: prefixBase64,
    },
  };

  console.log("===== PAYLOAD TO BACKEND =====");
  console.log(JSON.stringify(payload, null, 2));
  console.log("Image length:", prefixBase64.length);

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });

    const raw = await res.text();
    console.log("===== RAW RESPONSE =====");
    console.log(raw);

    const parsed = JSON.parse(raw);
    console.log("===== PARSED RESPONSE =====");
    console.log(parsed);

    if (parsed.status === "1" || parsed.status === 1 || parsed.status === "success") {
      setResponseMsg(parsed.message || "Submitted successfully!");
      setResponseErr(null);
    } else {
      setResponseErr(parsed.message || "Submission failed");
    }
  } catch (err: any) {
    console.log("===== ERROR =====");
    console.log(err);
    setResponseErr(err.message || "Network error");
  } finally {
    setSubmitting(false);
    setResponseModal(true);
    setUploaderVisible(false);
  }
};



  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      <View style={styles.header}>
        <Image source={EENADU_IMAGE_SOURCE} style={styles.headerImage} />
        <Text style={[styles.headerTitle, { color: COLORS.text }]}>Smart Quiz</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <FlatList
          data={[{ id: 1 }]}
          horizontal
          pagingEnabled
          renderItem={() => (
            <View style={styles.card}>
              <LatestQuizCard deviceId={deviceId} />
            </View>
          )}
        />

        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: COLORS.card, borderColor: COLORS.border }]}
            onPress={openCamera}
          >
            <Feather name="camera" size={52} color="#007AFF" />
            <Text style={[styles.btnText, { color: COLORS.text }]}>Participate</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: COLORS.card, borderColor: COLORS.border }]}
            onPress={() => navigation.navigate("myQuizs")}
          >
            <Feather name="file-text" size={52} color="#10B981" />
            <Text style={[styles.btnText, { color: COLORS.text }]}>My Quizs</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* UPLOAD MODAL */}
      <Modal visible={uploaderVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: COLORS.modalBg }]}>
            {imageUri && <Image source={{ uri: imageUri }} style={styles.croppedImage} />}
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setUploaderVisible(false)}>
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitBtn} onPress={uploadImage}>
                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalBtnText}>Upload</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* RESPONSE MODAL */}
      <Modal visible={responseModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.responseModal, { backgroundColor: COLORS.modalBg }]}>
            <Text style={[styles.responseTitle, responseErr ? styles.errTitle : styles.okTitle]}>
              {responseErr ? "Error" : "Success"}
            </Text>
            <Text style={[styles.responseText, { color: COLORS.text }]}>{responseErr || responseMsg}</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setResponseModal(false)}>
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { top: 50, left: 20, paddingBottom: 10, width: "25%" },
  headerImage: { width: 110, height: 64, borderRadius: 14 },
  headerTitle: { fontSize: 15, fontWeight: "800", textAlign: "center" },
  scrollContent: { paddingTop: 70, paddingBottom: 80, alignItems: "center" },
  card: { borderRadius: 16, justifyContent: "center", alignItems: "center" },
  buttonsRow: { flexDirection: "row", gap: 40, marginTop: 40 },
  actionBtn: {
    width: 150,
    height: 150,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 15,
    borderWidth: 1,
  },
  btnText: { marginTop: 12, fontSize: 18, fontWeight: "700" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", alignItems: "center" },
  modalContent: { padding: 20, borderRadius: 16, width: "90%", alignItems: "center" },
  croppedImage: { width: 250, height: 250, borderRadius: 12, marginBottom: 20 },
  modalButtons: { flexDirection: "row", width: "100%", justifyContent: "space-between" },
  cancelBtn: { backgroundColor: "#777", padding: 14, borderRadius: 10, flex: 1, marginRight: 10 },
  submitBtn: { backgroundColor: "#28a745", padding: 14, borderRadius: 10, flex: 1, marginLeft: 10 },
  modalBtnText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
  responseModal: { padding: 20, borderRadius: 16, width: "90%" },
  responseTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  okTitle: { color: "#28a745" },
  errTitle: { color: "#d00" },
  responseText: { fontSize: 16, textAlign: "center", marginBottom: 20 },
  closeBtn: { backgroundColor: "#007AFF", paddingVertical: 14, borderRadius: 10 },
  closeBtnText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
});
