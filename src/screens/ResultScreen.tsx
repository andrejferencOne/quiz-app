import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Question } from '../data/questions';
import { colors } from '../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<any>;
};

export default function ResultScreen({ navigation, route }: Props) {
  const { score, total, wrong, difficulty } = route.params as {
    score: number;
    total: number;
    wrong: Question[];
    difficulty: 'easy' | 'medium' | 'hard';
  };

  const percent = Math.round((score / total) * 100);
  const diffColor = colors[difficulty];

  function getEmoji() {
    if (percent >= 80) return '🏆';
    if (percent >= 60) return '💪';
    if (percent >= 40) return '📚';
    return '🔄';
  }

  function getMessage() {
    if (percent >= 80) return 'Výborné! Si pripravený na pohovor!';
    if (percent >= 60) return 'Dobrý výsledok! Ešte trochu tréningu.';
    if (percent >= 40) return 'Pokračuj, zlepšuješ sa!';
    return 'Nevzdávaj to, opakuj a skús znova!';
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Score karta */}
      <LinearGradient
        colors={[colors.primary + '33', colors.card]}
        style={styles.scoreCard}
      >
        <Text style={styles.emoji}>{getEmoji()}</Text>
        <Text style={styles.scoreText}>{score}/{total}</Text>
        <Text style={styles.percentText}>{percent}%</Text>
        <Text style={styles.message}>{getMessage()}</Text>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${percent}%` as any }]} />
        </View>
      </LinearGradient>

      {/* Tlačidlá */}
      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={() => navigation.replace('Quiz', { difficulty })}
        >
          <Ionicons name="refresh" size={18} color={colors.primary} />
          <Text style={styles.retryText}>Skúsiť znova</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => navigation.navigate('Difficulty')}
        >
          <Ionicons name="apps" size={18} color={colors.white} />
          <Text style={styles.homeText}>Iná obtiažnosť</Text>
        </TouchableOpacity>
      </View>

      {/* Chybné otázky */}
      {wrong.length > 0 && (
        <View style={styles.wrongSection}>
          <Text style={styles.wrongTitle}>
            <Ionicons name="alert-circle" size={18} color={colors.error} /> Chybné odpovede ({wrong.length})
          </Text>
          <Text style={styles.wrongSubtitle}>Zopakuj si tieto pojmy</Text>

          {wrong.map((q, i) => (
            <View key={q.id} style={styles.wrongCard}>
              <Text style={styles.wrongCategory}>{q.category}</Text>
              <Text style={styles.wrongQuestion}>{q.question}</Text>
              <View style={styles.wrongAnswer}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                <Text style={styles.wrongAnswerText}>{q.options[q.correct]}</Text>
              </View>
              <Text style={styles.wrongHint}>{q.hint}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 48,
  },
  scoreCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  scoreText: {
    color: colors.white,
    fontSize: 48,
    fontWeight: 'bold',
  },
  percentText: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 8,
  },
  message: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: colors.cardBorder,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  retryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primary + '15',
  },
  retryText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  homeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  homeText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  wrongSection: {
    gap: 12,
  },
  wrongTitle: {
    color: colors.error,
    fontSize: 17,
    fontWeight: 'bold',
  },
  wrongSubtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: 4,
  },
  wrongCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.error + '33',
    padding: 16,
    gap: 8,
  },
  wrongCategory: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  wrongQuestion: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  wrongAnswer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wrongAnswerText: {
    color: colors.success,
    fontSize: 13,
    flex: 1,
  },
  wrongHint: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    fontStyle: 'italic',
  },
});
