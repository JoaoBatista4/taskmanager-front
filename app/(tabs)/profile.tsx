import { useState } from 'react'
import { StyleSheet, Text, View, TouchableOpacity, Modal } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../src/AuthContext'
import { useToast } from '../../src/ToastContext'
import { Colors } from '../../src/theme'

export default function Profile() {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const [showConfirm, setShowConfirm] = useState(false)

  async function handleLogout() {
    await logout()
    showToast('Sessão encerrada', 'info')
    router.replace('/(auth)/login')
  }

  const firstLetter = user?.name?.charAt(0)?.toUpperCase() || '?'
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('pt-BR')
    : '---'

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{firstLetter}</Text>
      </View>
      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <View style={styles.infoBox}>
        <Ionicons name="calendar-outline" size={18} color={Colors.light.primary} />
        <Text style={styles.infoText}>Membro desde {memberSince}</Text>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={() => setShowConfirm(true)}>
        <Ionicons name="log-out-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.logoutBtnText}>Sair</Text>
      </TouchableOpacity>

      <Modal visible={showConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Sair da conta?</Text>
            <Text style={styles.modalMsg}>Tem certeza que deseja sair?</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowConfirm(false)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={() => { setShowConfirm(false); handleLogout() }}>
                <Text style={styles.confirmBtnText}>Sair</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background, alignItems: 'center', padding: 24, paddingTop: 60 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: '#fff' },
  name: { fontSize: 22, fontWeight: '700', color: Colors.light.text },
  email: { fontSize: 14, color: Colors.light.textSecondary, marginTop: 4, marginBottom: 24 },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    gap: 10,
    width: '100%',
    marginBottom: 32,
  },
  infoText: { fontSize: 14, color: Colors.light.text },
  logoutBtn: {
    flexDirection: 'row',
    backgroundColor: Colors.light.error,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  logoutBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContent: {
    backgroundColor: Colors.light.card,
    borderRadius: 20,
    padding: 24,
    width: '80%',
    gap: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text, textAlign: 'center' },
  modalMsg: { fontSize: 14, color: Colors.light.textSecondary, textAlign: 'center' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: Colors.light.inputBg,
    alignItems: 'center',
  },
  cancelBtnText: { color: Colors.light.textSecondary, fontSize: 15, fontWeight: '600' },
  confirmBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: Colors.light.error,
    alignItems: 'center',
  },
  confirmBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
})
