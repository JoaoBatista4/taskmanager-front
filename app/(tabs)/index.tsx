import { useCallback, useState } from 'react'
import { StyleSheet, Text, View, ActivityIndicator, ScrollView, RefreshControl } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { useAuth } from '../../src/AuthContext'
import { api } from '../../src/api'
import { DashboardStats } from '../../src/types'
import { Colors, StatusColors } from '../../src/theme'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  async function fetchStats() {
    try {
      const data = await api.getDashboardStats()
      setStats(data)
    } catch {
      // silent
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchStats()
    }, [])
  )

  const cards = stats
    ? [
        { label: 'Total', value: stats.total, color: Colors.light.primary },
        { label: 'Pendentes', value: stats.pending, color: StatusColors.pendente },
        { label: 'Em Andamento', value: stats.in_progress, color: StatusColors.andamento },
        { label: 'Concluídas', value: stats.completed, color: StatusColors.concluida },
        { label: 'Atrasadas', value: stats.overdue, color: Colors.light.error },
      ]
    : []

  const firstName = user?.name?.split(' ')[0] || ''

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchStats() }} />}
    >
      <Text style={styles.greeting}>Olá, {firstName}!</Text>
      <Text style={styles.subtitle}>Resumo das suas tarefas</Text>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.light.primary} style={{ marginTop: 40 }} />
      ) : (
        <View style={styles.cards}>
          {cards.map((card) => (
            <View key={card.label} style={[styles.card, { borderLeftColor: card.color }]}>
              <Text style={styles.cardValue}>{card.value}</Text>
              <Text style={styles.cardLabel}>{card.label}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background, padding: 20 },
  greeting: { fontSize: 24, fontWeight: '700', color: Colors.light.text, marginTop: 8 },
  subtitle: { fontSize: 14, color: Colors.light.textSecondary, marginBottom: 24 },
  cards: { gap: 12 },
  card: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 20,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardValue: { fontSize: 32, fontWeight: '700', color: Colors.light.text },
  cardLabel: { fontSize: 14, color: Colors.light.textSecondary, marginTop: 2 },
})
