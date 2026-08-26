import 'react-native-gesture-handler';
import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { PaperProvider } from 'react-native-paper';

import { store, persistor } from './store';
import THEME from './config/theme';
import ErrorBoundary from './components/ErrorBoundary';

import OnboardingScreen from './screens/OnboardingScreen';
import LanguageSelectScreen from './screens/LanguageSelectScreen';
import HomeScreen from './screens/HomeScreen';
import DiseaseScreen from './screens/DiseaseScreen';
import SymptomCheckerScreen from './screens/SymptomCheckerScreen';
import CameraScreen from './screens/CameraScreen';
import ResultScreen from './screens/ResultScreen';
import NearbyHealthCentresScreen from './screens/NearbyHealthCentresScreen';
import EducationScreen from './screens/EducationScreen';
import ArticleScreen from './screens/ArticleScreen';
import HealthRecordsScreen from './screens/HealthRecordsScreen';
import SettingsScreen from './screens/SettingsScreen';
import EmergencyScreen from './screens/EmergencyScreen';
import PdfViewerScreen from './screens/PdfViewerScreen';
import ASHALoginScreen from './screens/asha/ASHALoginScreen';
import ASHADashboardScreen from './screens/asha/ASHADashboardScreen';
import ASHAPatientListScreen from './screens/asha/ASHAPatientListScreen';
import ASHAReportsScreen from './screens/asha/ASHAReportsScreen';

const Stack = createStackNavigator();

function AppNavigator() {
  const state = store.getState();
  const initial =
    !state.auth.hasSeenOnboarding
      ? 'Onboarding'
      : state.language.code === 'en' && !state.auth.hasSeenOnboarding
      ? 'Onboarding'
      : 'Home';

  return (
    <Stack.Navigator
      initialRouteName={state.auth.hasSeenOnboarding ? 'Home' : 'Onboarding'}
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="LanguageSelect" component={LanguageSelectScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Disease" component={DiseaseScreen} />
      <Stack.Screen name="SymptomChecker" component={SymptomCheckerScreen} />
      <Stack.Screen name="Camera" component={CameraScreen} />
      <Stack.Screen name="Result" component={ResultScreen} />
      <Stack.Screen name="Nearby" component={NearbyHealthCentresScreen} />
      <Stack.Screen name="Education" component={EducationScreen} />
      <Stack.Screen name="Article" component={ArticleScreen} />
      <Stack.Screen name="Records" component={HealthRecordsScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Emergency" component={EmergencyScreen} />
      <Stack.Screen name="PdfViewer" component={PdfViewerScreen} />
      <Stack.Screen name="ASHALogin" component={ASHALoginScreen} />
      <Stack.Screen name="ASHADashboard" component={ASHADashboardScreen} />
      <Stack.Screen name="ASHAPatients" component={ASHAPatientListScreen} />
      <Stack.Screen name="ASHAReports" component={ASHAReportsScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <PaperProvider theme={THEME}>
            <NavigationContainer>
              <AppNavigator />
            </NavigationContainer>
          </PaperProvider>
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  );
}
