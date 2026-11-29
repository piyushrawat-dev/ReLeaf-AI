/**
 * Location-aware considerations: PRD §13, §18.
 * Contextual planning notes only. Never names specific species, because the
 * MVP has no authoritative local ecological data (PRD §13 limitation).
 */

import type { AreaType, LocationConsiderations, TreeInput } from "@/lib/types";
import { INDIAN_STATES } from "@/lib/data/indian-states";
import { UNSUPPORTED_LOCATION_MESSAGE } from "./constants";

const AREA_CONSIDERATIONS: Record<AreaType, string> = {
  urban:
    "Urban context: consider water availability, soil compaction, space for root growth, and maintenance access for planted saplings.",
  rural:
    "Rural context: consider protection from grazing, community involvement, and access to water during the establishment years.",
  mixed:
    "Mixed urban and rural context: plan site preparation, watering and protection separately for built-up and open areas.",
};

/** True when the state matches a supported Indian state or union territory. */
export function isSupportedState(state: string): boolean {
  const normalized = state.trim().toLowerCase();
  return INDIAN_STATES.some((s) => s.toLowerCase() === normalized);
}

export function buildConsiderations(input: TreeInput): LocationConsiderations {
  const locationSupported = isSupportedState(input.state);
  const district = input.district.trim();
  const state = input.state.trim();

  const items: string[] = [];

  if (locationSupported) {
    items.push(
      `For ${district}, ${state}: confirm restoration-site suitability, soil and water conditions with local forestry or ecological guidance.`,
    );
  } else {
    items.push(UNSUPPORTED_LOCATION_MESSAGE);
  }

  items.push(AREA_CONSIDERATIONS[input.areaType]);
  items.push(
    "Consider locally appropriate and native species, and confirm suitable species with local ecological guidance before planting.",
  );
  items.push("Monitor planted trees for the first 2–3 years and replace losses to meet survival targets.");

  return { items, locationSupported };
}
