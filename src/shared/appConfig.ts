export type AppConfig = {
  durationSec: number;
  fontSize: number;
  httpPort: number;
  forceColor: boolean;
  forcedColor: string;
};

export const DEFAULT_CONFIG: AppConfig = {
  durationSec: 3,
  fontSize: 32,
  httpPort: 3001,
  forceColor: false,
  forcedColor: "#ffffff",
};

export function isAppConfig(value: unknown): value is AppConfig {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record["durationSec"] === "number" &&
    typeof record["fontSize"] === "number" &&
    typeof record["httpPort"] === "number" &&
    typeof record["forceColor"] === "boolean" &&
    typeof record["forcedColor"] === "string"
  );
}
