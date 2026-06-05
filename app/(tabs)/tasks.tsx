import { useCallback, useState } from 'react'
import { StyleSheet, Text, TextInput, View, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { api } from '../../src/api'
import { Category, Task } from '../../src/types'
import { useToast } from '../../src/ToastContext'
import { Colors, PriorityColors, StatusColors } from '../../src/theme'

const STATUS_LIST = ['pendente', 'andamento', 'concluida', 'atrasado'] as const

const STATUS_LABELS: Record<string, string> = {
  pendente: 'Pendente',
  andamento: 'Andamento',
  concluida: 'Concluída',
  atrasado: 'Atrasado',
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const { showToast } = useToast()

  const catMap = new Map(categories.map((c) => [c.id, c]))

  async function fetchTasks() {
    try {
      const [tasksData, catsData] = await Promise.all([
        api.listTasks(statusFilter || undefined, search || undefined),
        api.listCategories(),
      ])
      setTasks(tasksData)
      setCategories(catsData)
    } catch {
      showToast('Erro ao carregar tarefas', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchTasks()
    }, [search, statusFilter])
  )

  async function handleStatusChange(task: Task, newStatus: string) {
    if (task.status === newStatus) return
    try {
      const updated = await api.updateTaskStatus(task.id, newStatus)
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
    } catch {
      showToast('Erro ao atualizar status', 'error')
    }
  }

  async function handleDelete(taskId: number) {
    try {
      await api.deleteTask(taskId)
      setTasks((prev) => prev.filter((t) => t.id !== taskId))
      showToast('Tarefa excluída', 'success')
    } catch {
      showToast('Erro ao excluir tarefa', 'error')
    }
  }

  function formatDate(dateStr?: string) {
    if (!dateStr) return ''
    return dateStr.slice(0, 10)
  }

  function renderTask({ item }: { item: Task }) {
    const cat = item.category_id ? catMap.get(item.category_id) : null

    return (
      <View style={styles.taskCard}>
        <View style={styles.taskHeader}>
          <TouchableOpacity
            style={styles.taskTitleArea}
            onPress={() => router.push(`/task/${item.id}`)}
            activeOpacity={0.7}
          >
            <Text style={styles.taskTitle} numberOfLines={1}>{item.title}</Text>
            {item.description ? (
              <Text style={styles.taskDesc} numberOfLines={2}>{item.description}</Text>
            ) : null}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={18} color={Colors.light.error} />
          </TouchableOpacity>
        </View>

        {cat && (
          <View style={styles.categoryRow}>
            <View style={[styles.catDot, { backgroundColor: cat.color }]} />
            <Text style={styles.categoryName}>{cat.name}</Text>
          </View>
        )}

        <View style={styles.taskMeta}>
          <View style={[styles.priorityBadge, { backgroundColor: PriorityColors[item.priority] + '20' }]}>
            <View style={[styles.priorityDot, { backgroundColor: PriorityColors[item.priority] }]} />
            <Text style={[styles.priorityText, { color: PriorityColors[item.priority] }]}>
              {item.priority === 'baixa' ? 'Baixa' : item.priority === 'media' ? 'Média' : 'Alta'}
            </Text>
          </View>
          {item.due_date ? (
            <Text style={styles.dueDate}>{formatDate(item.due_date)}</Text>
          ) : null}
        </View>

        <View style={styles.statusRow}>
          {STATUS_LIST.map((s) => {
            const active = item.status === s
            return (
              <TouchableOpacity
                key={s}
                style={[
                  styles.statusChip,
                  { borderColor: StatusColors[s] },
                  active && { backgroundColor: StatusColors[s] },
                ]}
                onPress={() => handleStatusChange(item, s)}
              >
                <Text style={[styles.statusChipText, { color: active ? '#fff' : StatusColors[s] }]}>
                  {STATUS_LABELS[s]}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tarefas</Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Buscar tarefas..."
        placeholderTextColor={Colors.light.textSecondary}
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filterRow}>
        {['', ...STATUS_LIST].map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.filterChip, statusFilter === s && styles.filterChipActive]}
            onPress={() => setStatusFilter(s)}
          >
            <Text style={[styles.filterChipText, statusFilter === s && styles.filterChipTextActive]}>
              {s ? STATUS_LABELS[s] : 'Todas'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.light.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderTask}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchTasks() }} />}
          ListEmptyComponent={<Text style={styles.empty}>Nenhuma tarefa encontrada</Text>}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/task/new')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background, padding: 20 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.light.text, marginTop: 8, marginBottom: 12 },
  searchInput: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 12,
  },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.light.inputBg,
  },
  filterChipActive: { backgroundColor: Colors.light.primary },
  filterChipText: { fontSize: 13, color: Colors.light.textSecondary },
  filterChipTextActive: { color: '#fff', fontWeight: '600' },
  list: { paddingBottom: 80 },
  taskCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  taskHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  taskTitleArea: { flex: 1, marginRight: 8 },
  taskTitle: { fontSize: 16, fontWeight: '600', color: Colors.light.text },
  deleteBtn: { padding: 4 },
  taskDesc: { fontSize: 13, color: Colors.light.textSecondary, marginTop: 4 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  categoryName: { fontSize: 13, color: Colors.light.textSecondary },
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  priorityText: { fontSize: 12, fontWeight: '600' },
  dueDate: { fontSize: 12, color: Colors.light.textSecondary },
  statusRow: { flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap' },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  statusChipText: { fontSize: 11, fontWeight: '600' },
  empty: { textAlign: 'center', color: Colors.light.textSecondary, marginTop: 40, fontSize: 14 },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
})
