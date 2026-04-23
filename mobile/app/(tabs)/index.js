import { useEffect, useState, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Modal, ActivityIndicator, Alert, RefreshControl
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { lessonsAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function HomeScreen() {
  const { user } = useAuth();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchLessons = async () => {
    try {
      const res = await lessonsAPI.getAll();
      setLessons(res.data);
    } catch (e) {
      Alert.alert("Hata", "Dersler yüklenemedi");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchLessons(); }, []));

  const createLesson = async () => {
    if (!title.trim()) { Alert.alert("Hata", "Ders başlığı gir"); return; }
    setCreating(true);
    try {
      await lessonsAPI.create({ title: title.trim() });
      setTitle("");
      setModalVisible(false);
      fetchLessons();
    } catch {
      Alert.alert("Hata", "Ders oluşturulamadı");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Merhaba, {user?.username} 👋</Text>
          <Text style={styles.subtitle}>{lessons.length} ders bulundu</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.addBtnText}>+ Yeni</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={lessons}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, paddingTop: 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchLessons(); }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyText}>Henüz ders yok</Text>
            <Text style={styles.emptySubtext}>Yeni bir ders oluştur ve fotoğraf yükle</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/lesson/${item.id}`)}
          >
            <View style={styles.cardLeft}>
              <Text style={styles.cardIcon}>📖</Text>
              <View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardMeta}>
                  {item._count?.flashcards || 0} kart • {item._count?.photos || 0} fotoğraf
                </Text>
              </View>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        )}
      />

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Yeni Ders</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ders başlığı (örn: Matematik, Biyoloji...)"
              placeholderTextColor="#9CA3AF"
              value={title}
              onChangeText={setTitle}
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => { setModalVisible(false); setTitle(""); }}>
                <Text style={styles.cancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={createLesson} disabled={creating}>
                {creating ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.confirmText}>Oluştur</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "#4F46E5", padding: 24, paddingTop: 56, paddingBottom: 24,
  },
  greeting: { fontSize: 20, fontWeight: "800", color: "#fff" },
  subtitle: { fontSize: 13, color: "#C7D2FE", marginTop: 2 },
  addBtn: { backgroundColor: "#fff", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  addBtnText: { color: "#4F46E5", fontWeight: "700", fontSize: 14 },
  card: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  cardIcon: { fontSize: 28 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  cardMeta: { fontSize: 13, color: "#6B7280", marginTop: 2 },
  arrow: { fontSize: 24, color: "#9CA3AF" },
  empty: { alignItems: "center", marginTop: 80 },
  emptyIcon: { fontSize: 64 },
  emptyText: { fontSize: 18, fontWeight: "700", color: "#374151", marginTop: 16 },
  emptySubtext: { fontSize: 14, color: "#6B7280", marginTop: 8, textAlign: "center" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modal: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: "800", color: "#111827", marginBottom: 16 },
  modalInput: { backgroundColor: "#F3F4F6", borderRadius: 12, padding: 16, fontSize: 16, color: "#111", marginBottom: 16 },
  modalBtns: { flexDirection: "row", gap: 12 },
  cancelBtn: { flex: 1, backgroundColor: "#F3F4F6", borderRadius: 12, padding: 14, alignItems: "center" },
  cancelText: { fontSize: 15, fontWeight: "600", color: "#374151" },
  confirmBtn: { flex: 1, backgroundColor: "#4F46E5", borderRadius: 12, padding: 14, alignItems: "center" },
  confirmText: { fontSize: 15, fontWeight: "700", color: "#fff" },
});
