/**
 * linkedin-ads-mcp-server: an open-source MCP server for the LinkedIn Marketing API.
 * Copyright 2026 GetMCPAds. https://www.getmcpads.com
 * SPDX-License-Identifier: Apache-2.0
 *
 * Targeting facets and the campaign targetingCriteria object.
 */
import { z } from "zod";
import { LinkedInMcpError } from "../../core/errors.js";

export const FACET_PREFIX = "urn:li:adTargetingFacet:";

/** Facets LinkedIn only answers with the adTargetingFacet finder: typeahead is refused or empty on them. */
export const LISTED_FACETS = new Set([
  "jobFunctions",
  "staffCountRanges",
  "interfaceLocales",
  "seniorities",
  "ageRanges",
  "genders",
  "yearsOfExperienceRanges",
  "memberBehaviors",
  "buyerGroups",
  "companyCategory",
  "growthRate",
  "revenue",
]);

/** A facet written as a name (jobFunctions) or a URN, returned as the URN LinkedIn stores. */
export function targetingFacetUrn(value: string): string {
  const urn = value.startsWith(FACET_PREFIX) ? value : `${FACET_PREFIX}${value}`;
  if (!/^urn:li:adTargetingFacet:[A-Za-z]+$/.test(urn)) throw new LinkedInMcpError(`"${value}" is not a LinkedIn targeting facet.`, 400);
  return urn;
}

// Range entities carry their bounds in the ID: urn:li:staffCountRange:(11,50), urn:li:ageRange:(25,34).
const targetingUrn = z.string().regex(/^urn:li:[A-Za-z]+:([A-Za-z0-9_-]+|\(\d+,\d+\))$/);
const facetKey = z.string().regex(/^(urn:li:adTargetingFacet:)?[A-Za-z]+$/, "Use a facet name such as locations, or its urn:li:adTargetingFacet URN.");
const facetGroup = z.record(facetKey, z.array(targetingUrn).min(1).max(200));

export const targetingSchema = z
  .object({
    include: z.object({ and: z.array(z.object({ or: facetGroup }).strict()).min(1).max(15) }).strict(),
    exclude: z.object({ or: facetGroup }).strict().optional(),
  })
  .strict()
  .describe(
    "Native LinkedIn targeting criteria with facet keys and entity URNs, such as " +
      '{ include: { and: [ { or: { "urn:li:adTargetingFacet:locations": ["urn:li:geo:105015875"] } } ] } }. ' +
      "Facet keys may be written as names (locations, staffCountRanges); range URNs such as urn:li:staffCountRange:(11,50) are accepted. Use linkedin_find_targeting first.",
  );

type Group = Record<string, string[]>;
export type Targeting = { include: { and: { or: Group }[] }; exclude?: { or: Group } };

/** Stores every facet key as its URN, the form LinkedIn keeps. */
export function normalizeTargeting(value: Targeting): Targeting {
  const group = (g: Group): Group => {
    const out: Group = {};
    for (const [facet, values] of Object.entries(g)) {
      const urn = targetingFacetUrn(facet);
      out[urn] = [...(out[urn] ?? []), ...values];
    }
    return out;
  };
  return {
    include: { and: value.include.and.map((clause) => ({ or: group(clause.or) })) },
    ...(value.exclude ? { exclude: { or: group(value.exclude.or) } } : {}),
  };
}
