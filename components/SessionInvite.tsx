import { useSessionInvite } from '@/app/community/services/useSessionInvites';
import { AppColors, AppFonts } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// "Sam invited you to play!" card, shown over whichever page the child is on.
export default function SessionInvite({ userId }: { userId: string | null }) {
  const { invite, join, decline } = useSessionInvite(userId);
  if (!invite) return null;

  const host = invite.host?.name || invite.host?.username || 'A friend';

  return (
    <View style={styles.wrap}>
      <View style={styles.card} accessibilityRole="alert">
        <Text style={styles.text}>{host} invited you to play!</Text>
        <View style={styles.buttons}>
          <TouchableOpacity style={[styles.btn, styles.join]} onPress={join}>
            <Text style={[styles.btnText, { color: AppColors.lilac }]}>Join</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={decline}>
            <Text style={styles.btnText}>Not now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // only the card takes touches; the page around it stays usable
  wrap: {
    position: 'absolute',
    top: 84,
    left: 12,
    right: 12,
    alignItems: 'center',
    zIndex: 2000,
    elevation: 2000,
    pointerEvents: 'box-none',
  },
  card: {
    maxWidth: 420,
    paddingVertical: 14,
    paddingHorizontal: 24,
    gap: 12,
    alignItems: 'center',
    backgroundColor: AppColors.lilac,
    borderWidth: 3,
    borderColor: AppColors.blue,
    borderRadius: 14,
    shadowColor: AppColors.blue,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  text: {
    fontFamily: AppFonts.body.fontFamily,
    fontSize: 26,
    color: AppColors.blue,
    textAlign: 'center',
  },
  buttons: { flexDirection: 'row', gap: 12 },
  btn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderWidth: 3,
    borderColor: AppColors.blue,
    borderRadius: 8,
  },
  join: { backgroundColor: AppColors.blue },
  btnText: { fontFamily: AppFonts.body.fontFamily, fontSize: 22, color: AppColors.blue },
});
