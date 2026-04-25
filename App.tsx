import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameScreen } from './screens/GameScreen';
import { ItemSelectScreen } from './screens/ItemSelectScreen';

type Screen = 'game' | 'itemSelect';

export default function App() {
  const [screen, setScreen] = useState<Screen>('game');

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#0A0A0F" />
      {screen === 'game' ? (
        <GameScreen onOpenItemSelect={() => setScreen('itemSelect')} />
      ) : (
        <ItemSelectScreen onBack={() => setScreen('game')} />
      )}
    </SafeAreaProvider>
  );
}
