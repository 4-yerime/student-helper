import { useEffect, useState } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, RefreshControl
} from "react-native";
import { adminAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function AdminScreen() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers(),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch {
      Alert.alert("Hata", "Veriler yüklenemedi");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const deleteUser = (id, username) => {
    Alert.alert("Kullanıcıyı Sil", `${username} adlı kullanıcıyı silmek istediğine emin misin?`, [
      { text: "İptal", style: "cancel" },
      {
        text: "Sil", style: "destructive",
        onPress: async () => {
          try {
            await adminAPI.deleteUser(id);
            fetchData();
          } catch (e) {
            Alert.alert("Hata", e.response?.data?.error || "Silinemedi");
          }
        },
      },
    ]);
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#4F46E5" /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>⚙️ Admin Paneli</Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} />}
        ListHeaderComponent={
          <View>
            <View style={styles.statsGrid}>
              {[
                { label: "Kullanıcı", value: stats?.userCount, icon: "👥" },
                { label: "Ders", value: stats?.lessonCount, icon: "📖" },
                { label: "Kart", value: stats?.cardCount, icon: "🃏" },
                { label: "Quiz", value: stats?.quizCount, icon: "✅" },
              ].map((s) => (
                <View key={s.label} style={styles.statCard}>
                  <Text style={styles.statIcon}>{s.icon}</Text>
                  <Text style={styles.statValue}>{s.value ?? 0}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.sectionTitle}>Kullanıcılar</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.userCard}>
            <View style={styles.userLeft}>
              <View style={[styles.userAvatar, item.role === "admin" && styles.adminAvatar]}>
                <Text style={styles.userAvatarText}>{item.username[0].toUpperCase()}</Text>
              </View>
              <View>
                <Text style={styles.userName}>{item.username}</Text>
                <Text style={styles.userMeta}>{item._count.lessons} ders • {item._count.quizSessions} quiz</Text>
              </View>
            </View>
            {item.id !== user.id && (
              <TouchableOpacity onPress={() => deleteUser(item.id, item.username)}>
                <Text style={styles.deleteBtn}>🗑️</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        contentContainerStyle={{ padding: 16 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { backgroundColor: "#4F46E5", padding: 24, paddingTop: 56 },
  title: { fontSize: 22, fontWeight: "800", color: "#fff" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 20 },
  statCard: {
    flex: 1, minWidth: "45%", backgroundColor: "#fff", borderRadius: 16,
    padding: 16, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  statIcon: { fontSize: 28 },
  statValue: { fontSize: 28, fontWeight: "800", color: "#4F46E5", marginTop: 4 },
  statLabel: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#111827", marginBottom: 12 },
  userCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 10,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  userLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  userAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#E0E7FF", justifyContent: "center", alignItems: "center" },
  adminAvatar: { backgroundColor: "#FEF3C7" },
  userAvatarText: { fontSize: 18, fontWeight: "800", color: "#4F46E5" },
  userName: { fontSize: 15, fontWeight: "700", color: "#111827" },
  userMeta: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  deleteBtn: { fontSize: 22 },
});
