// Guide screenshot masker. This repo is PUBLIC, so every screenshot in guide/img
// must show made-up people. Paste this into the browser console on rise.html
// (signed in, data loaded) before taking a guide screenshot, then check the
// picture by eye before committing it.
//
// What it does, on the live page only (nothing is saved anywhere):
//   - swaps every caregiver name in the roster, and every manager/MCE name, for
//     a consistent made-up name (same person = same fake name on every tab)
//   - replaces phone numbers and email addresses
//   - blurs free-text boxes (notes, touchpoint notes, comments), which can name
//     clients or describe health and family matters
// Re-run it after opening a new tab or modal, since those render fresh.
(function () {
  if (typeof spine === 'undefined') { console.warn('guide-mask: roster not loaded yet'); return; }
  const FIRST = ['Avery','Jordan','Taylor','Morgan','Riley','Casey','Jamie','Quinn','Rowan','Skyler','Harper','Emerson','Finley','Sawyer','Reese','Dakota','Hayden','Logan','Parker','Blake','Cameron','Drew','Elliot','Kendall','Marley','Peyton','Sage','Tatum','Shawn','Robin'];
  const LAST = ['Rivera','Brooks','Hayes','Bennett','Morales','Foster','Ellis','Graham','Hughes','Kim','Lopez','Nguyen','Patel','Reed','Shaw','Turner','Walsh','Young','Price','Cole','Ward','Hart','Lane','Stone','Fox','Lowe','Webb','Pope','Wolfe','Moss'];
  const STAFF = ['Dana Whitfield','Lee Marston','Sam Okafor','Kris Delaney','Pat Moreno','Alex Carver','Terry Lindqvist','Jesse Abara','Corey Nash','Rene Duval'];
  const map = window.__guideMaskMap || (window.__guideMaskMap = new Map());
  let ci = map.__ci || 0, si = map.__si || 0;
  const fakeCg = () => { const n = FIRST[ci % FIRST.length] + ' ' + LAST[Math.floor(ci / FIRST.length) % LAST.length]; ci++; return n; };
  const add = (real, fake) => { real = String(real || '').trim(); if (real.length < 4 || map.has(real)) return; map.set(real, fake()); };
  spine.forEach(p => add(p.name, fakeCg));
  const staffNames = new Set();
  spine.forEach(p => { [p.manager, p.mce].forEach(m => { if (m) staffNames.add(String(m).trim()); }); });
  // Manager pickers only, and only text that looks like a person's name ("First Last").
  try { document.querySelectorAll('#managerFilter option, #f90Mce option, select[id*="Mce"] option, select[id*="mce"] option').forEach(o => { const t = o.textContent.trim(); if (/^[A-Z][a-z'’-]+( [A-Z][a-z'’-]+){1,2}$/.test(t)) staffNames.add(t); }); } catch (e) {}
  if (typeof CURRENT_USER !== 'undefined' && CURRENT_USER && CURRENT_USER.name) staffNames.add(String(CURRENT_USER.name).trim());
  // Never re-map a made-up name that is already on the page (safe to run twice).
  const fakes = new Set([...map.values()]);
  staffNames.forEach(s => { if (!map.has(s) && !fakes.has(s) && s.length >= 4) { map.set(s, STAFF[si % STAFF.length]); si++; } });
  // First names of staff on their own ("Shanaye called ...") are common in notes,
  // which are blurred anyway; first+last pairs are what we swap.
  map.__ci = ci; map.__si = si;
  const keys = [...map.keys()].filter(k => typeof k === 'string').sort((a, b) => b.length - a.length);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rx = keys.length ? new RegExp(keys.map(esc).join('|'), 'g') : null;
  const phone = /\(?\b\d{3}\)?[ .-]?\d{3}[ .-]\d{4}\b/g;
  const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  const fix = s => { if (rx) s = s.replace(rx, m => map.get(m)); return s.replace(phone, '(555) 010-0000').replace(email, 'name@example.com'); };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach(n => { const v = fix(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; });
  document.querySelectorAll('input').forEach(i => { if (i.value) i.value = fix(i.value); if (i.placeholder) i.placeholder = fix(i.placeholder); });
  document.querySelectorAll('[title]').forEach(e => { e.title = fix(e.title); });
  document.querySelectorAll('a[href^="mailto:"],a[href^="tel:"]').forEach(a => a.removeAttribute('href'));
  document.querySelectorAll('textarea').forEach(t => { if (t.value && t.value.length > 30) t.style.filter = 'blur(4px)'; });
  document.querySelectorAll('.note-cell, .notes, [data-guide-blur], td.td-notes').forEach(e => e.style.filter = 'blur(4px)');
  // Free text that can name clients or staff: quoted compliments and Rise goals are
  // blurred, the client on a fill-in line and the staff member on a compliment are replaced.
  const w2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const tn = []; while (w2.nextNode()) tn.push(w2.currentNode);
  tn.forEach(t => { const v = t.nodeValue;
    if (/["“][^"”]{12,}/.test(v)) { t.parentElement.style.filter = 'blur(4px)'; return; }
    if (/ · visit /.test(v)) t.nodeValue = v.replace(/^.*? · visit /, 'Client name · visit ');
    if (/(External|Internal)\s*[·-]\s*\S/.test(v)) t.nodeValue = t.nodeValue.replace(/((External|Internal)\s*[·-]\s*).*$/, '$1Office staff');
  });
  // At Risk "Unhappy about hours" notes quote caregivers (names, family, health): blur the quote.
  document.querySelectorAll('#page-risk div').forEach(d => { if (d.children.length <= 2 && /^Unhappy about hours:/.test((d.textContent || '').trim())) { const lab = d.querySelector('b,strong'); [...d.childNodes].forEach(c => { if (c === lab) return; if (c.nodeType === 3) { const sp = document.createElement('span'); sp.textContent = c.nodeValue; sp.style.filter = 'blur(4px)'; c.replaceWith(sp); } else c.style.filter = 'blur(4px)'; }); } });
  // Client names: "first visit ... with <client>" and the visit lines on This Week's Schedules.
  tn.forEach(t => { if (/first visit .* with /.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/ with .*$/, ' with a client'); if (/Last saved .* by /.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/ by .*$/, ' by your MCE'); });
  // Still check every picture by eye: free text (referral messages, license numbers, former staff) needs a manual pass.
  console.log('guide-mask: swapped', keys.length, 'names');
  return keys.length;
})();
