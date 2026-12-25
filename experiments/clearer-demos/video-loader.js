/* Video loader. Videos are stored as base64 text (so the repository needs no binary files),
   decoded here into a Blob on request. Needs http(s); file:// URLs block fetch. Transcripts are read from the WebVTT files.
   Each video sits in a .cd-vstage with a poster frame and a play overlay; loading reveals the video and hides both. */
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
    var stage = btn.closest('.cd-vstage');
    var poster = stage ? stage.querySelector('.cd-vposter') : null;
    var fig = btn.closest('.cd-vfig');
    var status = (fig || stage || btn.parentNode).querySelector('.cd-vstatus');
    function setStatus(t) { if (status) status.textContent = t; }
    function reveal() { v.hidden = false; btn.hidden = true; if (poster) poster.hidden = true; }
    btn.addEventListener('click', function () {
      if (v.src) { reveal(); v.play && v.play().catch(function () {}); return; }
      setStatus('Loading\u2026');
      btn.disabled = true;
      fetch(v.getAttribute('data-src')).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (t) {
        v.src = URL.createObjectURL(new Blob([decode(t)], { type: 'video/mp4' }));
        reveal(); btn.disabled = false; setStatus('');
        v.addEventListener('error', function () { setStatus('This browser could not play the video.'); });
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      }).catch(function (e) {
        btn.disabled = false;
        setStatus('Could not load the video (' + e.message + '). Open this page from an http(s) address such as the live website.');
      });
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.cd-transcript'), function (el) {
    fetch(el.getAttribute('data-vtt')).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { el.textContent = vttText(t); })
      .catch(function () { el.textContent = 'The transcript could not be loaded here. It is the text of the caption file ' + el.getAttribute('data-vtt') + '.'; });
  });
})();