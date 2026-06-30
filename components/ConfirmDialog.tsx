import { Alert } from 'react-native';

export function confirmDialog(title: string, message: string, onConfirm: () => void, confirmText = 'Confirm') {
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);
}
