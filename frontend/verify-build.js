#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying build output...');

const distPath = path.join(__dirname, 'dist', 'horizon-world');
const redirectsPath = path.join(distPath, '_redirects');

// Check if dist folder exists
if (!fs.existsSync(distPath)) {
  console.error('❌ dist/horizon-world folder not found!');
  console.log('💡 Run "npm run build" first');
  process.exit(1);
}

// Check if _redirects file exists in dist
if (!fs.existsSync(redirectsPath)) {
  console.error('❌ _redirects file not found in dist folder!');
  console.log('💡 Check angular.json assets configuration');
  process.exit(1);
}

// Read and display the _redirects content
const redirectsContent = fs.readFileSync(redirectsPath, 'utf8');
console.log('✅ _redirects file found in dist folder');
console.log('📄 Content:');
console.log(redirectsContent);

// Check other important files
const indexPath = path.join(distPath, 'index.html');
if (fs.existsSync(indexPath)) {
  console.log('✅ index.html found');
} else {
  console.error('❌ index.html not found');
}

console.log('🎉 Build verification complete!');
console.log('📁 Dist folder location:', distPath); 