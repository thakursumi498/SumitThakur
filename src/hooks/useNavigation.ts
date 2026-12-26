"use client";

import { useNavigationContext } from "@/components/navigation/NavigationProvider";
import type { NavigationContextValue } from "@/types/navigation";

export function useNavigation(): NavigationContextValue {
  return useNavigationContext();
}
