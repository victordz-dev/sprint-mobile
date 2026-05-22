import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '../../hooks/useTheme';
import { VehicleResponse, SpecificationCategory, SpecificationItem } from '../../types/vehicle';
import { LoadingScreen } from '../../components/ui/LoadingScreen';
import { ErrorFeedback } from '../../components/ui/ErrorFeedback';

import { api } from '../../services/api';

const fetchVehicle = async (brand: string, model: string, version: string, equipments?: string): Promise<VehicleResponse> => {
  const payload = { brand, model, version, ...(equipments ? { equipments } : {}) };
  const response = await api.post<VehicleResponse[]>('/api/vehicles/compare', payload);
  return response.data[0];
};

export default function ResultScreen() {
  const { id, brand, model, version, equipments } = useLocalSearchParams<{
    id: string; brand: string; model: string; version: string; equipments?: string;
  }>();
  
  const { theme } = useTheme();
  const [isExporting, setIsExporting] = React.useState(false);

  const { data, isLoading, isError, refetch } = useQuery<VehicleResponse>({
    queryKey: ['vehicle', id],
    queryFn: () => fetchVehicle(brand || '', model || '', version || '', equipments),
  });

  if (isLoading) {
    return <LoadingScreen message={`Buscando especificações do ${model}...`} />;
  }

  if (isError) {
    return <ErrorFeedback message="Ocorreu um erro ao carregar as especificações." onRetry={refetch} />;
  }

  const exportToPDF = async () => {
    if (!data) return;
    try {
      setIsExporting(true);

      const rowsHTML = data.specifications.map(cat => {
        const catHeader = `<tr style="background-color: #f3f4f6;"><td colspan="2" style="font-weight: bold; padding: 8px;">${cat.categoryName}</td></tr>`;
        const items = cat.items.map(item => `<tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${item.label}</td><td style="padding: 8px; text-align: right; border-bottom: 1px solid #e5e7eb;">${item.value || 'vazio / não disponível'}</td></tr>`).join('');
        return catHeader + items;
      }).join('');

      const html = `
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
            <style>
              body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #333; }
              h1 { color: #1f2937; margin-bottom: 4px; }
              p { color: #6b7280; margin-top: 0; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            </style>
          </head>
          <body>
            <h1>Ficha Técnica - ${data.brand} ${data.model}</h1>
            <p>Versão: ${data.version}</p>
            ${equipments ? `<p>Extras: ${equipments}</p>` : ''}
            <table>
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
          dialogTitle: `Exportar Ficha - ${data.model}`,
          UTI: 'com.adobe.pdf'
        });
      } else {
        Alert.alert('Erro', 'O compartilhamento não está disponível neste dispositivo.');
      }
    } catch (error) {
      console.error('Erro ao exportar PDF:', error);
      Alert.alert('Erro', 'Não foi possível gerar o PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const renderItem = ({ item }: { item: SpecificationItem }) => {
    const isUnavailable = !item.value || item.value.toLowerCase().includes('vazio') || item.value.toLowerCase().includes('não disponível');

    return (
      <View style={[styles.itemContainer, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.itemLabel, { color: theme.colors.textSecondary }]}>{item.label}</Text>
        <Text style={[
          styles.itemValue, 
          { color: isUnavailable ? theme.colors.error : theme.colors.text },
          isUnavailable && { fontStyle: 'italic' }
        ]}>
          {item.value || 'vazio / não disponível'}
        </Text>
      </View>
    );
  };

  const renderCategory = ({ item }: { item: SpecificationCategory }) => (
    <View style={[styles.categoryContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={[styles.categoryHeader, { backgroundColor: theme.colors.primary }]}>
        <Text style={styles.categoryTitle}>{item.categoryName}</Text>
      </View>
      <View style={styles.categoryItems}>
        {item.items.map((spec, index) => (
          <React.Fragment key={index}>
            {renderItem({ item: spec })}
          </React.Fragment>
        ))}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ 
        title: `${data?.brand} ${data?.model}`,
        headerRight: () => (
          <TouchableOpacity 
            onPress={exportToPDF} 
            disabled={isExporting}
          >
            <Ionicons 
              name={isExporting ? "hourglass-outline" : "download-outline"} 
              size={24} 
              color={theme.colors.primary} 
            />
          </TouchableOpacity>
        )
      }} />
      
      <View style={styles.header}>
        <Text style={[styles.versionTitle, { color: theme.colors.text }]}>Versão: {data?.version || version}</Text>
        {equipments ? (
          <Text style={[styles.equipments, { color: theme.colors.textSecondary }]}>Extras: {equipments}</Text>
        ) : null}
      </View>

      <FlatList
        data={data?.specifications}
        keyExtractor={(item) => item.categoryName}
        renderItem={renderCategory}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  versionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  equipments: {
    fontSize: 14,
    marginTop: 4,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 40,
    gap: 20,
  },
  categoryContainer: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  categoryHeader: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  categoryTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  categoryItems: {
    paddingHorizontal: 16,
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  itemLabel: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  itemValue: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
});
