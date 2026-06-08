import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useState, useRef, useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { questions, Question } from '../data/questions';
import { colors } from '../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<any>;
};

type ShuffledQuestion = {
  original: Question;
  options: string[];
  correctIndex: number;
};

const QUESTIONS_PER_GAME = 15;
const OPTIONS = ['A', 'B', 'C', 'D'];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function prepareQuestions(pool: Question[]): ShuffledQuestion[] {
  const shuffledPool = shuffle(pool).slice(0, QUESTIONS_PER_GAME);
  return shuffledPool.map(q => {
    const indexed = q.options.map((opt, i) => ({ opt, isCorrect: i === q.correct }));
    const shuffledOptions = shuffle(indexed);
    return {
      original: q,
      options: shuffledOptions.map(o => o.opt),
      correctIndex: shuffledOptions.findIndex(o => o.isCorrect),
    };
  });
}

export default function QuizScreen({ navigation, route }: Props) {
  const difficulty = route.params?.difficulty as 'easy' | 'medium' | 'hard';
  const diffColor = colors[difficulty];

  const pool = questions.filter(q => q.difficulty === difficulty);
  const prepared = useMemo(() => prepareQuestions(pool), []);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [wrong, setWrong] = useState<Question[]>([]);
  const [score, setScore] = useState(0);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const current = prepared[index];
  const isAnswered = selected !== null;
  const progress = (index + 1) / QUESTIONS_PER_GAME;

  function shake() {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  }

  function handleAnswer(optionIndex: number) {
    if (isAnswered) return;
    setSelected(optionIndex);
    if (optionIndex === current.correctIndex) {
      setScore(s => s + 1);
    } else {
      setWrong(w => [...w, current.original]);
      shake();
    }
  }

  function handleNext() {
    if (index + 1 >= QUESTIONS_PER_GAME) {
      navigation.replace('Result', { score, total: QUESTIONS_PER_GAME, wrong, difficulty });
      return;
    }
    setIndex(i => i + 1);
    setSelected(null);
    setShowHint(false);
  }

  function getOptionStyle(i: number) {
    if (!isAnswered) return styles.option;
    if (i === current.correctIndex) return [styles.option, styles.optionCorrect];
    if (i === selected) return [styles.option, styles.optionWrong];
    return [styles.option, styles.optionDim];
  }

  function getOptionTextStyle(i: number) {
    if (!isAnswered) return styles.optionText;
    if (i === current.correctIndex) return [styles.optionText, { color: colors.success }];
    if (i === selected) return [styles.optionText, { color: colors.error }];
    return [styles.optionText, { color: colors.textMuted }];
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={26} color={colors.textMuted} />
        </TouchableOpacity>
        <Text style={styles.counter}>{index + 1} / {QUESTIONS_PER_GAME}</Text>
        <View style={[styles.diffBadge, { backgroundColor: diffColor + '22', borderColor: diffColor + '55' }]}>
          <Text style={[styles.diffText, { color: diffColor }]}>{difficulty}</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` as any, backgroundColor: diffColor }]} />
      </View>

      {/* Otázka */}
      <Animated.View style={[styles.questionCard, { transform: [{ translateX: shakeAnim }] }]}>
        <Text style={styles.category}>{current.original.category}</Text>
        <Text style={styles.question}>{current.original.question}</Text>
      </Animated.View>

      {/* Možnosti */}
      <View style={styles.options}>
        {current.options.map((option, i) => (
          <TouchableOpacity
            key={i}
            style={getOptionStyle(i)}
            onPress={() => handleAnswer(i)}
            activeOpacity={0.75}
          >
            <View style={styles.optionLetter}>
              <Text style={styles.optionLetterText}>{OPTIONS[i]}</Text>
            </View>
            <Text style={getOptionTextStyle(i)}>{option}</Text>
            {isAnswered && i === current.correctIndex && (
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            )}
            {isAnswered && i === selected && i !== current.correctIndex && (
              <Ionicons name="close-circle" size={20} color={colors.error} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Hint + Next */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.hintBtn} onPress={() => setShowHint(h => !h)}>
          <Ionicons name="bulb-outline" size={18} color={colors.warning} />
          <Text style={styles.hintBtnText}>Nápoveda</Text>
        </TouchableOpacity>

        {isAnswered && (
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextBtnText}>
              {index + 1 >= QUESTIONS_PER_GAME ? 'Výsledky' : 'Ďalej'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {showHint && (
        <View style={styles.hintBox}>
          <Ionicons name="bulb" size={16} color={colors.warning} />
          <Text style={styles.hintText}>{current.original.hint}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  counter: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  diffBadge: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  diffText: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.card,
    borderRadius: 3,
    marginBottom: 24,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  questionCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 20,
    marginBottom: 20,
  },
  category: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  question: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
    lineHeight: 26,
  },
  options: {
    gap: 10,
    flex: 1,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 14,
    gap: 12,
  },
  optionCorrect: {
    borderColor: colors.success,
    backgroundColor: colors.success + '15',
  },
  optionWrong: {
    borderColor: colors.error,
    backgroundColor: colors.error + '15',
  },
  optionDim: {
    opacity: 0.4,
  },
  optionLetter: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetterText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 13,
  },
  optionText: {
    color: colors.white,
    fontSize: 14,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  hintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: colors.warning + '15',
    borderWidth: 1,
    borderColor: colors.warning + '44',
  },
  hintBtnText: {
    color: colors.warning,
    fontWeight: '600',
    fontSize: 14,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  nextBtnText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 15,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.warning + '15',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.warning + '44',
    padding: 14,
    marginTop: 12,
  },
  hintText: {
    color: colors.white,
    fontSize: 13,
    lineHeight: 20,
    flex: 1,
  },
});
