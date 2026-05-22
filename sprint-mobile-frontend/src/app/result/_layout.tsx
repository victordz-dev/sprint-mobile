import { Stack } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';

export default function ResultLayout() {
  const { theme } = useTheme();

  return (
    <Stack screenOptions={{
      headerStyle: { backgroundColor: theme.colors.surface },
      headerTintColor: theme.colors.text,
      contentStyle: { backgroundColor: theme.colors.background }
    }} />
  );
}
