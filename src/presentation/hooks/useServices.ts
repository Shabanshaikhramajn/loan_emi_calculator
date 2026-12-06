import { useContext } from "react";
import { ServiceContext } from "../context/serviceContext";
import type { Services } from "../context/serviceContext";

export function useServices(): Services {
  const ctx = useContext(ServiceContext);
  if (!ctx) {
    throw new Error("useServices must be used within a ServiceProvider");
  }
  return ctx;
}
