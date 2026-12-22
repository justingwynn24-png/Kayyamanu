/* Review-draft video loader. Videos are stored as base64 text (the review workflow cannot upload binary files),
   decoded here into a Blob on request. Needs http(s); file:// URLs block fetch. Transcripts are read from the WebVTT files. */
(function () {
  'use strict';
  function decode(b64) {
    var bin = atob(b64.replace(/\s+/g, '')), n = bin.length, arr = new Uint8Array(n);
    for (var i = 0; i < n; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }
  function vttText(txt) {
    return txt.split(/\r?\n\r?\n/).map(function (blk) {
      var lines = blk.split(/\r?\n/).filter(function (l) { return l && l.indexOf('-->') < 0 && l !== 'WEBVTT'; });
      return lines.join(' ');
    }).filter(Boolean).join('\n');
  }
  var btns = document.querySelectorAll('.cd-vload');
  Array.prototype.forEach.call(btns, function (btn) {
    var v = document.getElementById(btn.getAttribute('data-video'));
    var status = btn.parentNode.querySelector('.cd-vstatus');
    btn.addEventListener('click', function () {
      if (v.src) { v.hidden = false; v.play && v.play().catch(function () {}); return; }
      status.textContent = 'Loading\u2026';
      btn.disabled = true;
      fetch(v.getAttribute('data-src')).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (t) {
        v.src = URL.createObjectURL(new Blob([decode(t)], { type: 'video/mp4' }));
        v.hidden = false; btn.hidden = true; status.textContent = '';
        v.addEventListener('error', function () { status.textContent = 'This browser could not play the video.'; });
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      }).catch(function (e) {
        btn.disabled = false;
        status.textContent = 'Could not load the video (' + e.message + '). Open this page from an http(s) address such as the Deploy Preview.';
      });
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.cd-transcript'), function (el) {
    fetch(el.getAttribute('data-vtt')).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { el.textContent = vttText(t); })
      .catch(function () { el.textContent = 'The transcript could not be loaded here. It is the text of the caption file ' + el.getAttribute('data-vtt') + '.'; });
  });
})();
