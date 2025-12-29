import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { apiFiles } from "./apiList/apiFiles";
import { getDeviceId } from "./deviceUtils";

// ===================== API CONSTANTS =====================
//const API_URL = "https://api.eenadu.net/EenaduQuizApi/api/imagedetails";

const API_URL = apiFiles.GET_IMAGE_DETAILS;


const EENADU_IMAGE_SOURCE = require("../assets/images/eenadu.png");
const QUIZ_IMAGE_SOURCE = require("../assets/images/equiz.png");

// ========================================================

export default function MyQuizs() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isFabOpen, setIsFabOpen] = useState(false);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const navigation = useNavigation();

  // ===================== FETCH DATA =====================
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const deviceId = await getDeviceId();

      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ params: { device_id: deviceId } }),
      });

      const json = await response.json();

      if (json.status === "1" && Array.isArray(json.message)) {
        setRecords(json.message);
      } else {
        setRecords([]);
        Alert.alert("No Records", "No quiz records found.");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      Alert.alert("Error", "Failed to fetch quiz data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ===================== IMAGE URL =====================
  const getImageUrl = useCallback((record: any) => {
    return record?.image?.trim() || null;
  }, []);

  // ===================== HANDLE RECORD PRESS =====================
  const handleRecordPress = (record: any) => {
    const imageUrl = getImageUrl(record);
    setSelectedRecord({
      ...record,
      imageUri: imageUrl,
    });
    setModalVisible(true);
  };

  // ===================== FAB BUTTONS =====================
  const fabButtons = [
    {
      label: "Home",
      color: isDark ? "#22C55E" : "#10B981",
      icon: "home",
      onPress: () => navigation.navigate("index" as never),
    },
    {
      label: "My Quizs",
      color: isDark ? "#A78BFA" : "#8B5CF6",
      icon: "list",
      onPress: () => navigation.navigate("myQuizs" as never),
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#0B0B0B" : "#F5F7FA" }]}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <View style={styles.leftHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={20} color={isDark ? "#60A5FA" : "#007AFF"} />
          </TouchableOpacity>
          <View style={styles.logoTextContainer}>
            <Image source={EENADU_IMAGE_SOURCE} style={styles.logo} resizeMode="contain" />
            <Text style={[styles.smartQuizText, { color: isDark ? "#E5E7EB" : "#111827" }]}>Smart Quiz</Text>
          </View>
        </View>
        <Text style={[styles.pageTitle, { color: isDark ? "#60A5FA" : "#007AFF" }]}>My Quizzes</Text>
        <View style={{ width: 50 }} />
      </View>

      {/* LOADER */}
      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={isDark ? "#60A5FA" : "#00adf2"} />
          <Text style={{ marginTop: 10, color: isDark ? "#E5E7EB" : "#000" }}>Fetching...</Text>
        </View>
      ) : (
        <>
          {/* TABLE HEADER */}
          <View style={[styles.tableHeader, { backgroundColor: isDark ? "#1F2937" : "#00adf2" }]}>
            <Text style={[styles.headerText, { flex: 1 }]}>ID</Text>
            <Text style={[styles.headerText, { flex: 1.2 }]}>DATE</Text>
            <Text style={[styles.headerText, { flex: 1 }]}>STATUS</Text>
            <Text style={[styles.headerText, { flex: 0.8 }]}>IMG</Text>
          </View>

          {/* RECORDS LIST */}
          <ScrollView>
            {records.length > 0 ? (
              records.map((item, index) => {
                const thumbUrl = getImageUrl(item);
                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.dataCard, isDark && { backgroundColor: "#1F2937" }]}
                    onPress={() => handleRecordPress(item)}
                  >
                    <View style={styles.dataRow}>
                      <Text style={[styles.dataCell, { fontWeight: "500", color: isDark ? "#E5E7EB" : "#000" }]}>
                        {item.unique}
                      </Text>
                      <Text style={[styles.dataCell, { color: isDark ? "#D1D5DB" : "#333" }]}>
                        {item.capturedate}
                      </Text>
                      <Text style={[styles.dataCell, { color: "#007AFF", fontWeight: "500", textTransform:"uppercase" }]}>
                        {item.status}
                      </Text>
                      <Image
                        source={thumbUrl ? { uri: thumbUrl } : QUIZ_IMAGE_SOURCE}
                        style={styles.dataImage}
                        resizeMode="cover"
                      />
                    </View>
                  </TouchableOpacity>
                );
              })
            ) : (
              <Text style={[styles.noDataText, { color: isDark ? "#9CA3AF" : "#666" }]}>
                No records found.
              </Text>
            )}
            <View style={{ height: 80 }} />
          </ScrollView>
        </>
      )}

      {/* FAB */}
      <View style={styles.fabContainer}>
        {isFabOpen &&
          fabButtons.map((btn, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.fabButtonSmall, { backgroundColor: btn.color }]}
              onPress={btn.onPress}
            >
              <Feather name={btn.icon} size={20} color="#fff" />
            </TouchableOpacity>
          ))}

        <TouchableOpacity
          style={[styles.fabButtonMain, { backgroundColor: isDark ? "#2563EB" : "#3B82F6" }]}
          onPress={() => setIsFabOpen(!isFabOpen)}
        >
          <Feather name={isFabOpen ? "x" : "plus"} size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* MODAL - Styled like your example */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBg}>
          <View style={[styles.modalBox, { backgroundColor: isDark ? "#111" : "#fff" }]}>
            {/* Header with Title and Close Icon */}
            <View style={[styles.modalHeader, { borderBottomColor: isDark ? "#444" : "#ddd" }]}>
              <Text style={[styles.modalTitle, { color: isDark ? "#fff" : "#000" }]}>
                Quiz Details
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={28} color={isDark ? "#ccc" : "#666"} />
              </TouchableOpacity>
            </View>

            {/* Scrollable Content */}
            <ScrollView showsVerticalScrollIndicator={true} contentContainerStyle={{ paddingBottom: 30 }}>
              {selectedRecord && (
                <>
                  {selectedRecord.imageUri ? (
                    <View style={styles.fullImageContainer}>
                      <Image
                        source={{ uri: selectedRecord.imageUri }}
                        style={[styles.fullImage, { backgroundColor: isDark ? "#000" : "#fff" }]}
                        resizeMode="contain"
                      />
                    </View>
                  ) : (
                    <View style={[styles.noImageFull, { backgroundColor: isDark ? "#111" : "#f0f0f0" }]}>
                      <Feather name="image" size={60} color="#888" />
                      <Text style={{ color: "#888", marginTop: 16, fontSize: 18 }}>No Image Available</Text>
                    </View>
                  )}

                  <View style={styles.infoSection}>
                    <View style={styles.info}>
                      <Text style={[styles.label, { color: isDark ? "#ccc" : "#444" }]}>Quiz UID:</Text>
                      <Text style={[styles.value, { color: isDark ? "#93c5fd" : "#007AFF" }]}>
                        {selectedRecord.unique}
                      </Text>
                    </View>
                    <View style={styles.info}>
                      <Text style={[styles.label, { color: isDark ? "#ccc" : "#444" }]}>Date:</Text>
                      <Text style={[styles.value, { color: isDark ? "#fff" : "#000" }]}>
                        {selectedRecord.capturedate}
                      </Text>
                    </View>
                    <View style={styles.info}>
                      <Text style={[styles.label, { color: isDark ? "#ccc" : "#444" }]}>Status:</Text>
                      <Text style={[styles.value, { color: "#10b981", textTransform: "uppercase" }]}>
                        {selectedRecord.status || "Pending"}
                      </Text>
                    </View>
                  </View>

                  {/* Result shown only when COMPLETED */}
                  {selectedRecord.status === "COMPLETED" && selectedRecord.result !== undefined && (
                    <View style={styles.responseBox}>
                      <Text style={{ color: isDark ? "#9ca3af" : "#444", fontWeight: "bold", marginBottom: 10 }}>
                        Result:
                      </Text>
                      <View style={[
                        styles.responseTextBox,
                        { backgroundColor: isDark ? "#1f2937" : "#f8fafc", borderColor: isDark ? "#374151" : "#ddd" }
                      ]}>
                        <Text style={{
                          color: isDark ? "#e5e7eb" : "#1f2937",
                          fontSize: 20,
                          fontWeight: "bold",
                          textAlign: "center",
                          padding: 20,
                        }}>
                          {selectedRecord.result}
                        </Text>
                      </View>
                    </View>
                  )}

                  <View style={{ height: 20 }} />
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ===================== STYLES =====================
const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 5,
    marginTop: 30,
  },
  pageTitle: { fontSize: 20, fontWeight: "bold", textAlign: "center", flex: 1 },
  leftHeader: { flexDirection: "row", alignItems: "center" },
  backButton: { paddingLeft: 10, marginTop: 20 },
  logoTextContainer: { alignItems: "center" },
  logo: { width: 80, height: 60, borderRadius: 6 },
  smartQuizText: { marginTop: -8, fontSize: 12, fontWeight: "bold" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  tableHeader: { flexDirection: "row", padding: 10, borderRadius: 8, margin: 5 },
  headerText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
  dataCard: { padding: 12, margin: 6, backgroundColor: "#fff", borderRadius: 10, elevation: 2 },
  dataRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  dataCell: { width: 90, textAlign: "center" },
  dataImage: { width: 45, height: 45, borderRadius: 8, backgroundColor: "#eee" },
  noDataText: { textAlign: "center", marginTop: 40, fontSize: 16 },
  fabContainer: { position: "absolute", bottom: 20, right: 20, alignItems: "center" },
  fabButtonMain: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center", elevation: 6 },
  fabButtonSmall: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", marginBottom: 10, elevation: 4 },

  // Modal Styles
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "92%",
    maxHeight: "90%",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  fullImageContainer: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  fullImage: {
    width: "100%",
    height: 380,
    borderRadius: 12,
  },
  noImageFull: {
    width: "100%",
    height: 300,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    marginVertical: 20,
  },
  infoSection: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  info: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
  },
  value: {
    fontSize: 16,
    fontWeight: "500",
  },
  responseBox: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  responseTextBox: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
});