import { useCallback, useState } from 'react'
import { StyleSheet, Text, TextInput, View, FlatList, TouchableOpacity, Modal, ActivityIndicator, RefreshControl } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { api } from '../../src/api'
import { Category } from '../../src/types'
import { useToast } from '../../src/ToastContext'
import { Colors, CategoryColors } from '../../src/theme'

const emptyCategory = { name: '', color: '#6366f1' }

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [form, setForm] = useState<{ name: string; color: string }>(emptyCategory)
  const { showToast } = useToast()

  async function fetchCategories() {
    try {
      const data = await api.listCategories()
      setCategories(data)
    } catch {
      showToast('Erro ao carregar categorias', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useFocusEffect(
    useCallback(() => { fetchCategories() }, [])
  )

  function openCreate() {
    setEditing(null)
    setForm(emptyCategory)
    setModalOpen(true)
  }

  function openEdit(cat: Category) {
    setEditing(cat)
    setForm({ name: cat.name, color: cat.color })
    setModalOpen(true)
  }

  async function handleSave() {
    if (!form.name.trim()) {
      showToast('Nome é obrigatório', 'error')
      return
    }
    try {
      if (editing) {
        const updated = await api.updateCategory(editing.id, form)
        setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
        showToast('Categoria atualizada', 'success')
      } else {
        const created = await api.createCategory(form)
        setCategories((prev) => [...prev, created])
        showToast('Categoria criada', 'success')
      }
      setModalOpen(false)
    } catch (e: any) {
      showToast(e.message || 'Erro ao salvar', 'error')
    }
  }

  async function handleDelete(cat: Category) {
    try {
      await api.deleteCategory(cat.id)
      setCategories((prev) => prev.filter((c) => c.id !== cat.id))
      showToast('Categoria excluída', 'success')
    } catch {
      showToast('Erro ao excluir', 'error')
    }
  }

  function renderItem({ item }: { item: Category }) {
    return (
      <TouchableOpacity style={styles.catItem} onPress={() => openEdit(item)} activeOpacity={0.7}>
        <View style={[styles.colorDot, { backgroundColor: item.color }]} />
        <Text style={styles.catName}>{item.name}</Text>
        <TouchableOpacity onPress={() => handleDelete(item)} style={styles.catDelete}>
          <Ionicons name="trash-outline" size={18} color={Colors.light.error} />
        </TouchableOpacity>
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Categorias</Text>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.light.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchCategories() }} />}
          ListEmptyComponent={<Text style={styles.empty}>Nenhuma categoria criada</Text>}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={openCreate} activeOpacity={0.8}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editing ? 'Editar Categoria' : 'Nova Categoria'}</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Nome da categoria"
              placeholderTextColor={Colors.light.textSecondary}
              value={form.name}
              onChangeText={(text) => setForm((prev) => ({ ...prev, name: text }))}
            />
            <Text style={styles.colorLabel}>Cor</Text>
            <View style={styles.colorRow}>
              {CategoryColors.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: color },
                    form.color === color && styles.colorSwatchSelected,
                  ]}
                  onPress={() => setForm((prev) => ({ ...prev, color }))}
                />
              ))}
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalOpen(false)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background, padding: 20 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.light.text, marginTop: 8, marginBottom: 16 },
  list: { paddingBottom: 80 },
  catItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  colorDot: { width: 16, height: 16, borderRadius: 8, marginRight: 12 },
  catName: { flex: 1, fontSize: 16, color: Colors.light.text, fontWeight: '500' },
  catDelete: { padding: 4 },
  empty: { textAlign: 'center', color: Colors.light.textSecondary, marginTop: 40 },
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContent: {
    backgroundColor: Colors.light.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text, textAlign: 'center' },
  modalInput: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: Colors.light.text,
  },
  colorLabel: { fontSize: 14, fontWeight: '600', color: Colors.light.text },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorSwatch: { width: 36, height: 36, borderRadius: 18 },
  colorSwatchSelected: { borderWidth: 3, borderColor: Colors.light.text },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: Colors.light.inputBg,
    alignItems: 'center',
  },
  cancelBtnText: { color: Colors.light.textSecondary, fontSize: 16, fontWeight: '600' },
  saveBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
})
