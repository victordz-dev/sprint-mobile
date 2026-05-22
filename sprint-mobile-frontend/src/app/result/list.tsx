import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { VehicleResponse, HistoryItem } from '../../types/vehicle';
import { api } from '../../services/api';
import { CustomButton } from '../../components/ui/CustomButton';

const fetchVehicles = async (brand: string, model: string, version: string, equipments?: string): Promise<VehicleResponse[]> => {
  const payload = { brand, model, version, ...(equipments ? { equipments } : {}) };
  const response = await api.post<VehicleResponse[]>('/api/vehicles/compare', payload);
  return response.data;
};

export default function ResultListScreen() {
  const params = useLocalSearchParams<{ brand: string; model: string; version: string; equipments?: string }>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const [selected, setSelected] = useState<VehicleResponse[]>([]);

  const { data, isLoading, isError } = useQuery<VehicleResponse[]>({
    queryKey: ['vehicles', params],
    queryFn: () => fetchVehicles(params.brand || '', params.model || '', params.version || '', params.equipments),
  });

  const toggleSelection = (vehicle: VehicleResponse) => {
    const isSelected = selected.some(v => v.brand === vehicle.brand && v.model === vehicle.model && v.version === vehicle.version);
    if (isSelected) {
      setSelected(selected.filter(v => !(v.brand === vehicle.brand && v.model === vehicle.model && v.version === vehicle.version)));
    } else {
      if (selected.length < 2) {
        setSelected([...selected, vehicle]);
      }
    }
  };

  const handleAction = () => {
    if (selected.length === 1) {
      const v = selected[0];
      const historyKey = `@app_history_${user?.email || 'default'}`;
      const itemData: HistoryItem = {
        type: 'vehicle',
        id: `${v.brand}-${v.model}`,
        brand: v.brand,
        model: v.model,
        version: v.version || '',
      };
      
      AsyncStorage.getItem(historyKey).then(historyStr => {
        const history: HistoryItem[] = historyStr ? JSON.parse(historyStr) : [];
        const filtered = history.filter(item => 
          !(item.type === 'vehicle' && 
            item.brand === itemData.brand && 
            item.model === itemData.model && 
            item.version === itemData.version)
        );
        filtered.unshift(itemData);
        AsyncStorage.setItem(historyKey, JSON.stringify(filtered.slice(0, 10)));
      }).catch(err => console.error(err));

      router.push({
        pathname: '/result/[id]',
        params: { id: `${v.brand}-${v.model}`, brand: v.brand, model: v.model, version: v.version || '' }
      });
    } else if (selected.length === 2) {
      const historyKey = `@app_history_${user?.email || 'default'}`;
      const itemData: HistoryItem = {
        type: 'comparison',
        v1Brand: selected[0].brand,
        v1Model: selected[0].model,
        v1Version: selected[0].version || '',
        v2Brand: selected[1].brand,
        v2Model: selected[1].model,
        v2Version: selected[1].version || ''
      };

      AsyncStorage.getItem(historyKey).then(historyStr => {
        const history: HistoryItem[] = historyStr ? JSON.parse(historyStr) : [];
        const filtered = history.filter(item => 
          !(item.type === 'comparison' && 
            ((item.v1Brand === itemData.v1Brand && item.v1Model === itemData.v1Model && item.v1Version === itemData.v1Version &&
              item.v2Brand === itemData.v2Brand && item.v2Model === itemData.v2Model && item.v2Version === itemData.v2Version) ||
             (item.v1Brand === itemData.v2Brand && item.v1Model === itemData.v2Model && item.v1Version === itemData.v2Version &&
              item.v2Brand === itemData.v1Brand && item.v2Model === itemData.v1Model && item.v2Version === itemData.v1Version)))
        );
        filtered.unshift(itemData);
        AsyncStorage.setItem(historyKey, JSON.stringify(filtered.slice(0, 10)));
      }).catch(err => console.error(err));

      router.push({
        pathname: '/result/compare',
        params: { 
          v1Brand: selected[0].brand, v1Model: selected[0].model, v1Version: selected[0].version || '',
          v2Brand: selected[1].brand, v2Model: selected[1].model, v2Version: selected[1].version || ''
        }
      });
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ color: theme.colors.text, marginTop: 12 }}>Buscando veículos...</Text>
      </View>
    );
  }

  if (isError || !data) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.error }}>Erro ao carregar os dados.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ title: 'Resultados da Busca' }} />
      
      <FlatList
        data={data}
        contentContainerStyle={styles.list}
        keyExtractor={(item, index) => `${item.brand}-${item.model}-${item.version}-${index}`}
        renderItem={({ item }) => {
          const isSelected = selected.some(v => v.brand === item.brand && v.model === item.model && v.version === item.version);
          return (
            <TouchableOpacity
              style={[
                styles.card,
                { backgroundColor: theme.colors.surface, borderColor: isSelected ? theme.colors.primary : theme.colors.border },
                isSelected && { borderWidth: 2 }
              ]}
              onPress={() => toggleSelection(item)}
            >
              <Text style={[styles.title, { color: theme.colors.text }]}>{item.brand} {item.model}</Text>
              <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>{item.version}</Text>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: theme.colors.text }]}>Nenhum veículo encontrado.</Text>
        }
      />

      {selected.length > 0 && (
        <View style={[styles.footer, { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border }]}>
          <CustomButton
            title={selected.length === 1 ? 'Visualizar Ficha Técnica' : 'Comparar Lado a Lado'}
            onPress={handleAction}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, gap: 12, paddingBottom: 100 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1 },
  title: { fontSize: 18, fontWeight: 'bold' },
  subtitle: { fontSize: 14, marginTop: 4 },
  emptyText: { textAlign: 'center', marginTop: 40, fontSize: 16 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, borderTopWidth: 1 }
});
