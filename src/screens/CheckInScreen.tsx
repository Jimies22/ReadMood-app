import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { getTodayCheckIn, saveCheckIn } from "@/services/checkinService";
import { ExerciseLevel } from "@/types/checkin";
import { convertFormValues, validateCheckInForm } from "@/utils/validation";

const EXERCISE_OPTIONS: ExerciseLevel[] = ["none", "light", "moderate", "intense"];

export default function CheckInScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mood, setMood] = useState("5");
  const [sleepHours, setSleepHours] = useState("7");
  const [sleepQuality, setSleepQuality] = useState("5");
  const [energy, setEnergy] = useState("5");
  const [exerciseLevel, setExerciseLevel] = useState<ExerciseLevel>("none");
  const [stress, setStress] = useState("5");
  const [productivity, setProductivity] = useState("5");
  const [socialConnection, setSocialConnection] = useState("3");
  const [financialWorry, setFinancialWorry] = useState("");
  const [screenTime, setScreenTime] = useState("");
  const [reflection, setReflection] = useState("");

  useEffect(() => {
    async function loadToday() {
      try {
        const existing = await getTodayCheckIn();
        if (existing) {
          setMood(String(existing.mood));
          setSleepHours(String(existing.sleepHours));
          setSleepQuality(String(existing.sleepQuality));
          setEnergy(String(existing.energy));
          setExerciseLevel(existing.exerciseLevel);
          setStress(String(existing.stress));
          setProductivity(String(existing.productivitySatisfaction));
          setSocialConnection(String(existing.socialConnection));
          setFinancialWorry(existing.financialWorry != null ? String(existing.financialWorry) : "");
          setScreenTime(existing.recreationalScreenHours != null ? String(existing.recreationalScreenHours) : "");
          setReflection(existing.reflection ?? "");
        }
      } catch (error) {
        console.error("Failed to load today check-in:", error);
      } finally {
        setLoading(false);
      }
    }
    loadToday();
  }, []);

  async function handleSave() {
    const validation = validateCheckInForm({
      mood, sleepHours, sleepQuality, energy, exerciseLevel,
      stress, productivity, socialConnection, financialWorry, screenTime,
    });
    if (!validation.valid) {
      Alert.alert("Invalid input", validation.errors.join("\n\n"));
      return;
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const today = now.slice(0, 10);
      const converted = convertFormValues({
        mood, sleepHours, sleepQuality, energy, exerciseLevel,
        stress, productivity, socialConnection, financialWorry, screenTime, reflection,
      });
      await saveCheckIn({ date: today, ...converted, createdAt: now, updatedAt: now });
      Alert.alert("Check-in saved", "Your daily reflection has been recorded.");
    } catch (error) {
      console.error("Failed to save check-in:", error);
      Alert.alert("Error", "Failed to save your check-in. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (<View style={styles.loadingContainer}><ActivityIndicator size="large" /></View>);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Daily Check-in</Text>

      <Text style={styles.section}>Mood</Text>
      <Text style={styles.label}>How was your overall mood today?</Text>
      <Text style={styles.hint}>1 = Extremely bad | 5 = Neutral | 10 = Extremely good</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={mood} onChangeText={setMood} placeholder="1-10" />

      <Text style={styles.section}>Physical State</Text>
      <Text style={styles.label}>Sleep hours</Text>
      <TextInput style={styles.input} keyboardType="decimal-pad" value={sleepHours} onChangeText={setSleepHours} placeholder="e.g. 7.5" />
      <Text style={styles.label}>Sleep quality (1-10)</Text>
      <Text style={styles.hint}>1 = Extremely poor | 10 = Excellent</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={sleepQuality} onChangeText={setSleepQuality} placeholder="1-10" />
      <Text style={styles.label}>Energy (1-10)</Text>
      <Text style={styles.hint}>1 = Completely drained | 10 = Extremely energetic</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={energy} onChangeText={setEnergy} placeholder="1-10" />
      <Text style={styles.label}>Exercise</Text>
      <View style={styles.exerciseRow}>
        {EXERCISE_OPTIONS.map((level) => (
          <TouchableOpacity key={level} style={[styles.exerciseButton, exerciseLevel === level && styles.exerciseButtonActive]} onPress={() => setExerciseLevel(level)}>
            <Text style={[styles.exerciseButtonText, exerciseLevel === level && styles.exerciseButtonTextActive]}>
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.section}>Mental and Social</Text>
      <Text style={styles.label}>Stress (1-10)</Text>
      <Text style={styles.hint}>1 = Not stressful | 10 = Extremely stressful</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={stress} onChangeText={setStress} placeholder="1-10" />
      <Text style={styles.label}>Productivity satisfaction (1-10)</Text>
      <Text style={styles.hint}>1 = Not satisfied | 10 = Extremely satisfied</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={productivity} onChangeText={setProductivity} placeholder="1-10" />
      <Text style={styles.label}>Social connection (1-5)</Text>
      <Text style={styles.hint}>1 = Very isolated | 3 = Neutral | 5 = Very connected</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={socialConnection} onChangeText={setSocialConnection} placeholder="1-5" />

      <Text style={styles.section}>Life Context</Text>
      <Text style={styles.label}>Financial worry (1-10, optional)</Text>
      <Text style={styles.hint}>1 = Not at all | 10 = Extremely</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={financialWorry} onChangeText={setFinancialWorry} placeholder="1-10 (optional)" />
      <Text style={styles.label}>Recreational screen time (hours, optional)</Text>
      <Text style={styles.hint}>Do not count work, school, or coding time</Text>
      <TextInput style={styles.input} keyboardType="decimal-pad" value={screenTime} onChangeText={setScreenTime} placeholder="e.g. 2.5 (optional)" />

      <Text style={styles.section}>Reflection</Text>
      <Text style={styles.label}>What was the main thing on your mind today?</Text>
      <TextInput style={[styles.input, styles.textArea]} multiline value={reflection} onChangeText={setReflection} placeholder="Write anything important about today..." />

      <TouchableOpacity style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={handleSave} disabled={saving}>
        <Text style={styles.saveButtonText}>{saving ? "Saving..." : "Save Check-in"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 50 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 20 },
  section: { fontSize: 20, fontWeight: "700", marginTop: 25, marginBottom: 10 },
  label: { fontSize: 16, fontWeight: "500", marginTop: 8 },
  hint: { fontSize: 13, color: "#888", marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, marginTop: 6, marginBottom: 12, fontSize: 16 },
  textArea: { height: 120, textAlignVertical: "top" },
  exerciseRow: { flexDirection: "row", gap: 8, marginTop: 8, marginBottom: 12 },
  exerciseButton: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: "#ccc", alignItems: "center" },
  exerciseButtonActive: { backgroundColor: "#007AFF", borderColor: "#007AFF" },
  exerciseButtonText: { fontSize: 14, fontWeight: "500", color: "#333" },
  exerciseButtonTextActive: { color: "#fff" },
  saveButton: { backgroundColor: "#007AFF", borderRadius: 10, paddingVertical: 16, alignItems: "center", marginTop: 30, marginBottom: 20 },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: "#fff", fontSize: 18, fontWeight: "600" },
});
