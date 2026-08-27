const { getDefaultConfig } = require("expo/metro-config");

/** @type {import("expo/metro-config").MetroConfig} */
const config = getDefaultConfig(__dirname);

// Let Metro treat .wasm files as assets (required by expo-sqlite on web)
if (!config.resolver.assetExts.includes("wasm")) {
  config.resolver.assetExts.push("wasm");
}

// Keep package exports enabled so Metro can resolve conditional exports
config.resolver.unstable_enablePackageExports = true;

module.exports = config;
