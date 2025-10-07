const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Add the parent directory to the watch folders
config.watchFolders = [
  ...config.watchFolders,
  path.resolve(__dirname, '../'),
];

// Add support for resolving modules from the parent directory
config.resolver.nodeModulesPaths = [
  ...config.resolver.nodeModulesPaths,
  path.resolve(__dirname, '../node_modules'),
  path.resolve(__dirname, '../'),
];

module.exports = config;