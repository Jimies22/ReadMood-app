import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function InsightsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Insights</Text>
      <Text style={styles.message}>
        Keep checking in. Your personal insights will appear as your dataset grows.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 20 },
  message: { fontSize: 16, color: "#888", lineHeight: 24 },
});
