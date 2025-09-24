import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen
        name="signUpPage"
        options={{
          headerShown: true,
          title: "Create Account",
          headerBackTitle: "Back",
          headerTintColor: "#000",
        }}
      />
      <Stack.Screen
        name="loginPage"
        options={{
          headerShown: true,
          title: "Login",
          headerBackTitle: "Back",
          headerTintColor: "#000",
        }}
      />
    </Stack>
  );
}