// src/utils/deviceUtils.ts
import * as Application from "expo-application";
import * as Device from "expo-device";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// -----------------------------------------
// ✅ UNIQUE ID — ALWAYS NEW (NOT STORED)
// Format: 2 letters + 4 digits (e.g., AB1234)
// -----------------------------------------
export const generateUniqueId = async (): Promise<string> => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const prefix =
    letters[Math.floor(Math.random() * letters.length)] +
    letters[Math.floor(Math.random() * letters.length)];

  const numbers = Math.floor(1000 + Math.random() * 9000); // always 4 digits

  return `${prefix}${numbers}`;
};

// -----------------------------------------
// ✅ DEVICE ID — STORED, ALWAYS SAME PER DEVICE
// -----------------------------------------
export const getDeviceId = async (): Promise<string> => {
  try {
    let id: string | null = null;

    if (Platform.OS === "android") {
      id = await Application.getAndroidId();
    } else if (Platform.OS === "ios") {
      id = await Device.getIdfvAsync();
    }

    // If device API fails → fallback to SecureStore
    if (!id || id === "unknown" || id === "") {
      let stored = await SecureStore.getItemAsync("deviceId");
      if (!stored) {
        stored = `id-${Date.now()}-${Math.random()
          .toString(36)
          .substr(2, 9)}`;
        await SecureStore.setItemAsync("deviceId", stored);
      }
      id = stored;
    }

    return id;
  } catch {
    return "Error";
  }
};

// -----------------------------------------
// ✅ CAPTURE DATE FORMAT
// -----------------------------------------
export const formatCaptureDate = (): string => {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const MM = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  return `${dd}-${MM}-${yyyy} ${hh}:${mm}:${ss}`;
};
