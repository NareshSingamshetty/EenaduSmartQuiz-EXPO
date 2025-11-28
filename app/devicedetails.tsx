import * as Device from "expo-device";
import React, { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function NareshScreen() {
  const [deviceInfo, setDeviceInfo] = useState<any>(null);

  const getDeviceDetails = async () => {
    const info = {
      brand: Device.brand,
      modelName: Device.modelName,
      osName: Device.osName,
      osVersion: Device.osVersion,
      deviceType: Device.deviceType,
      manufacturer: await Device.getManufacturerAsync(),
      designName: Device.designName,
      productName: Device.productName,
      deviceYearClass: Device.deviceYearClass,
      totalMemory: Device.totalMemory,
      supportedCpuArchitectures: Device.supportedCpuArchitectures,
      isDevice: Device.isDevice,
    };

    setDeviceInfo(info);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Naresh Screen</Text>

      <TouchableOpacity style={styles.button} onPress={getDeviceDetails}>
        <Text style={styles.buttonText}>Get Device Details</Text>
      </TouchableOpacity>

      {deviceInfo && (
        <ScrollView style={styles.infoBox}>
          {Object.entries(deviceInfo).map(([key, value]) => (
            <Text key={key} style={styles.infoText}>
              <Text style={styles.infoLabel}>{key}:</Text> {String(value)}
            </Text>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    marginBottom: 20,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  infoBox: {
    width: "100%",
    marginTop: 20,
    backgroundColor: "#f2f2f2",
    padding: 15,
    borderRadius: 10,
  },
  infoText: {
    fontSize: 15,
    marginBottom: 8,
    color: "#333",
  },
  infoLabel: {
    fontWeight: "bold",
    color: "#000",
  },
});
