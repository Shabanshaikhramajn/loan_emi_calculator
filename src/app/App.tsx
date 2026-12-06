import { useState } from "react";
import { createContainer, type AppContainer } from "./container";
import { AppLayout } from "./layout/AppLayout";
import { AppProviders } from "./providers/AppProviders";

interface AppProps {
  /** Optional pre-built container — tests inject one backed by in-memory storage. */
  container?: AppContainer;
}

/** Root component: builds the dependency container once, then renders providers + layout. */
export function App({ container }: AppProps) {
  const [appContainer] = useState(() => container ?? createContainer());

  return (
    <AppProviders container={appContainer}>
      <AppLayout />
    </AppProviders>
  );
}
