import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { getTodayCheckIn, getRecentCheckIns } from "@/services/checkinService";
import { DailyCheckIn } from "@/types/checkin";

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const [todayCheckIn, setTodayCheckIn] = useState<DailyCheckIn | null>(null);
  const [recentCheckIns, setRecentCheckIns] = useState<DailyCheckIn[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const today = await getTodayCheckIn();
        setTodayCheckIn(today);
        const recent = await getRecentCheckIns(7);
        setRecentCheckIns(recent);
      } catch (error) {
        console.error("Failed to load home data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const averageMood = recentCheckIns.length > 0
    ? (recentCheckIns.reduce((sum, c) => sum + c.mood, 0) / recentCheckIns.length).toFixed(1)
    : null;

  if (loading) {
    return (<View style={styles.loadingContainer}><ActivityIndicator size="large" /></View>);
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>{greeting}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Today's check-in</Text>
        {todayCheckIn ? (
          <View>
            <Text style={styles.statusDone}>Completed</Text>
            <Text style={styles.moodValue}>Mood: {todayCheckIn.mood} / 10</Text>
          </View>
        ) : (
          <Text style={styles.statusNotDone}>Not completed</Text>
        )}
      </View>

      {averageMood && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Last 7 days</Text>
          <Text style={styles.statText}>Average mood: {averageMood}</Text>
          <Text style={styles.statText}>Observations: {recentCheckIns.length}</Text>
        </View>
      )}

      {!todayCheckIn && (
        <Text style={styles.encouragement}>Complete your first check-in to start building your dataset.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  greeting: { fontSize: 28, fontWeight: "700", marginBottom: 30 },
  card: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", marginBottom: 8 },
  statusDone: { fontSize: 16, color: "#34C759", fontWeight: "500" },
  statusNotDone: { fontSize: 16, color: "#888" },
  moodValue: { fontSize: 20, fontWeight: "600", marginTop: 8 },
  statText: { fontSize: 16, marginTop: 4 },
  encouragement: { fontSize: 15, color: "#888", textAlign: "center", marginTop: 20 },
});
