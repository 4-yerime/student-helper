import { useEffect, useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Animated
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { lessonsAPI } from "../../services/api";

export default function QuizScreen() {
  const { id } = useLocalSearchParams();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [flipAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    (async () => {
      try {
        const res = await lessonsAPI.getQuiz(id);
        const shuffled = [...res.data].sort(() => Math.random() - 0.5);
        setCards(shuffled);
      } catch {
        Alert.alert("Hata", "Sorular yüklenemedi");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const flip = () => {
    Animated.timing(flipAnim, {
      toValue: showAnswer ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    setShowAnswer(!showAnswer);
  };

  const answer = async (correct) => {
    const newScore = correct ? score + 1 : score;
    if (correct) setScore(newScore);

    if (current + 1 >= cards.length) {
      try {
        await lessonsAPI.submitQuiz(id, { score: newScore, total: cards.length });
      } catch {}
      setDone(true);
    } else {
      setCurrent(current + 1);
      setShowAnswer(false);
      flipAnim.setValue(0);
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#4F46E5" /></View>;

  if (done) {
    const pct = Math.round((score / cards.length) * 100);
    return (
      <View style={styles.resultContainer}>
        <Text style={styles.resultEmoji}>{pct >= 80 ? "🏆" : pct >= 50 ? "👍" : "📚"}</Text>
        <Text style={styles.resultTitle}>Quiz Bitti!</Text>
        <Text style={styles.resultScore}>{score} / {cards.length}</Text>
        <Text style={styles.resultPct}>%{pct} başarı</Text>
        <Text style={styles.resultMsg}>
          {pct >= 80 ? "Harika iş! Konuya hakimsin." : pct >= 50 ? "İyi gidiyor, biraz daha çalış." : "Tekrar çalışman gerekiyor."}
        </Text>
        <TouchableOpacity style={styles.doneBtn} onPress={() => router.back()}>
          <Text style={styles.doneBtnText}>Derse Dön</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const card = cards[current];
  const frontInterp = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  const backInterp = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["180deg", "360deg"] });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Çık</Text>
        </TouchableOpacity>
        <Text style={styles.progress}>{current + 1} / {cards.length}</Text>
        <Text style={styles.scoreText}>✅ {score}</Text>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${((current) / cards.length) * 100}%` }]} />
      </View>

      <View style={styles.cardContainer}>
        <TouchableOpacity onPress={flip} activeOpacity={0.9}>
          <Animated.View style={[styles.flashcard, { transform: [{ rotateY: frontInterp }] }, showAnswer && styles.hidden]}>
            <Text style={styles.cardLabel}>SORU</Text>
            <Text style={styles.cardText}>{card.question}</Text>
            <Text style={styles.tapHint}>Cevabı görmek için dokun</Text>
          </Animated.View>
          <Animated.View style={[styles.flashcard, styles.answerCard, { transform: [{ rotateY: backInterp }] }, !showAnswer && styles.hidden]}>
            <Text style={styles.cardLabel}>CEVAP</Text>
            <Text style={styles.cardText}>{card.answer}</Text>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {showAnswer && (
        <View style={styles.answerBtns}>
          <TouchableOpacity style={styles.wrongBtn} onPress={() => answer(false)}>
            <Text style={styles.answerBtnIcon}>❌</Text>
            <Text style={styles.answerBtnText}>Bilmedim</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.correctBtn} onPress={() => answer(true)}>
            <Text style={styles.answerBtnIcon}>✅</Text>
            <Text style={styles.answerBtnText}>Bildim</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "#4F46E5", padding: 20, paddingTop: 56,
  },
  backText: { color: "#C7D2FE", fontSize: 16 },
  progress: { color: "#fff", fontSize: 16, fontWeight: "700" },
  scoreText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  progressBar: { height: 4, backgroundColor: "#E0E7FF" },
  progressFill: { height: 4, backgroundColor: "#10B981" },
  cardContainer: { flex: 1, justifyContent: "center", padding: 24 },
  flashcard: {
    backgroundColor: "#fff", borderRadius: 24, padding: 32,
    minHeight: 280, justifyContent: "center", alignItems: "center",
    shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 20, elevation: 5,
    backfaceVisibility: "hidden",
  },
  answerCard: { backgroundColor: "#EEF2FF", position: "absolute", top: 0, left: 0, right: 0 },
  hidden: { opacity: 0 },
  cardLabel: { fontSize: 11, fontWeight: "800", color: "#9CA3AF", letterSpacing: 2, marginBottom: 16 },
  cardText: { fontSize: 18, fontWeight: "700", color: "#111827", textAlign: "center", lineHeight: 28 },
  tapHint: { fontSize: 12, color: "#9CA3AF", marginTop: 24 },
  answerBtns: { flexDirection: "row", padding: 24, gap: 12 },
  wrongBtn: {
    flex: 1, backgroundColor: "#FEE2E2", borderRadius: 16, padding: 16,
    alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8,
  },
  correctBtn: {
    flex: 1, backgroundColor: "#D1FAE5", borderRadius: 16, padding: 16,
    alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8,
  },
  answerBtnIcon: { fontSize: 20 },
  answerBtnText: { fontSize: 16, fontWeight: "700", color: "#111827" },
  resultContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 32, backgroundColor: "#F9FAFB" },
  resultEmoji: { fontSize: 80 },
  resultTitle: { fontSize: 28, fontWeight: "800", color: "#111827", marginTop: 16 },
  resultScore: { fontSize: 48, fontWeight: "800", color: "#4F46E5", marginTop: 8 },
  resultPct: { fontSize: 20, color: "#6B7280", marginTop: 4 },
  resultMsg: { fontSize: 16, color: "#374151", textAlign: "center", marginTop: 16, lineHeight: 24 },
  doneBtn: { backgroundColor: "#4F46E5", borderRadius: 16, padding: 16, paddingHorizontal: 40, marginTop: 32 },
  doneBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
