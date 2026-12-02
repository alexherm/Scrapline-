
"use strict";
if (typeof THREE === 'undefined') {
  window.__fatal('The 3D engine did not load.\n\n' +
    'The game file looks damaged. Download a fresh copy.');
  throw new Error('three.js missing');
}
try {
  var __t = document.createElement('canvas');
  if (!(__t.getContext('webgl') || __t.getContext('experimental-webgl')))
    throw new Error('no webgl');
} catch (e) {
  window.__fatal('This browser cannot do 3D graphics (WebGL).\n\n' +
    'On an iPhone, Safari works. Some in-app browsers, like the one inside ' +
    'a messaging app, do not. Open the link in Safari itself.');
  throw e;
}