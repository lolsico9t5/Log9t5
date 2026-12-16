import { fileURLToPath } from "node:url";
import vinext from "vinext";
import { defineConfig } from "vite";
import hostingConfig from "./.openai/hosting.json" with { type: "json" };
import { readExecutionProfile } from "./scripts/execution-profile.mjs";
import { configureToolEnvironment } from "./scripts/tool-environment.mjs";
import { sites } from "./scripts/vite/sites-vite-plugin.js";
import { connectorPreview } from "./scripts/vite/connector-preview-plugin.mjs";
const LOG95_DATABASE_ID = "1b65700e-f45a-48a7-b4e8-8848f3564609";
const { d1, r2 } = hostingConfig;
// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";
const managedLinux = readExecutionProfile() === "managed-linux";
const localBindingConfig = {
  main: "./worker/index.js",
  compatibility_flags: ["nodejs_compat"],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "log95-journals",
          database_id: process.env.JOURNAL_DATABASE_ID || LOG95_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};
export default defineConfig(async ({ command }) => {
  configureToolEnvironment(process.cwd());
  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");
  return {
    resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
    server: {
      // For phone testing, allow only the active tunnel via Vite's
      // __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS environment variable.
      allowedHosts: ["terminal.local"],
      ...(managedLinux ? { host: "0.0.0.0" } : {}),
      ...(isCodexSeatbeltSandbox
        ? { watch: { useFsEvents: false, usePolling: true } }
        : {}),
    },
    plugins: [
      vinext(),
      sites(),
      connectorPreview(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
        config: {
          ...localBindingConfig,
          preview_urls: false,
          ratelimits: [
            {name:"ACCOUNT_MAIL_GLOBAL",namespace_id:"953",simple:{limit:20,period:60}},
            {name:"ACCOUNT_MAIL_ADDRESS",namespace_id:"954",simple:{limit:1,period:60}},
            {name:"FOOD_LOOKUPS",namespace_id:"951",simple:{limit:30,period:60}},
            {name:"FOOD_PHOTOS",namespace_id:"952",simple:{limit:5,period:60}},
          ],
          ...(command === "serve"
            ? {
                services: [
                  {
                    binding: "CONNECTORS",
                    service: "sites-connector-preview",
                    entrypoint: "ConnectorPreview",
                  },
                ],
              }
            : {}),
        },
        ...(command === "serve"
          ? {
              auxiliaryWorkers: [
                {
                  config: {
                    name: "sites-connector-preview",
                    main: "./scripts/connector-preview/worker.mjs",
                    compatibility_date: "2026-05-15",
                  },
                },
              ],
            }
          : {}),
      }),
    ],
  };
});
