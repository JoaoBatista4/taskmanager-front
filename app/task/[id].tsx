import { useEffect, useState } from 'react'
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView, ActivityIndicator } from 'react-native'
import { Redirect, router, useLocalSearchParams } from 'expo-router'
import { api } from '../../src/api'
import { Category, Task } from '../../src/types'
import { useAuth } from '../../src/AuthContext'
import { useToast } from '../../src/ToastContext'
import { Colors, PriorityColors, CategoryColors } from '../../src/theme'

const PRIORITIES = [
  { key: 'baixa', label: 'Baixa' },
  { key: 'media', label: 'Média' },
  { key: 'alta', label: 'Alta' },
]

export default function TaskForm() {
  const { token } = useAuth()
  const { id } = useLocalSearchParams<{ id: string }>()
  const isNew = id === 'new'
  const { showToast } = useToast()

  if (!token) return <Redirect href="/(auth)/login" />

  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('media')
  const [dueDate, setDueDate] = useState('')
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined)

  useEffect(() => {
    api.listCategories().then(setCategories).catch(() => {})
    if (!isNew && id) {
      api.getTask(Number(id))
        .then((task) => {
          setTitle(task.title)
          setDescription(task.description || '')
          setPriority(task.priority)
          setDueDate(task.due_date ? task.due_date.slice(0, 10) : '')
          setCategoryId(task.category_id ?? undefined)
        })
        .catch(() => showToast('Erro ao carregar tarefa', 'error'))
        .finally(() => setLoading(false))
    }
  }, [id])

  async function handleSave() {
    if (!title.trim()) {
      showToast('O título é obrigatório', 'error')
      return
    }
    setSaving(true)
    const payload: any = { title: title.trim() }
    if (description.trim()) payload.description = description.trim()
    payload.priority = priority
    if (dueDate.trim()) payload.due_date = dueDate.trim()
    payload.category_id = categoryId ?? null

    try {
      if (isNew) {
        await api.createTask(payload)
        showToast('Tarefa criada', 'success')
      } else {
        await api.updateTask(Number(id), payload)
        showToast('Tarefa atualizada', 'success')
      }
      router.back()
    } catch (e: any) {
      showToast(e.message || 'Erro ao salvar', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Título *</Text>
      <TextInput
        style={styles.input}
        placeholder="Título da tarefa"
        placeholderTextColor={Colors.light.textSecondary}
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Descrição (opcional)"
        placeholderTextColor={Colors.light.textSecondary}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
      />

      <Text style={styles.label}>Prioridade</Text>
      <View style={styles.priorityRow}>
        {PRIORITIES.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={[
              styles.priorityBtn,
              { borderColor: PriorityColors[p.key as keyof typeof PriorityColors] },
              priority === p.key && { backgroundColor: PriorityColors[p.key as keyof typeof PriorityColors] + '20' },
            ]}
            onPress={() => setPriority(p.key)}
          >
            <Text style={[styles.priorityBtnText, { color: PriorityColors[p.key as keyof typeof PriorityColors] }]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Data de Vencimento</Text>
      <TextInput
        style={styles.input}
        placeholder="AAAA-MM-DD (opcional)"
        placeholderTextColor={Colors.light.textSecondary}
        value={dueDate}
        onChangeText={setDueDate}
      />

      <Text style={styles.label}>Categoria</Text>
      <View style={styles.categoryRow}>
        <TouchableOpacity
          style={[styles.categoryChip, categoryId === undefined && styles.categoryChipActive]}
          onPress={() => setCategoryId(undefined)}
        >
          <Text style={[styles.categoryChipText, categoryId === undefined && styles.categoryChipTextActive]}>
            Sem categoria
          </Text>
        </TouchableOpacity>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryChip,
              categoryId === cat.id && styles.categoryChipActive,
              categoryId === cat.id && { borderColor: cat.color },
            ]}
            onPress={() => setCategoryId(cat.id)}
          >
            <View style={[styles.catDot, { backgroundColor: cat.color }]} />
            <Text style={[styles.categoryChipText, categoryId === cat.id && styles.categoryChipTextActive]}>
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveBtnText}>{isNew ? 'Criar Tarefa' : 'Salvar Alterações'}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { padding: 20, gap: 8, paddingBottom: 40 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.light.background },
  label: { fontSize: 14, fontWeight: '600', color: Colors.light.text, marginTop: 8 },
  input: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: Colors.light.text,
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  priorityRow: { flexDirection: 'row', gap: 10 },
  priorityBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  priorityBtnText: { fontSize: 14, fontWeight: '600' },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    gap: 6,
  },
  categoryChipActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primary + '10',
  },
  categoryChipText: { fontSize: 13, color: Colors.light.textSecondary },
  categoryChipTextActive: { color: Colors.light.primary, fontWeight: '600' },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  saveBtn: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
})
