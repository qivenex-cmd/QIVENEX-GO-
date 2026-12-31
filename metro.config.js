const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// 3D vehicle models
config.resolver.assetExts.push('glb');

module.exports = config;
