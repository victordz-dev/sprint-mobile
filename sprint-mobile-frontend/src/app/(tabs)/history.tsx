import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { HistoryItem } from '../../types/vehicle';
import { Ionicons } from '@expo/vector-icons';

export default function HistoryScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      const loadHistory = async () => {
        try {
          const historyKey = `@app_history_${user?.email || 'default'}`;
          const stored = await AsyncStorage.getItem(historyKey);
          if (stored) {
            setHistory(JSON.parse(stored));
          } else {
            setHistory([]);
          }
        } catch (error) {
          console.error('Erro ao carregar histórico', error);
        }
      };
      loadHistory();
    }, [user?.email])
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={history}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: theme.colors.textSecondary }]}>Nenhum histórico encontrado.</Text>
        }
        renderItem={({ item }) => {
          const itemType = item.type || 'search';
          let iconName: 'search-outline' | 'car-outline' | 'swap-horizontal-outline' = 'search-outline';
          let title = '';
          let subtitle = '';

          if (itemType === 'search') {
            iconName = 'search-outline';
            const parts = [];
            if (item.brand) parts.push(item.brand);
            if (item.model) parts.push(item.model);
            title = parts.length > 0 ? `Busca: ${parts.join(' ')}` : 'Busca Geral';

            const subParts = [];
            if (item.version) subParts.push(`Versão: ${item.version}`);
            if (item.equipments) subParts.push(`Extras: ${item.equipments}`);
            subtitle = subParts.length > 0 ? subParts.join(' | ') : 'Todos os veículos';
          } else if (itemType === 'vehicle') {
            iconName = 'car-outline';
            title = `Ficha: ${item.brand} ${item.model}`;
            subtitle = item.version || 'Sem versão';
          } else if (itemType === 'comparison') {
            iconName = 'swap-horizontal-outline';
            title = 'Comparação';
            subtitle = `${item.v1Brand} ${item.v1Model} vs ${item.v2Brand} ${item.v2Model}`;
          }

          return (
            <TouchableOpacity 
              style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
              onPress={() => {
                if (itemType === 'search') {
                  router.push({
                    pathname: '/result/list',
                    params: {
                      brand: item.brand || '',
                      model: item.model || '',
                      version: item.version || '',
                      equipments: item.equipments || ''
                    }
                  });
                } else if (itemType === 'vehicle') {
                  router.push({
                    pathname: '/result/[id]',
                    params: {
                      id: item.id || `${item.brand}-${item.model}`,
                      brand: item.brand || '',
                      model: item.model || '',
                      version: item.version || ''
                    }
                  });
                } else if (itemType === 'comparison') {
                  router.push({
                    pathname: '/result/compare',
                    params: {
                      v1Brand: item.v1Brand || '',
                      v1Model: item.v1Model || '',
                      v1Version: item.v1Version || '',
                      v2Brand: item.v2Brand || '',
                      v2Model: item.v2Model || '',
                      v2Version: item.v2Version || ''
                    }
                  });
                }
              }}
            >
              <View style={styles.cardContent}>
                <Ionicons name={iconName} size={24} color={theme.colors.primary} style={styles.cardIcon} />
                <View style={styles.textContainer}>
                  <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={1}>
                    {title}
                  </Text>
                  <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                    {subtitle}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.primary} />
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  cardIcon: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
});
