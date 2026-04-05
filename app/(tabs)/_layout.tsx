import React from 'react';
import { Tabs, usePathname } from 'expo-router';
import { View, Text, StyleSheet, Platform, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius } from '../../src/theme';

type TabName = 'index' | 'exercises' | 'progress' | 'tips' | 'settings';

const TAB_CONFIG: {
  name: TabName;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}[] = [
    { name: 'index', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
    { name: 'exercises', label: 'Exercises', icon: 'eye-outline', activeIcon: 'eye' },
    { name: 'progress', label: 'Progress', icon: 'analytics-outline', activeIcon: 'analytics' },
    { name: 'tips', label: 'Tips', icon: 'bulb-outline', activeIcon: 'bulb' },
    { name: 'settings', label: 'Settings', icon: 'settings-outline', activeIcon: 'settings' },
  ];

function isTabFocused(pathname: string, tabName: TabName): boolean {
  if (tabName === 'index') {
    return pathname === '/' || pathname === '/(tabs)';
  }

  return pathname.startsWith(`/${tabName}`);
}

function TabItem({
  label,
  icon,
  focused,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  focused: boolean;
}) {
  return (
    <View style={[styles.tabItem, focused && styles.tabItemActive]}>
      <Ionicons name={icon} size={21} color={focused ? Colors.primary : Colors.secondary} />
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}

export default function TabsLayout() {
  const pathname = usePathname();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      {TAB_CONFIG.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            tabBarButton: (props) => {
              const { onPress, onLongPress, accessibilityState } = props;
              const focused = isTabFocused(pathname, tab.name);

              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={accessibilityState}
                  onPress={onPress}
                  onLongPress={onLongPress}
                  style={({ pressed }) => [styles.tabBtn, pressed && styles.tabBtnPressed]}
                >
                  <TabItem
                    label={tab.label}
                    icon={focused ? tab.activeIcon : tab.icon}
                    focused={focused}
                  />
                </Pressable>
              );
            },
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: Platform.OS === 'ios' ? 94 : 78,
    backgroundColor: Colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: `${Colors.outlineVariant}22`,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 7,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    paddingHorizontal: 6,
    shadowColor: Colors.onSurface,
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  tabBtnPressed: {
    opacity: 0.85,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 64,
    paddingHorizontal: 10,
    paddingTop: 7,
    paddingBottom: 6,
    borderRadius: Radius.full,
    gap: 3,
  },
  tabItemActive: {
    minWidth: 80,
    paddingHorizontal: 12,
    backgroundColor: '#C2E7C6',
    borderWidth: 1,
    borderColor: '#B4DDBA',
  },
  tabLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10.5,
    color: Colors.secondary,
    lineHeight: 14,
  },
  tabLabelActive: {
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
  },
});
