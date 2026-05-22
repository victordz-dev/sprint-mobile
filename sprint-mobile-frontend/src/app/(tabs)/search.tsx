import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { CustomInput } from '../../components/ui/CustomInput';
import { CustomButton } from '../../components/ui/CustomButton';
import { VehicleSearchParams, HistoryItem } from '../../types/vehicle';

const PREDEFINED_EQUIPMENTS = [
  'SYNC 4',
  'Câmera 360',
  'Painel Digital',
  'Piloto Automático Adaptativo',
  'Frenagem autônoma',
  'Android Auto',
  'CarPlay',
  'Tração 4x4',
  'Motor V8',
  'Fox Live Valve',
  'Amortecedores KYB',
  'Uconnect 5'
];

export default function SearchScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [version, setVersion] = useState('');
  const [selectedEquipments, setSelectedEquipments] = useState<string[]>([]);
  const [customEquipment, setCustomEquipment] = useState('');
  const [errors, setErrors] = useState<Partial<VehicleSearchParams>>({});

  const toggleEquipment = (term: string) => {
    setSelectedEquipments(prev => 
      prev.includes(term) ? prev.filter(t => t !== term) : [...prev, term]
    );
  };

  const handleSearch = () => {
    const allEquips = [...selectedEquipments];
    if (customEquipment.trim()) {
      allEquips.push(customEquipment.trim());
    }
    const equipmentsValue = allEquips.join(', ');

    const searchData: HistoryItem = { type: 'search', brand, model, version, equipments: equipmentsValue };
    const historyKey = `@app_history_${user?.email || 'default'}`;
    
    AsyncStorage.getItem(historyKey).then(historyStr => {
      const history: HistoryItem[] = historyStr ? JSON.parse(historyStr) : [];
      
      if (brand || model || version) {
        const filtered = history.filter(item => 
          !(item.type === 'search' && 
            item.brand === brand && 
            item.model === model && 
            item.version === version && 
            item.equipments === equipmentsValue)
        );
        filtered.unshift(searchData);
        AsyncStorage.setItem(historyKey, JSON.stringify(filtered.slice(0, 10)));
      }
    }).catch(err => console.error(err));

    router.push({
      pathname: '/result/list',
      params: { brand, model, version, equipments: equipmentsValue }
    });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.formContainer}>
        <CustomInput
          label="Marca"
          placeholder="Ex: Ford"
          value={brand}
          onChangeText={(text) => { setBrand(text); setErrors(prev => ({ ...prev, brand: undefined })); }}
          errorMessage={errors.brand}
        />
        <CustomInput
          label="Modelo"
          placeholder="Ex: Ranger"
          value={model}
          onChangeText={(text) => { setModel(text); setErrors(prev => ({ ...prev, model: undefined })); }}
          errorMessage={errors.model}
        />
        <CustomInput
          label="Versão"
          placeholder="Ex: Raptor 3.0 V6"
          value={version}
          onChangeText={(text) => { setVersion(text); setErrors(prev => ({ ...prev, version: undefined })); }}
          errorMessage={errors.version}
        />
        
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Equipamentos e Tecnologia (Opcional)
          </Text>
          <View style={styles.chipsContainer}>
            {PREDEFINED_EQUIPMENTS.map(item => {
              const isSelected = selectedEquipments.includes(item);
              return (
                <TouchableOpacity
                  key={item}
                  activeOpacity={0.7}
                  onPress={() => toggleEquipment(item)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.surface,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                    }
                  ]}
                >
                  {isSelected && (
                    <Ionicons name="checkmark" size={14} color="#FFFFFF" style={styles.chipIcon} />
                  )}
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: isSelected ? '#FFFFFF' : theme.colors.textSecondary,
                        fontWeight: isSelected ? '600' : '400',
                      }
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <CustomInput
          label="Outro Equipamento"
          placeholder="Ex: Teto Solar, Rodas 20"
          value={customEquipment}
          onChangeText={setCustomEquipment}
        />
        
        <CustomButton
          title="Buscar Especificações"
          onPress={handleSearch}
          style={styles.button}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formContainer: {
    padding: 24,
    gap: 8,
  },
  sectionContainer: {
    marginTop: 12,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipIcon: {
    marginRight: 4,
  },
  chipText: {
    fontSize: 14,
  },
  button: {
    marginTop: 20,
    marginBottom: 40,
  },
});
