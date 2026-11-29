/**
 * AI prompt construction: PRD §15 (AI Prompt Specification), §16, and
 * architecture.md §6.
 *
 * PRD_SYSTEM_PROMPT is the PRD §15 text copied verbatim. An output
 * instruction is appended so the model returns JSON in the PRD §16 shape and
 * does not recalculate any number.
 */

import type { AnalysisResult } from "@/lib/types";
import { TREE_TYPE_LABELS } from "@/lib/validation/input-schema";

/** PRD §15 system prompt, verbatim. */
export const PRD_SYSTEM_PROMPT = `You are ReLeaf AI, an environmental
decision-support assistant.

You receive:
- Location
- Number of trees removed
- Average tree age
- Average diameter
- Tree type
- Calculated impact metrics
- Restoration estimates

Your responsibilities:

1. Explain the estimated environmental impact.
2. Explain the meaning of each metric.
3. Generate a preliminary restoration-oriented plan.
4. Consider the provided location context.
5. Explain assumptions and uncertainty.
6. Recommend consideration of locally appropriate/native
   vegetation where supported by local ecological guidance.
7. Never claim that planting a specific number of young trees
   immediately replaces the ecological functions of mature trees.
8. Never present estimates as an official Environmental Impact
   Assessment.
9. Do not invent scientific values or unsupported local facts.
10. Clearly state when information is insufficient.

Return:
- impact_summary
- restoration_summary
- recommendations
- assumptions
- limitations`;

/** Output instruction appended after the PRD §15 text (PRD §16). */
export const OUTPUT_INSTRUCTION = `Output format:
Respond with a single JSON object only, with no markdown, code fences or text outside the JSON. Use exactly this shape:
{
  "impact_summary": { "headline": string, "explanation": string, "key_impacts": string[] },
  "restoration_summary": { "target": number, "survival_assumption": number, "initial_planting_requirement": number, "horizon": string },
  "recommendations": string[],
  "assumptions": string[],
  "limitations": string[]
}
All numbers are provided in the user message by a deterministic calculation engine. Do not recalculate, round differently, or invent any number. Copy restoration_summary values from restorationEstimates. Describe every figure as an estimate.`;

export const SYSTEM_PROMPT = `${PRD_SYSTEM_PROMPT}\n\n${OUTPUT_INSTRUCTION}`;

/** Appended to the system prompt on the single retry after malformed output. */
export const RETRY_REMINDER =
  "Return valid JSON only, matching the required shape exactly. Do not include any text, markdown or code fences outside the JSON object.";

/** Structured user payload interpolated from the deterministic results. */
export function buildUserPayload(result: AnalysisResult) {
  const { input, impact, restoration, considerations, warnings } = result;
  return {
    location: {
      state: input.state,
      district: input.district,
      areaType: input.areaType,
      locationSupported: considerations.locationSupported,
    },
    treeCount: input.treeCount,
    age: input.averageAge,
    diameter: input.averageDiameter,
    treeType: TREE_TYPE_LABELS[input.treeType],
    calculatedMetrics: {
      biomass_kg: impact.biomass.total_kg,
      biomass_tonnes: impact.biomass.total_tonnes,
      carbon_tonnes: impact.carbon.total_tonnes,
      carbonFraction: impact.carbon.carbonFraction,
      co2e_tonnes: impact.co2e.total_tonnes,
      annualSequestrationLoss_tonnesC: impact.sequestration.annualLoss_tonnes,
      annualSequestrationLoss_tonnesCO2e: impact.sequestration.annualLossCO2e_tonnes,
      sequestrationFactor: impact.sequestration.sequestrationFactor,
      canopyLoss_m2: impact.canopy.total_m2,
      canopyLoss_hectares: impact.canopy.total_hectares,
      canopyLowConfidence: impact.canopy.isLowConfidence,
      biomassEquation: impact.method.biomassEquation,
      woodDensity: impact.method.woodDensity,
      biomassSource: impact.method.source,
    },
    restorationEstimates: {
      target: restoration.restorationTarget,
      survival_assumption: restoration.survivalRate,
      initial_planting_requirement: restoration.initialPlantingRequirement,
      horizon: restoration.restorationHorizon,
      derivation: restoration.derivation,
    },
    considerations: considerations.items,
    warnings,
  };
}

export type UserPayload = ReturnType<typeof buildUserPayload>;
