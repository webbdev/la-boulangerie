import { homePage } from "./homePage";
import { menuCategory } from "./menuCategory";
import { review } from "./review";
import { siteSettings } from "./siteSettings";

export const schemaTypes = [siteSettings, homePage, menuCategory, review];

/** Document types edited as a single document (no "create new"). */
export const SINGLETONS = ["siteSettings", "homePage"];
