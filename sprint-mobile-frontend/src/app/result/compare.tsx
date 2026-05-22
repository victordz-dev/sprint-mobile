import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '../../hooks/useTheme';
import { VehicleResponse, SpecificationCategory } from '../../types/vehicle';
import { api } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const fetchVehicle = async (brand: string, model: string, version: string): Promise<VehicleResponse | null> => {
  const payload = { brand, model, version };
  const response = await api.post<VehicleResponse[]>('/api/vehicles/compare', payload);
  return response.data[0] || null;
};

export default function CompareScreen() {
  const params = useLocalSearchParams<{ 
    v1Brand: string; v1Model: string; v1Version: string;
    v2Brand: string; v2Model: string; v2Version: string;
  }>();

  const { theme } = useTheme();
  const [isExporting, setIsExporting] = useState(false);

  const { data, isLoading, isError } = useQuery<{v1: VehicleResponse | null, v2: VehicleResponse | null}>({
    queryKey: ['compare', params],
    queryFn: async () => {
      const [v1, v2] = await Promise.all([
        fetchVehicle(params.v1Brand || '', params.v1Model || '', params.v1Version || ''),
        fetchVehicle(params.v2Brand || '', params.v2Model || '', params.v2Version || '')
      ]);
      return { v1, v2 };
    }
  });

  const exportToPDF = async () => {
    if (!data?.v1 || !data?.v2) return;
    try {
      setIsExporting(true);

      const mergedCategories = mergeSpecifications(data.v1.specifications, data.v2.specifications);

      const rowsHTML = mergedCategories.map(cat => {
        const catHeader = `<tr style="background-color: #f3f4f6;"><td colspan="3" style="font-weight: bold; padding: 8px; text-align: center;">${cat.categoryName}</td></tr>`;
        const items = cat.items.map(item => {
          const isV1Unavailable = !item.v1Value || item.v1Value.toLowerCase().includes('vazio') || item.v1Value.toLowerCase().includes('não disponível');
          const isV2Unavailable = !item.v2Value || item.v2Value.toLowerCase().includes('vazio') || item.v2Value.toLowerCase().includes('não disponível');
          
          const v1Style = isV1Unavailable ? 'color: #dc2626; font-style: italic; background-color: #fef2f2;' : '';
          const v2Style = isV2Unavailable ? 'color: #dc2626; font-style: italic; background-color: #fef2f2;' : '';

          return `
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: 500;">${item.label}</td>
              <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center; ${v1Style}">${item.v1Value || 'vazio / não disponível'}</td>
              <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center; ${v2Style}">${item.v2Value || 'vazio / não disponível'}</td>
            </tr>
          `;
        }).join('');
        return catHeader + items;
      }).join('');

      const html = `
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
            <style>
              body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #333; }
              h1 { color: #1f2937; margin-bottom: 4px; text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th { background-color: #e5e7eb; padding: 12px; border-bottom: 2px solid #d1d5db; }
            </style>
          </head>
          <body>
            <h1>Comparação Lado a Lado</h1>
            <table>
              <thead>
                <tr>
                  <th style="width: 33%;">Atributo Técnico</th>
                  <th style="width: 33%;">${data.v1.brand} ${data.v1.model}</th>
                  <th style="width: 33%;">${data.v2.brand} ${data.v2.model}</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHTML}
              </tbody>
            </table>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      const isSharingAvailable = await Sharing.isAvailableAsync();
      
      if (isSharingAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Exportar Comparação',
          UTI: 'com.adobe.pdf'
        });
      } else {
        Alert.alert('Erro', 'Compartilhamento indisponível.');
      }
    } catch (error) {
      console.error('Erro ao exportar PDF', error);
      Alert.alert('Erro', 'Não foi possível gerar PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const mergeSpecifications = (v1Specs: SpecificationCategory[], v2Specs: SpecificationCategory[]) => {
    const mergedMap = new Map<string, { categoryName: string, items: Map<string, { label: string, v1Value?: string, v2Value?: string }> }>();
    
    v1Specs.forEach(cat => {
      const catMap = new Map();
      cat.items.forEach(item => {
        catMap.set(item.label, { label: item.label, v1Value: item.value });
      });
      mergedMap.set(cat.categoryName, { categoryName: cat.categoryName, items: catMap });
    });

    v2Specs.forEach(cat => {
      if (!mergedMap.has(cat.categoryName)) {
        mergedMap.set(cat.categoryName, { categoryName: cat.categoryName, items: new Map() });
      }
      const existingCat = mergedMap.get(cat.categoryName)!;
      cat.items.forEach(item => {
        if (existingCat.items.has(item.label)) {
          existingCat.items.get(item.label)!.v2Value = item.value;
        } else {
          existingCat.items.set(item.label, { label: item.label, v2Value: item.value });
        }
      });
    });

    return Array.from(mergedMap.values()).map(cat => ({
      categoryName: cat.categoryName,
      items: Array.from(cat.items.values())
    }));
  };

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ color: theme.colors.text, marginTop: 12 }}>Preparando comparação...</Text>
      </View>
    );
  }

  if (isError || !data?.v1 || !data?.v2) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.error }}>Erro ao carregar dados de comparação.</Text>
      </View>
    );
  }

  const merged = mergeSpecifications(data.v1.specifications, data.v2.specifications);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ 
        title: 'Comparativo',
        headerRight: () => (
          <TouchableOpacity onPress={exportToPDF} disabled={isExporting} style={{ marginRight: 16 }}>
            <Ionicons name={isExporting ? "hourglass-outline" : "download-outline"} size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        )
      }} />

      <View style={[styles.headerRow, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <View style={styles.col1}><Text style={[styles.headerText, { color: theme.colors.textSecondary }]}>Atributo Técnico</Text></View>
        <View style={styles.col2}><Text style={[styles.headerText, { color: theme.colors.text, textAlign: 'center' }]} numberOfLines={2}>{data.v1.brand} {data.v1.model}</Text></View>
        <View style={styles.col3}><Text style={[styles.headerText, { color: theme.colors.text, textAlign: 'center' }]} numberOfLines={2}>{data.v2.brand} {data.v2.model}</Text></View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {merged.map((cat, idx) => (
          <View key={idx} style={[styles.categoryContainer, { borderColor: theme.colors.border }]}>
            <View style={[styles.categoryHeader, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.categoryTitle}>{cat.categoryName}</Text>
            </View>
            
            {cat.items.map((item, itemIdx) => {
              const isV1Missing = !item.v1Value || item.v1Value.toLowerCase().includes('vazio') || item.v1Value.toLowerCase().includes('não disponível');
              const isV2Missing = !item.v2Value || item.v2Value.toLowerCase().includes('vazio') || item.v2Value.toLowerCase().includes('não disponível');

              const getV1Style = () => isV1Missing ? { backgroundColor: theme.colors.error + '10', borderWidth: 1, borderColor: theme.colors.error + '40' } : {};
              const getV2Style = () => isV2Missing ? { backgroundColor: theme.colors.error + '10', borderWidth: 1, borderColor: theme.colors.error + '40' } : {};

              return (
                <View key={itemIdx} style={[styles.row, { borderBottomColor: theme.colors.border }]}>
                  <View style={styles.col1}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{item.label}</Text>
                  </View>
                  <View style={[styles.col2, styles.valueContainer, getV1Style()]}>
                    <Text style={[styles.value, { color: isV1Missing ? theme.colors.error : theme.colors.text }, isV1Missing && { fontStyle: 'italic' }]}>
                      {item.v1Value || 'vazio / não disponível'}
                    </Text>
                  </View>
                  <View style={[styles.col3, styles.valueContainer, getV2Style()]}>
                    <Text style={[styles.value, { color: isV2Missing ? theme.colors.error : theme.colors.text }, isV2Missing && { fontStyle: 'italic' }]}>
                      {item.v2Value || 'vazio / não disponível'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { flexDirection: 'row', padding: 12, borderBottomWidth: 1, alignItems: 'center' },
  headerText: { fontWeight: 'bold', fontSize: 14 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 12, paddingBottom: 40 },
  categoryContainer: { borderWidth: 1, borderRadius: 8, marginBottom: 16, overflow: 'hidden' },
  categoryHeader: { padding: 10, alignItems: 'center' },
  categoryTitle: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  row: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, alignItems: 'stretch' },
  col1: { flex: 1.2, padding: 10, borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: '#ccc', justifyContent: 'center' },
  col2: { flex: 1, padding: 10, borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: '#ccc', justifyContent: 'center', alignItems: 'center' },
  col3: { flex: 1, padding: 10, justifyContent: 'center', alignItems: 'center' },
  valueContainer: { margin: 2, borderRadius: 4 },
  label: { fontSize: 13, fontWeight: '600' },
  value: { fontSize: 13, textAlign: 'center' },
});
