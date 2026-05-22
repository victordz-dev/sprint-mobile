import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, Alert, Image, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { CustomButton } from '../../components/ui/CustomButton';

export default function SettingsScreen() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [profileImage, setProfileImage] = useState<string | null>(null);

  useEffect(() => {
    const loadProfileImage = async () => {
      const key = `@app_profile_img_${user?.email || 'default'}`;
      const img = await AsyncStorage.getItem(key);
      if (img) setProfileImage(img);
    };
    loadProfileImage();
  }, [user?.email]);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permissão Recusada', 'Você precisa permitir o acesso à galeria para mudar a foto.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setProfileImage(uri);
      const key = `@app_profile_img_${user?.email || 'default'}`;
      await AsyncStorage.setItem(key, uri);
    }
  };

  const handleClearHistory = async () => {
    Alert.alert(
      'Limpar Histórico',
      'Tem certeza que deseja limpar todo o histórico de buscas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Limpar', 
          style: 'destructive',
          onPress: async () => {
            try {
              const historyKey = `@app_history_${user?.email || 'default'}`;
              await AsyncStorage.removeItem(historyKey);
              Alert.alert('Sucesso', 'Histórico limpo com sucesso.');
            } catch (error) {
              console.error('Erro ao limpar histórico:', error);
              Alert.alert('Erro', 'Não foi possível limpar o histórico.');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      
      <View style={styles.profileHeader}>
        <TouchableOpacity onPress={pickImage}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.profileImage} />
          ) : (
            <View style={[styles.profileImagePlaceholder, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.profileInitial}>{user?.name?.charAt(0).toUpperCase() || 'U'}</Text>
            </View>
          )}
          <View style={styles.editIconBadge}>
            <Text style={styles.editIconText}>✎</Text>
          </View>
        </TouchableOpacity>
        <Text style={[styles.profileName, { color: theme.colors.text }]}>{user?.name || 'Usuário'}</Text>
        <Text style={[styles.profileEmail, { color: theme.colors.textSecondary }]}>{user?.email || ''}</Text>
      </View>

      <View style={[styles.section, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.text }]}>Modo Escuro</Text>
          <Switch
            value={theme.type === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
          />
        </View>
        <View style={[styles.row, { borderTopWidth: 1, borderTopColor: theme.colors.border }]}>
          <Text style={[styles.label, { color: theme.colors.text }]}>Limpar Histórico</Text>
          <CustomButton
            title="Limpar"
            onPress={handleClearHistory}
            style={{ backgroundColor: theme.colors.error, minWidth: 100, paddingVertical: 8 }}
            textStyle={{ color: '#FFF' }}
          />
        </View>
      </View>

      <CustomButton
        title="Sair do Sistema"
        onPress={logout}
        style={{ backgroundColor: theme.colors.error }}
        textStyle={{ color: '#FFF' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 40,
    color: '#FFF',
    fontWeight: 'bold',
  },
  editIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#000',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  editIconText: {
    color: '#FFF',
    fontSize: 14,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
  },
  profileEmail: {
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
});
