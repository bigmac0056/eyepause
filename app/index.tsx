import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { SettingsService } from '../src/services/SettingsService';

export default function Index() {
  const [destination, setDestination] = useState<string | null>(null);

  useEffect(() => {
    SettingsService.load().then((settings) => {
      setDestination(settings.onboardingComplete ? '/(tabs)' : '/onboarding');
    });
  }, []);

  if (!destination) return null;
  return <Redirect href={destination as any} />;
}
