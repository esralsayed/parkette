import { AppColors, AppFonts } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export type FormMessageValue = { text: string; ok?: boolean } | null;

// Message shown inside a form. Use this instead of Alert.alert, which does nothing on the web.
export default function FormMessage({ message }: { message: FormMessageValue }) {
  if (!message) return null;
  return (
    <View accessibilityRole="alert" style={[styles.box, message.ok && styles.ok]}>
      <Text style={[styles.text, message.ok && styles.okText]}>{message.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'stretch',
    marginBottom: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderRadius: 8,
    borderColor: '#c0392b',
    backgroundColor: '#fff',
  },
  text: {
    fontFamily: AppFonts.body.fontFamily,
    fontSize: 18,
    textAlign: 'center',
    color: '#c0392b',
  },
  ok: { borderColor: AppColors.blue },
  okText: { color: AppColors.blue },
});
