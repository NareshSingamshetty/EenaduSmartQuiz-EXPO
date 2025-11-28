// RootLayout.tsx
import { useColorScheme } from "@/hooks/use-color-scheme";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import "react-native-reanimated";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <View style={{ flex: 1 }}>
        
        <Stack screenOptions={{ headerShown: false }}>
          {/* Main Entry Screen */}
          <Stack.Screen name="index" options={{ headerShown: false }} />
        </Stack>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            <Text style={styles.poweredBy}>Powered by: </Text>
            <Text style={styles.brand}>{' '}Margadarsi Computers</Text>
          </Text>
        </View>

        <StatusBar style="auto" />
      </View>
    </ThemeProvider>
  );
}

// 🎨 FOOTER STYLES
const styles = StyleSheet.create({
  footer: {
    width: "100%",
    //paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    
  },
  footerText: {
    fontSize: 10 ,
    fontWeight: "600",
    textAlign: "center",
  },
  poweredBy: {
    color: "#000", // Black
    fontFamily: "fantasy",
  },
  brand: {
    color: "#0078ff", // Blue
    fontWeight: "800",
    fontFamily: "fantasy",
  },
});
