/** Where the Papr app lives (login, settings, the Claude connector). Safe to import from client components. */
export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://app.paprnow.in").replace(/\/+$/, "");
export const APP_HOST = new URL(APP_URL).host;
