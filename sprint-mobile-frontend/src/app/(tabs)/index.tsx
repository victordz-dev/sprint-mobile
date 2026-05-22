import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { HistoryItem } from '../../types/vehicle';

export default function HomeScreen() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();
  
  const [recentSearches, setRecentSearches] = useState<HistoryItem[]>([]);
  const [totalSearches, setTotalSearches] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const loadHistory = async () => {
        try {
          const historyKey = `@app_history_${user?.email || 'default'}`;
          const stored = await AsyncStorage.getItem(historyKey);
          if (stored) {
            const parsed: HistoryItem[] = JSON.parse(stored);
            setTotalSearches(parsed.length);
            
            setRecentSearches(parsed.slice(0, 2));
          } else {
            setTotalSearches(0);
            setRecentSearches([]);
          }
        } catch (error) {
          console.error('Erro ao carregar histórico na Home', error);
        }
      };
      loadHistory();
    }, [user?.email])
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      
      {}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.greeting, { color: theme.colors.primary }]}>
          Olá, {user?.name || 'Usuário'}!
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.text }]}>
          Bem-vindo ao sistema de Inteligência Competitiva.
        </Text>
        <View style={[styles.statsContainer, { backgroundColor: theme.colors.background }]}>
          <Ionicons name="stats-chart" size={20} color={theme.colors.primary} />
          <Text style={[styles.statsText, { color: theme.colors.text }]}>
            Você já realizou {totalSearches} buscas
          </Text>
        </View>
      </View>

      {}
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Acesso Rápido</Text>
      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          onPress={() => router.push('/search')}
        >
          <Ionicons name="search" size={24} color={theme.colors.primary} />
          <Text style={[styles.actionText, { color: theme.colors.text }]}>Nova Busca</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          onPress={() => router.push('/history')}
        >
          <Ionicons name="time" size={24} color={theme.colors.primary} />
          <Text style={[styles.actionText, { color: theme.colors.text }]}>Histórico</Text>
        </TouchableOpacity>
      </View>

      {}
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Veículo em Destaque</Text>
      <TouchableOpacity 
        style={[styles.highlightCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        onPress={() => router.push({
          pathname: '/result/[id]',
          params: { id: 'Ford-Ranger', brand: 'Ford', model: 'Ranger', version: 'Raptor' }
        })}
      >
        <View style={styles.highlightHeader}>
          <View>
            <Text style={[styles.highlightTitle, { color: theme.colors.primary }]}>Ford Ranger Raptor</Text>
            <Text style={[styles.highlightSubtitle, { color: theme.colors.textSecondary }]}>Alta Performance</Text>
          </View>
          <Ionicons name="star" size={24} color="#F59E0B" />
        </View>
        <Text style={[styles.highlightDesc, { color: theme.colors.text }]}>
          A picape mais rápida e poderosa já vendida no Brasil. Conheça as especificações e veja como ela domina a categoria.
        </Text>
      </TouchableOpacity>

      {}
      {recentSearches.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Buscas Recentes</Text>
          {recentSearches.map((item, index) => {
            const itemType = item.type || 'search';
            let title = '';
            let subtitle = '';

            if (itemType === 'search') {
              const parts = [];
              if (item.brand) parts.push(item.brand);
              if (item.model) parts.push(item.model);
              title = parts.length > 0 ? `Busca: ${parts.join(' ')}` : 'Busca Geral';

              const subParts = [];
              if (item.version) subParts.push(`Versão: ${item.version}`);
              if (item.equipments) subParts.push(`Extras: ${item.equipments}`);
              subtitle = subParts.length > 0 ? subParts.join(' | ') : 'Todos os veículos';
            } else if (itemType === 'vehicle') {
              title = `Ficha: ${item.brand} ${item.model}`;
              subtitle = item.version || 'Sem versão';
            } else if (itemType === 'comparison') {
              title = 'Comparação';
              subtitle = `${item.v1Brand} ${item.v1Model} vs ${item.v2Brand} ${item.v2Model}`;
            }

            return (
              <TouchableOpacity 
                key={index}
                style={[styles.recentCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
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
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={[styles.recentTitle, { color: theme.colors.text }]} numberOfLines={1}>
                    {title}
                  </Text>
                  <Text style={[styles.recentSubtitle, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                    {subtitle}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.colors.primary} />
              </TouchableOpacity>
            );
          })}
        </>
      )}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  statsText: {
    fontSize: 14,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  highlightCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  highlightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  highlightTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  highlightSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  highlightDesc: {
    fontSize: 14,
    lineHeight: 20,
  },
  recentCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  recentSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
});
