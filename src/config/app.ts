export const appConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "Embedded Onboarding Systems",
  dataProvider: process.env.DATA_PROVIDER ?? "mock"
} as const;

