import { Stack } from 'expo-router';
import { UserProvider } from './contexts/UserContext';

export default function RootLayout() {
  return (
    <UserProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen
          name="(pages)/signUpPage"
          options={{
            headerShown: true,
            title: "Create Account",
            headerBackTitle: "Back",
            headerTintColor: "#000",
          }}
        />
        <Stack.Screen
          name="(pages)/loginPage"
          options={{
            headerShown: true,
            title: "Login",
            headerBackTitle: "Back",
            headerTintColor: "#000",
          }}
        />
        <Stack.Screen
          name="(pages)/ChatListScreen"
          options={{
            headerShown: true,
            title: "Chats",
            headerBackTitle: "Back",
            headerTintColor: "#000",
          }}
        />
        <Stack.Screen
          name="(pages)/ChatScreen"
          options={{
            headerShown: true,
            title: "Chat",
            headerBackTitle: "Back",
            headerTintColor: "#000",
          }}
        />
      </Stack>
    </UserProvider>
  );
}