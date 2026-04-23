import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../context/AuthContext";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert("Çıkış", "Hesabından çıkmak istediğine emin misin?", [
      { text: "İptal", style: "cancel" },
      {
        text: "Çıkış Yap", style: "destructive",
        onPress: async () => { await logout(); router.replace("/(auth)/login"); }
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.username?.[0]?.toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.username}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{user?.role === "admin" ? "⚙️ Admin" : "👤 Öğrenci"}</Text>
        </View>
      </View>

      <View style={styles.section}>
        {user?.role === "admin" && (
          <TouchableOpacity style={styles.row} onPress={() => router.push("/(tabs)/admin")}>
            <Text style={styles.rowIcon}>⚙️</Text>
            <Text style={styles.rowText}>Admin Paneli</Text>
            <Text style={styles.rowArrow}>›</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[styles.row, styles.logoutRow]} onPress={handleLogout}>
          <Text style={styles.rowIcon}>🚪</Text>
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { backgroundColor: "#4F46E5", alignItems: "center", padding: 40, paddingTop: 70 },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: "#fff",
    justifyContent: "center", alignItems: "center", marginBottom: 12,
  },
  avatarText: { fontSize: 32, fontWeight: "800", color: "#4F46E5" },
  name: { fontSize: 24, fontWeight: "800", color: "#fff" },
  badge: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 4, marginTop: 8 },
  badgeText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  section: { margin: 16, backgroundColor: "#fff", borderRadius: 16, overflow: "hidden", shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  row: { flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  logoutRow: { borderBottomWidth: 0 },
  rowIcon: { fontSize: 22, marginRight: 12 },
  rowText: { flex: 1, fontSize: 16, color: "#111827", fontWeight: "600" },
  rowArrow: { fontSize: 20, color: "#9CA3AF" },
  logoutText: { flex: 1, fontSize: 16, color: "#EF4444", fontWeight: "600" },
});
