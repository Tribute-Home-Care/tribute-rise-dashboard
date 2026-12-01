// Keeps the in-app User Guide (guide.html) in step with the dashboard (rise.html).
// Run: node tools/check-guide.js            (structure checks)
//      node tools/check-guide.js <base-sha> (also: did a rise.html change update the guide?)
// Used by .github/workflows/guide-check.yml on every push.
'use strict';
const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');
const root = path.join(__dirname, '..');
const rise = fs.readFileSync(path.join(root, 'rise.html'), 'utf8');
const guide = fs.readFileSync(path.join(root, 'guide.html'), 'utf8');
const problems = [];

// 1. Every tab in the tab bar has a guide section with id="g-<tab>".
const tabs = [...rise.matchAll(/<div class="ntab[^"]*" id="tab-([a-z0-9]+)"/g)].map(m => m[1]).filter(t => t !== 'guide');
tabs.forEach(t => { if (!new RegExp('<section[^>]+id="g-' + t + '"').test(guide)) problems.push('No guide section for the "' + t + '" tab (add <section id="g-' + t + '">).'); });

// 2. Every screenshot the guide uses exists.
[...guide.matchAll(/src="(guide\/img\/[^"]+)"/g)].forEach(m => { if (!fs.existsSync(path.join(root, m[1]))) problems.push('Missing screenshot ' + m[1]); });

// 3. A push that changes rise.html must change guide.html too, unless a commit
//    in the push says why not with [guide-skip] (pure fixes, styling, refactors).
const base = process.argv[2];
if (base && !/^0+$/.test(base)) {
  try {
    const files = execSync('git diff --name-only ' + base + ' HEAD', { cwd: root }).toString().split('\n');
    const msgs = execSync('git log --format=%B ' + base + '..HEAD', { cwd: root }).toString();
    if (files.includes('rise.html') && !files.includes('guide.html') && !/\[guide-skip\]/i.test(msgs))
      problems.push('rise.html changed but guide.html did not. Update the guide section (and What\'s new), or add [guide-skip] to the commit message if users will not notice the change.');
  } catch (e) { console.log('(could not diff against ' + base + ': ' + e.message + ')'); }
}

if (problems.length) { console.error('Guide check failed:\n - ' + problems.join('\n - ')); process.exit(1); }
console.log('Guide check passed: ' + tabs.length + ' tabs documented.');
