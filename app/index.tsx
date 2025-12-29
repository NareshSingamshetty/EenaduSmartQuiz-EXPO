import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Application from "expo-application";
import * as Device from "expo-device";
import * as ImagePicker from "expo-image-picker";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import { apiFiles } from "./apiList/apiFiles";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import LatestQuizCard from "./LatestQuizCard";

//const API_URL = "https://api.eenadu.net/EenaduQuizApi/api/imagecrack";

const API_URL = apiFiles.UPLOAD_IMAGE_CRACK;


const EENADU_IMAGE_SOURCE = require("../assets/images/eenadu.png");

const lightColors = {
  background: "#ffffff",
  text: "#000000",
  card: "#ffffff",
  border: "#e0e0e0",
  modalBg: "#ffffff",
  inputBg: "#ffffff",
  inputText: "#000000",
  placeholder: "#777777",
};
const darkColors = {
  background: "#000000",
  text: "#ffffff",
  card: "#1a1a1a",
  border: "#333",
  modalBg: "#222",
  inputBg: "#1f1f1f",
  inputText: "#ffffff",
  placeholder: "#aaaaaa",
};

export default function LandingScreen() {
  const navigation = useNavigation();
  const scheme = useColorScheme();
  const COLORS = scheme === "dark" ? darkColors : lightColors;

  const [deviceId, setDeviceId] = useState("");
  const [uniqueId, setUniqueId] = useState("");
  const [captureDate, setCaptureDate] = useState("");
  const [imageUri, setImageUri] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [uploaderVisible, setUploaderVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // USER DETAILS
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");

  // FORM ERRORS
  const [formErrors, setFormErrors] = useState({});

  // NEW STATES FOR CONTINUE → CONFIRMATION FLOW
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const [responseModal, setResponseModal] = useState(false);
  const [responseMsg, setResponseMsg] = useState(null);
  const [responseErr, setResponseErr] = useState(null);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const generateUniqueId = async () => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    return (
      letters[Math.floor(Math.random() * letters.length)] +
      letters[Math.floor(Math.random() * letters.length)] +
      Math.floor(1000 + Math.random() * 9000)
    );
  };

  const getDeviceId = async () => {
    try {
      let id = null;
      if (Platform.OS === "android") id = await Application.getAndroidId();
      else if (Platform.OS === "ios") id = await Device.getIdfvAsync();

      if (!id) {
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

  const formatCaptureDate = () => {
    const now = new Date();
    return `${String(now.getDate()).padStart(2, "0")}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}-${now.getFullYear()} ${String(
      now.getHours()
    ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(
      now.getSeconds()
    ).padStart(2, "0")}`;
  };

  /* ================= VALIDATION ================= */
  const validateForm = () => {
    const errors = {};

    if (!name.trim()) errors.name = "Name is required";
    else if (name.trim().length < 3) errors.name = "Name must be at least 3 letters";

    if (!mobile.trim()) errors.mobile = "Mobile number is required";
    else if (mobile.length !== 10) errors.mobile = "Enter 10-digit number";

    if (!email.trim()) errors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = "Invalid email";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  /* ============================================= */

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") return Alert.alert("Camera permission required");

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      base64: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]?.base64) {
      setImageUri(result.assets[0].uri);
      setImageBase64(`data:image/jpg;base64,${result.assets[0].base64}`);
      setUploaderVisible(true);
      // Reset confirmation flow when opening new image
      setShowConfirmation(false);
      setAccepted(false);
    }
  };

  const uploadImage = async () => {
    if (!imageBase64) return;

    setSubmitting(true);

    const payload = {
      params: {
        device_id: deviceId || (await getDeviceId()),
        unique_id: uniqueId || (await generateUniqueId()),
        capturedate: captureDate || formatCaptureDate(),
        image: imageBase64,
        name: name.trim(),
        mobile: mobile,
        Email: email.trim(),
      },
    };

    console.log("📤 Sending payload to backend:");
    console.log(JSON.stringify(payload, null, 2));

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const rawResponse = await res.text();
      console.log("📥 Raw API response:", rawResponse);

      const parsed = JSON.parse(rawResponse);

      if (parsed.status == 1 || parsed.status === "success") {
        setResponseMsg(parsed.message || "Submitted successfully");
        setResponseErr(null);
        setRefreshTrigger((p) => p + 1);
      } else {
        setResponseErr(parsed.message || "Submission failed");
      }
    } catch (e) {
      console.log("❌ Upload error:", e);
      setResponseErr("Network error");
    } finally {
      setSubmitting(false);
      setUploaderVisible(false);
      setResponseModal(true);
      setImageUri(null);
      setImageBase64(null);
      setName("");
      setMobile("");
      setEmail("");
      setFormErrors({});
      setShowConfirmation(false);
      setAccepted(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      <View style={styles.header}>
        <Image source={EENADU_IMAGE_SOURCE} style={styles.headerImage} />
        <Text style={[styles.headerTitle, { color: COLORS.text }]}>
          Smart Quiz
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <FlatList
          data={[{ id: 1 }]}
          horizontal
          renderItem={() => (
            <View style={styles.card}>
              <LatestQuizCard key={refreshTrigger} deviceId={deviceId} />
            </View>
          )}
        />

        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: COLORS.card, borderColor: COLORS.border },
            ]}
            onPress={openCamera}
          >
            <Feather name="camera" size={52} color="#007AFF" />
            <Text style={[styles.btnText, { color: COLORS.text }]}>
              Participate
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: COLORS.card, borderColor: COLORS.border },
            ]}
            onPress={() => navigation.navigate("myQuizs")}
          >
            <Feather name="file-text" size={52} color="#10B981" />
            <Text style={[styles.btnText, { color: COLORS.text }]}>
              My Quizzes
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* UPLOAD MODAL */}
      <Modal visible={uploaderVisible} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.modalOverlay}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.modalContent, { backgroundColor: COLORS.modalBg }]}>
              {imageUri && (
                <Image source={{ uri: imageUri }} style={styles.croppedImage} />
              )}

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: COLORS.inputBg,
                    color: COLORS.inputText,
                  },
                ]}
                placeholder="Name"
                placeholderTextColor={COLORS.placeholder}
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  setFormErrors({ ...formErrors, name: null });
                }}
              />
              {formErrors.name && (
                <Text style={styles.errorText}>{formErrors.name}</Text>
              )}

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: COLORS.inputBg,
                    color: COLORS.inputText,
                  },
                ]}
                placeholder="Mobile"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="number-pad"
                maxLength={10}
                value={mobile}
                onChangeText={(t) => {
                  setMobile(t.replace(/[^0-9]/g, ""));
                  setFormErrors({ ...formErrors, mobile: null });
                }}
              />
              {formErrors.mobile && (
                <Text style={styles.errorText}>{formErrors.mobile}</Text>
              )}

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: COLORS.inputBg,
                    color: COLORS.inputText,
                  },
                ]}
                placeholder="Email"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  setFormErrors({ ...formErrors, email: null });
                }}
              />
              {formErrors.email && (
                <Text style={styles.errorText}>{formErrors.email}</Text>
              )}

              {/* Confirmation Section (shown after Continue) */}
              {showConfirmation && (
                <View style={styles.confirmationSection}>
                  <Text style={[styles.confirmationText, { color: COLORS.text }]}>
                    By uploading this image, you confirm that:
                    {"\n"}• The photo is taken by you today
                    {"\n"}• You agree to the quiz rules and terms
                    {"\n"}• Your details are correct
                  </Text>

                  <TouchableOpacity
                    style={styles.checkboxRow}
                    onPress={() => setAccepted(!accepted)}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        accepted && styles.checkboxChecked,
                      ]}
                    >
                      {accepted && <Feather name="check" size={16} color="#fff" />}
                    </View>
                    <Text style={[styles.checkboxLabel, { color: COLORS.text }]}>
                      I accept the terms and conditions
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Buttons Row */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => {
                    setUploaderVisible(false);
                    setShowConfirmation(false);
                    setAccepted(false);
                  }}
                >
                  <Text style={styles.modalBtnText}>Cancel</Text>
                </TouchableOpacity>

                {!showConfirmation ? (
                  <TouchableOpacity
                    style={styles.submitBtn}
                    onPress={() => {
                      if (validateForm()) {
                        setShowConfirmation(true);
                      }
                    }}
                    disabled={submitting}
                  >
                    <Text style={styles.modalBtnText}>Continue</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.submitBtn,
                      { backgroundColor: accepted ? "#28a745" : "#666" },
                    ]}
                    onPress={uploadImage}
                    disabled={!accepted || submitting}
                  >
                    {submitting ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.modalBtnText}>Upload</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* RESPONSE MODAL */}
      <Modal visible={responseModal} transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.responseModal, { backgroundColor: COLORS.modalBg }]}>
            <Text style={styles.responseTitle}>
              {responseErr ? "Error" : "Success"}
            </Text>
            <Text style={styles.responseText}>
              {responseErr || responseMsg}
            </Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setResponseModal(false)}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { top: 50, left: 20, paddingBottom: 10, width: "25%" },
  headerImage: { width: 110, height: 64, borderRadius: 14 },
  headerTitle: { fontSize: 15, fontWeight: "800", textAlign: "center" },
  scrollContent: { paddingTop: 70, paddingBottom: 80, alignItems: "center" },
  card: { borderRadius: 16 },
  buttonsRow: { flexDirection: "row", marginTop: 40, gap: 40 },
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

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    padding: 20,
    borderRadius: 16,
    width: "90%",
    alignItems: "center",
  },
  croppedImage: {
    width: 250,
    height: 250,
    borderRadius: 12,
    marginBottom: 10,
  },
  input: {
    width: "100%",
    borderWidth: 0.1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 5,
    elevation: 1,
    marginTop: 3,
  },
  errorText: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  confirmationSection: {
    width: "100%",
    marginTop: 20,
    paddingHorizontal: 10,
  },
  confirmationText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "left",
    marginBottom: 15,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#007AFF",
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  checkboxChecked: {
    backgroundColor: "#007AFF",
  },
  checkboxLabel: {
    fontSize: 15,
    flex: 1,
  },
  modalButtons: {
    flexDirection: "row",
    width: "100%",
    marginTop: 15,
  },
  cancelBtn: {
    backgroundColor: "#777",
    padding: 14,
    borderRadius: 10,
    flex: 1,
    marginRight: 10,
  },
  submitBtn: {
    backgroundColor: "#28a745",
    padding: 14,
    borderRadius: 10,
    flex: 1,
    marginLeft: 10,
  },
  modalBtnText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },
  responseModal: {
    padding: 20,
    borderRadius: 16,
    width: "90%",
  },
  responseTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  responseText: {
    fontSize: 16,
    textAlign: "center",
    marginVertical: 10,
  },
  closeBtn: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 10,
  },
  closeBtnText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },
});