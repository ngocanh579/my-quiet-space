import { CapacitorConfig } from "@capacitor/cli";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables from .env in the root directory
dotenv.config({ path: path.resolve(__dirname, ".env") });

const appUrl = process.env.APP_URL || "https://my-quiet-space.lovable.app";

console.log(`[Capacitor Config] Loading app from remote URL: ${appUrl}`);

const config: CapacitorConfig = {
  appId: "com.myquietspace.app",
  appName: "Quiet",
  webDir: "dist",
  server: {
    url: appUrl,
    cleartext: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: "#16140f",
      androidScaleType: "CENTER",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
  },
};

export default config;
