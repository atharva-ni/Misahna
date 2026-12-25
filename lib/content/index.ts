import "server-only";
import { cache } from "react";
import { isShopifyConfigured, storefront } from "../shopify/client";
import { demoHome, demoSettings } from "./demo";
import { HOME_QUERY, SETTINGS_QUERY, parseHome, parseSettings, type HomeResponse, type SettingsResponse } from "./shopify";
import type { Section, SiteSettings } from "./types";

const REVALIDATE = 60;
const TAGS = ["content"];

/** Shopify entry handle of the home page (type home_page). */
const HOME_HANDLE = "home";

/**
 * The home page sections. Until the entry exists in Shopify (or when it has
 * no usable sections) the starter sections are shown.
 */
export const getHomeSections = cache(async (): Promise<Section[]> => {
  if (!isShopifyConfigured) return demoHome;
  try {
    const data = await storefront<HomeResponse>(
      HOME_QUERY,
      { handle: HOME_HANDLE },
      { revalidate: REVALIDATE, tags: TAGS },
    );
    const sections = parseHome(data);
    return sections?.length ? sections : demoHome;
  } catch (e) {
    console.error("Home sections:", e);
    return demoHome;
  }
});

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!isShopifyConfigured) return demoSettings;
  try {
    const data = await storefront<SettingsResponse>(SETTINGS_QUERY, {}, { revalidate: REVALIDATE, tags: TAGS });
    return parseSettings(data) ?? demoSettings;
  } catch {
    return demoSettings;
  }
});
