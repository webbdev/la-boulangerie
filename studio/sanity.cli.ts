import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? "your-project-id",
    dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  },
  // Lets `npm run deploy` publish the Studio to https://<studioHost>.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST,
  // Set after the first deploy so later deploys don't ask which Studio to update
  deployment: { appId: process.env.SANITY_STUDIO_APP_ID || undefined },
});
