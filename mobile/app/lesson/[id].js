import { useEffect, useState, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Image
} from "react-native";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { lessonsAPI } from "../../services/api";

export default function LessonDetailScreen() {
  const { id } = useLocalSearchParams();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchLesson = async () => {
    try {
      const res = await lessonsAPI.getOne(id);
      setLesson(res.data);
    } catch {
      Alert.alert("Hata", "Ders yüklenemedi");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchLesson(); }, [id]));

  const pickImage = async (useCamera) => {
    const permission = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("İzin Gerekli", "Bu özelliği kullanmak için izin ver");
      return;
    }

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });

    if (result.canceled) return;

    const asset = result.assets[0];
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("photo", {
        uri: asset.uri,
        name: "photo.jpg",
        type: "image/jpeg",
      });
      const res = await lessonsAPI.uploadPhoto(id, formData);
      Alert.alert(
        "Harika! 🎉",
        `${res.data.cardCount} soru kartı oluşturuldu!\nKonular: ${res.data.topics?.join(", ") || "-"}`
      );
      fetchLesson();
    } catch (e) {
      Alert.alert("Hata", e.response?.data?.error || "Yükleme başarısız");
    } finally {
      setUploading(false);
    }
  };

  const showUploadOptions = () => {
    Alert.alert("Fotoğraf Ekle", "Nasıl eklemek istersin?", [
      { text: "📷 Kamera", onPress: () => pickImage(true) },
      { text: "🖼️ Galeri", onPress: () => pickImage(false) },
      { text: "İptal", style: "cancel" },
    ]);
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#4F46E5" /></View>;

  const topics = [...new Set(lesson?.flashcards?.map((c) => c.topic).filter(Boolean))];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{lesson?.title}</Text>
        <Text style={styles.meta}>{lesson?.flashcards?.length || 0} kart</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={showUploadOptions} disabled={uploading}>
            {uploading
              ? <ActivityIndicator color="#fff" size="small" />
              : <><Text style={styles.actionIcon}>📷</Text><Text style={styles.actionText}>Fotoğraf Ekle</Text></>
            }
          </TouchableOpacity>

          {lesson?.flashcards?.length > 0 && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.quizBtn]}
              onPress={() => router.push(`/lesson/quiz?id=${id}`)}
            >
              <Text style={styles.actionIcon}>🎯</Text>
              <Text style={styles.actionText}>Quiz Başlat</Text>
            </TouchableOpacity>
          )}
        </View>

        {topics.length > 0 && (
          <View style={styles.topicsSection}>
            <Text style={styles.sectionTitle}>Konular</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {topics.map((topic) => (
                <View key={topic} style={styles.topicChip}>
                  <Text style={styles.topicText}>{topic}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {lesson?.flashcards?.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Soru Kartları ({lesson.flashcards.length})</Text>
            {lesson.flashcards.map((card, i) => (
              <View key={card.id} style={styles.card}>
                <Text style={styles.cardNum}>#{i + 1}</Text>
                <Text style={styles.question}>{card.question}</Text>
                <View style={styles.divider} />
                <Text style={styles.answer}>{card.answer}</Text>
              </View>
            ))}
          </View>
        )}

        {lesson?.flashcards?.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📸</Text>
            <Text style={styles.emptyText}>Henüz fotoğraf yok</Text>
            <Text style={styles.emptySubtext}>Ders notunun fotoğrafını yükle, AI otomatik soru kartları oluştursun</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { backgroundColor: "#4F46E5", padding: 20, paddingTop: 56 },
  backBtn: { marginBottom: 8 },
  backText: { color: "#C7D2FE", fontSize: 16 },
  title: { fontSize: 22, fontWeight: "800", color: "#fff" },
  meta: { fontSize: 13, color: "#C7D2FE", marginTop: 4 },
  actionsRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  actionBtn: {
    flex: 1, backgroundColor: "#4F46E5", borderRadius: 14, padding: 16,
    alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8,
  },
  quizBtn: { backgroundColor: "#10B981" },
  actionIcon: { fontSize: 20 },
  actionText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  topicsSection: { marginBottom: 20 },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: "#111827", marginBottom: 10 },
  topicChip: { backgroundColor: "#EEF2FF", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginRight: 8 },
  topicText: { color: "#4F46E5", fontWeight: "600", fontSize: 13 },
  card: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardNum: { fontSize: 12, color: "#9CA3AF", marginBottom: 6, fontWeight: "600" },
  question: { fontSize: 15, fontWeight: "700", color: "#111827", lineHeight: 22 },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginVertical: 10 },
  answer: { fontSize: 14, color: "#374151", lineHeight: 20 },
  emptyState: { alignItems: "center", marginTop: 60 },
  emptyIcon: { fontSize: 64 },
  emptyText: { fontSize: 18, fontWeight: "700", color: "#374151", marginTop: 16 },
  emptySubtext: { fontSize: 14, color: "#6B7280", marginTop: 8, textAlign: "center", lineHeight: 20 },
});
