// import { Stack } from "expo-router";

// export default function Layout() {
//   return (
//     <Stack
//       screenOptions={{
//         headerShown: false
//       }}
//     />
//   );
// }

// app/_layout.tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack />
    </GestureHandlerRootView>
  );
}