import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

const levels = [
  {
    id: 'easy',
    label: 'Easy',
    description: 'Základné pojmy — HTML, CSS, JS, Git',
    icon: 'leaf-outline' as const,
    color: colors.easy,
    questions: 15,
  },
  {
    id: 'medium',
    label: 'Medium',
    description: 'React, Next.js, Databázy, TypeScript',
    icon: 'flame-outline' as const,
    color: colors.medium,
    questions: 15,
  },
  {
    id: 'hard',
    label: 'Hard',
    description: 'Pokročilé koncepty + pohovorové otázky',
    icon: 'skull-outline' as const,
    color: colors.hard,
    questions: 15,
  },
];

export default function DifficultyScreen({ navigation }: Props) {
  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E', '#0F0F1A']} style={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={colors.white} />
      </TouchableOpacity>

      <Text style={styles.title}>Vyber obtiažnosť</Text>
      <Text style={styles.subtitle}>Každá úroveň má 15 otázok</Text>

      <View style={styles.levelsList}>
        {levels.map(level => (
          <TouchableOpacity
            key={level.id}
            style={[styles.card, { borderColor: level.color + '55' }]}
            onPress={() => navigation.navigate('Quiz', { difficulty: level.id })}
            activeOpacity={0.8}
          >
            <View style={[styles.iconWrap, { backgroundColor: level.color + '22' }]}>
              <Ionicons name={level.icon} size={28} color={level.color} />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardLabel, { color: level.color }]}>{level.label}</Text>
              <Text style={styles.cardDesc}>{level.description}</Text>
              <Text style={styles.cardCount}>{level.questions} otázok</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  back: {
    marginBottom: 32,
    width: 40,
  },
  title: {
    color: colors.white,
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    marginBottom: 40,
  },
  levelsList: {
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 16,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
    gap: 4,
  },
  cardLabel: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  cardDesc: {
    color: colors.textMuted,
    fontSize: 13,
  },
  cardCount: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
});
