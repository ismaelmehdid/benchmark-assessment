import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);

  async function openCamera() {
    const answer = permission?.granted ? permission : await requestPermission();
    if (answer.granted) setCameraOpen(true);
  }

  async function takePhoto() {
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.5 });
    if (photo) {
      setPhotoUri(photo.uri);
      setCameraOpen(false);
    }
  }

  if (cameraOpen) {
    return (
      <View style={styles.cameraScreen}>
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} />
        <SafeAreaView style={styles.cameraControls} edges={['bottom']}>
          <Button label="Close" onPress={() => setCameraOpen(false)} />
          <Pressable accessibilityLabel="Take photo" onPress={takePhoto} style={styles.shutter} />
          <Button label="Flip" onPress={() => setFacing(facing === 'back' ? 'front' : 'back')} />
        </SafeAreaView>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hello, Sir!</Text>
      <Text style={styles.status}>Camera access: {statusLabel(permission)}</Text>
      {photoUri && <Image source={{ uri: photoUri }} style={styles.photo} />}
      <Button label={photoUri ? 'Take another photo' : 'Open camera'} onPress={openCamera} />
      {permission && !permission.granted && !permission.canAskAgain && (
        <Text style={styles.hint}>Turn on the camera for Expo Go in the iPhone's Settings.</Text>
      )}
      <StatusBar style="auto" />
    </View>
  );
}

function statusLabel(permission: ReturnType<typeof useCameraPermissions>[0]) {
  if (!permission) return 'checking…';
  if (permission.granted) return 'granted ✅';
  return permission.canAskAgain ? 'not asked yet' : 'denied ❌';
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 32,
    fontWeight: '600',
  },
  status: {
    fontSize: 16,
    color: '#555',
  },
  hint: {
    fontSize: 14,
    color: '#b00020',
    textAlign: 'center',
  },
  photo: {
    width: 240,
    height: 320,
    borderRadius: 12,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: '#208AEF',
  },
  pressed: {
    opacity: 0.7,
  },
  buttonLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cameraScreen: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraControls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 24,
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: '#fff',
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
});
