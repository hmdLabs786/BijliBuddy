import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.bijlibuddy.app",
  appName: "Bijli Buddy",
  webDir: "out",
  server: {
    androidScheme: "https",
  },
};

export default config;
