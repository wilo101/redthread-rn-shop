import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Text, View} from 'react-native';
import {registerRootComponent} from 'expo';
import {useFonts} from 'expo-font';
import App from './App';
import {openExpoStorage} from './src/db.expo';
import {C} from './src/theme';

const fonts = {
  Archivo_400: require('./assets/fonts/Archivo_400.ttf'),
  Archivo_500: require('./assets/fonts/Archivo_500.ttf'),
  Archivo_600: require('./assets/fonts/Archivo_600.ttf'),
  Archivo_700: require('./assets/fonts/Archivo_700.ttf'),
  Syne_700Bold: require('./assets/fonts/Syne_700Bold.ttf'),
  Syne_800ExtraBold: require('./assets/fonts/Syne_800ExtraBold.ttf'),
};

function ExpoApp() {
  const [fontsLoaded, fontError] = useFonts(fonts);
  const [{storage, storageError}, setStorage] = useState({});
  useEffect(() => {
    try {
      setStorage({storage: openExpoStorage()});
    } catch (error) {
      setStorage({storageError: error});
    }
  }, []);

  const error = storageError || fontError;
  if (!error && storage && fontsLoaded) return <App storage={storage} />;
  return (
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: C.cream}}>
      {error
        ? <Text accessibilityRole="alert" style={{color: C.ink, textAlign: 'center'}}>Redthread couldn't load local storage or its fonts. Close the app and try again.</Text>
        : <ActivityIndicator color={C.red} accessibilityLabel="Loading Redthread" />}
    </View>
  );
}

registerRootComponent(ExpoApp);
