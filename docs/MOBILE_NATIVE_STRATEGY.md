# KrishiMitra Native Mobile Strategy & Expo Architecture Proposal

This document outlines the blueprint and architecture for porting **KrishiMitra** from a Next.js Web PWA to a native mobile application using **Expo (React Native)** and **Expo Router**.

---

## 1. Directory & Route Structure (Expo Router)

Expo Router mirrors the Next.js App Router structure. We recommend the following layout inside `/app`:

```
app/
├── _layout.tsx                     # Global App Theme Provider & Bootstrapper
├── (tabs)/                         # Tabs layout (iOS NativeTabs / Android Bottom Navigation)
│   ├── _layout.tsx                 # Instantiates <NativeTabs /> trigger views
│   ├── index.tsx                   # Main Dashboard screen
│   ├── weather.tsx                 # Weather Panel
│   ├── assistant.tsx               # AI Assistant voice/chat center
│   ├── mandi.tsx                   # Mandi Rates & price tracker
│   └── diary.tsx                   # Farm Ledger & Diary
├── (modals)/                       # Form sheet and fullscreen modal screens
│   ├── scan.tsx                    # Camera view for disease detection
│   ├── profit-calc.tsx             # Interactive Profit Calculator
│   └── documents.tsx               # Secure document vault upload
└── auth/                           # Authentication route group
    ├── login.tsx                   # Phone input
    └── otp.tsx                     # 6-Digit verification code
```

---

## 2. Library Preferences & Mapping

To preserve performance and match platform-native aesthetics, we map our Next.js web dependencies to their Expo Native equivalents:

| Web Dependency | Native Mobile Equivalent (Expo SDK) | Why |
| :--- | :--- | :--- |
| `framer-motion` | `react-native-reanimated` | Native UI thread layout transitions & gestures |
| `lucide-react` | `expo-image` with `source="sf:name"` | Implements native iOS SF Symbols dynamically |
| `recharts` | `react-native-wagmi-charts` / `react-native-svg` | Fast, hardware-accelerated inline sparklines |
| standard scroll | `ScrollView` with `contentInsetAdjustmentBehavior="automatic"` | Handles native safe-area header collapse |
| `axios` | `fetch` (native) / `expo-network` | Leverages platform-native HTTP layers |

---

## 3. Core Native Implementation Patterns

### A. Shared Semantic Colors (`theme/colors.ts`)
Using the `Color` API from `expo-router` maps directly to iOS UIKit semantic colors and Android Material Design variables dynamically:

```typescript
import { Platform } from "react-native";
import { Color } from "expo-router";

export const colors = {
  background: Platform.select({
    ios: Color.ios.systemGroupedBackground,
    android: Color.android.dynamic.surface,
    default: "#0A0F0D",
  })!,
  primary: "#10B981", // Emerald accent stays consistent
  cardBackground: Platform.select({
    ios: Color.ios.secondarySystemGroupedBackground,
    android: Color.android.dynamic.surfaceVariant,
    default: "#0F1510",
  })!,
  label: Platform.select({
    ios: Color.ios.label,
    android: Color.android.dynamic.onSurface,
    default: "#F0EDE8",
  })!,
};
```

### B. Haptics for Farmer Interactions
Integrating `expo-haptics` to confirm transactions, alert thresholds, and form validation status increases tactile feedback:

```typescript
import * as Haptics from 'expo-haptics';

export function triggerFeedback(type: 'success' | 'warning' | 'error') {
  if (process.env.EXPO_OS === 'ios') {
    switch(type) {
      case 'success':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'warning':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
      case 'error':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
    }
  }
}
```

### C. Native Camera & Scanners
For AI disease detection, rather than using standard HTML input selectors, use `expo-camera` directly inside a FormSheet:

```tsx
import { CameraView, useCameraPermissions } from 'expo-camera';
import { View, Text, Button } from 'react-native';

export default function CameraModal() {
  const [permission, requestPermission] = useCameraPermissions();

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ textAlign: 'center', marginBottom: 10 }}>Camera permission is required</Text>
        <Button onPress={requestPermission} title="Grant Permission" />
      </View>
    );
  }

  return (
    <CameraView style={{ flex: 1 }} facing="back">
      {/* Target scanning reticle and UI buttons overlay */}
    </CameraView>
  );
}
```

---

## 4. Run & Deployment Guidelines
- **Development**: Always prototype with **Expo Go** first (`npx expo start`) to verify routing, gestures, and layout constraints before building native code.
- **Custom Client Builds**: Only run `npx expo run:ios` or `npx expo run:android` when linking custom local modules or integrating native target extensions (e.g. HomeScreen widgets).
