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
import { getDeviceId } from "./deviceUtils";

// const API_URL = "http://172.17.15.132/Eenaduapi/api/imagedetails";
const API_URL = "https://api.eenadu.net/EenaduQuizApi/api/imagedetails";
const EENADU_IMAGE_SOURCE = require("../assets/images/eenadu.png");
const QUIZ_IMAGE_SOURCE = require("../assets/images/equiz.png");

export default function MyQuizs() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isFabOpen, setIsFabOpen] = useState(false);

  const isDark = useColorScheme() === "dark";
  const navigation = useNavigation();

  // FETCH RECORDS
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
      Alert.alert("Error", "Failed to fetch quiz data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const handleImagePress = () => {
    setSelectedImage(QUIZ_IMAGE_SOURCE);
    setModalVisible(true);
  };

  const fabButtons = [
    {
      label: "Home",
      color: isDark ? "#22C55E" : "#10B981",
      icon: "home",
      onPress: () => navigation.navigate("index"),
    },
    {
      label: "My Quizs",
      color: isDark ? "#A78BFA" : "#8B5CF6",
      icon: "list",
      onPress: () => navigation.navigate("myQuizs"),
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#0B0B0B" : "#F5F7FA" }]}>

      {/* ---------- FIXED HEADER ---------- */}
     <View style={styles.headerRow}>
        <View style={styles.leftHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
           
            <Feather name="arrow-left" size={20} color={isDark ? "#60A5FA" : "#007AFF"} />
          </TouchableOpacity>

          <View style={styles.logoTextContainer}>
            <Image source={EENADU_IMAGE_SOURCE} style={styles.logo} resizeMode="contain" />
            <Text style={[styles.smartQuizText, { color: isDark ? "#E5E7EB" : "#111827" }]}>
              Smart Quiz
            </Text>
          </View>
        </View>

        <Text style={[styles.pageTitle, { color: isDark ? "#60A5FA" : "#007AFF" }]}>
          My Quizs
        </Text>
        <View style={{ width: 50 }} />
      </View>

      {/* LOADER */}
      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={isDark ? "#60A5FA" : "#00adf2"} />
          <Text style={{ color: isDark ? "#E5E7EB" : "#000", marginTop: 10 }}>Fetching...</Text>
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

          {/* DATA */}
          <ScrollView>
            {records.length > 0 ? (
              records.map((item, i) => (
                <View key={i} style={styles.dataCard}>
                  <View style={styles.dataRow}>
                    <Text style={[styles.dataCell, {fontWeight:'500'}]}>{item.unique}</Text>
                    <Text style={styles.dataCell}>{item.capturedate}</Text>
                    <Text style={[styles.dataCell, {color:'#007AFF', fontWeight:'500'}]}>{item.status}</Text>

                    <TouchableOpacity onPress={handleImagePress}>
                      <Image source={QUIZ_IMAGE_SOURCE} style={styles.dataImage} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.noDataText}>No records found.</Text>
            )}

            <View style={{ height: 80 }} />
          </ScrollView>
        </>
      )}

      {/* -------- FAB MENU -------- */}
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

      {/* IMAGE MODAL */}
      <Modal visible={modalVisible} transparent>
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalCloseArea} onPress={() => setModalVisible(false)}>
            {selectedImage && (
              <Image source={selectedImage} style={styles.fullImage} />
            )}
          </TouchableOpacity>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  /* ---------- HEADER ---------- */
  headerContainer: {
    
    height: 80,
    //backgroundColor: "pink",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  logoRow: {
    //flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
     width: 100,
    height: 50,
  },


  titleWrapper: {
    alignItems: "center",
    paddingVertical: 10,
  },

headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 5,
    marginTop:30
  },
  pageTitle: { fontSize: 20, fontWeight: "bold", textAlign: "center", flex: 1 },
  leftHeader: { flexDirection: "row", alignItems: "center" },
   backButton: { paddingLeft: 10, marginTop: 20 },
  logoTextContainer: { alignItems: "center" },
  logo: { width: 80, height: 60, borderRadius: 6 },
  smartQuizText: { marginTop: -8, fontSize: 12, fontWeight: "bold" },

  /* ---------- LOADER ---------- */
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },

  /* ---------- TABLE ---------- */
  tableHeader: { flexDirection: "row", padding: 10, borderRadius: 8, margin: 5 },
  headerText: { color: "#fff", fontWeight: "bold", textAlign: "center" },

  dataCard: { padding: 12, margin: 6, backgroundColor: "#fff", borderRadius: 10 },
  dataRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  dataCell: { width: 90, textAlign: "center" },
  dataImage: { width: 45, height: 45, borderRadius: 8 },

  noDataText: { textAlign: "center", marginTop: 40, fontSize: 16 },

  /* ---------- FAB ---------- */
  fabContainer: { position: "absolute", bottom: 20, right: 20, alignItems: "center" },
  fabButtonMain: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  fabButtonSmall: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  /* ---------- MODAL ---------- */
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.95)", justifyContent: "center" },
  modalCloseArea: { flex: 1, justifyContent: "center", alignItems: "center" },
  fullImage: { width: "100%", height: "100%", resizeMode: "contain" },
});
