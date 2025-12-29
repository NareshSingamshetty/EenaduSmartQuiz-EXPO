// LatestQuizRecords.tsx
import { useNavigation } from "@react-navigation/native";
import * as Application from "expo-application";
import * as Device from "expo-device";
import * as SecureStore from "expo-secure-store";
import { apiFiles } from "./apiList/apiFiles";

import React, { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";

const API_URL = apiFiles.GET_LATEST_QUIZ;


export default function LatestQuizRecords() {
  const [records, setRecords] = useState([]);
  const [deviceId, setDeviceId] = useState("");

  const navigation: any = useNavigation();

  // 🌗 THEME
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const theme = {
    bg: isDark ? "#000" : "#fff",
    text: isDark ? "#fff" : "#000",
    card: isDark ? "#1A1A1A" : "#fff",
    border: isDark ? "#444" : "gray",
  };

  // 📱 GET DEVICE ID
  const getDeviceId = async () => {
    try {
      let id: string | null = null;

      if (Platform.OS === "android") id = await Application.getAndroidId();
      else if (Platform.OS === "ios") id = await Device.getIdfvAsync();

      if (!id || id === "unknown") {
        let stored = await SecureStore.getItemAsync("deviceId");
        if (!stored) {
          stored = `id-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          await SecureStore.setItemAsync("deviceId", stored);
        }
        id = stored;
      }

      setDeviceId(id);
      return id;
    } catch {
      return "Error";
    }
  };

  // 🔄 FETCH API
  const fetchLatestRecords = async () => {
    try {
      const finalDeviceId = await getDeviceId();

      const payload = {
        params: {
          device_id: finalDeviceId,
        },
      };

      console.log("📩 Request Payload:", payload);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const raw = await response.text();
      console.log("📥 Raw Response:", raw);

      const parsed = JSON.parse(raw);

      if (parsed?.message && Array.isArray(parsed.message)) {
        const cleanData = parsed.message.map((item: any) => {
          const { image, ...others } = item;
          return others;
        });
        setRecords(cleanData);
      } else {
        setRecords([]);
      }
    } catch (error) {
      console.log("❌ Fetch error:", error);
      setRecords([]);
    }
  };

  useEffect(() => {
    fetchLatestRecords();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>

      <View style={{ width: "100%" }}>
        {records.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("myQuizs", { quizId: item.unique })}
          >
            <View
              style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.screenTitle, { color: theme.text }]}>
                Your Latest QUIZ Submission
              </Text>

              <Text style={[styles.capturetitle, { color: theme.text }]}>
                Captured on: {item.capturedate}
              </Text>

              <View style={styles.rowContainer}>
                <Text style={[styles.label, { color: "#00adf2" }]}>🟢 Status</Text>
                <Text style={[styles.value, { color: "#06a46fff" }]}>: {item.status}</Text>
              </View>

              <View style={styles.rowContainer}>
                <Text style={[styles.label, { color: "#60A5FA" }]}>🔖 UID</Text>
                <Text style={[styles.value, { color: theme.text }]}>: {item.unique}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// 🎨 STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    borderRadius: 15,
  },

  screenTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 18,
    textAlign: "center",
  },

  capturetitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 18,
    textAlign: "center",
  },

  card: {
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 0.2,
    minHeight: 120,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 6,
    padding: 10,
    paddingBottom: 50,
  },

  rowContainer: {
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 5,
  },

  label: {
    fontSize: 18,
    fontWeight: "bold",
    width: 150,
  },

  value: {
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
    width: 150,
  },
});
