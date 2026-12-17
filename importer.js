/* Musichere direct-media importer.
   Uses the app's existing IndexedDB, metadata, and identification pipeline.
   Browser security requires CORS for remote URLs. Video extraction is local/browser-side;
   it produces WAV where supported (not a falsely-labelled MP3). */
(function () {
  'use strict';
  const MAX_BYTES = 100 * 1024 * 1024;
  const $i = (s) => document.querySelector(s);
  const say = (s) => { if (typeof toast === 'function') toast(s); };
  const safeName = (s) => String(s || 'Imported audio').split(/[?#]/)[0].split('/').pop().replace(/%20/g, ' ').slice(0, 180) || 'Imported audio';
  const isBlockedHost = (h) => /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|spotify\.com|open\.spotify\.com|music\.apple\.com|soundcloud\.com|tiktok\.com)$/i.test(h);

  function encodeWav(buffer) {
    const channels = Math.max(1, Math.min(2, buffer.numberOfChannels || 1));
    const rate = buffer.sampleRate;
    const frames = buffer.length;
    const bytes = 44 + frames * channels * 2;
    if (bytes > MAX_BYTES) throw new Error('The extracted audio is too large to process on this device.');
    const out = new ArrayBuffer(bytes), view = new DataView(out);
    const write = (o, s) => { for (let n = 0; n < s.length; n++) view.setUint8(o + n, s.charCodeAt(n)); };
    write(0, 'RIFF'); view.setUint32(4, bytes - 8, true); write(8, 'WAVE');
    write(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
    view.setUint16(22, channels, true); view.setUint32(24, rate, true);
    view.setUint32(28, rate * channels * 2, true); view.setUint16(32, channels * 2, true);
    view.setUint16(34, 16, true); write(36, 'data'); view.setUint32(40, frames * channels * 2, true);
    const data = Array.from({ length: channels }, (_, c) => buffer.getChannelData(c));
    let p = 44;
    for (let i = 0; i < frames; i++) for (let c = 0; c < channels; c++) {
      const x = Math.max(-1, Math.min(1, data[c][i] || 0));
      view.setInt16(p, x < 0 ? x * 32768 : x * 32767, true); p += 2;
    }
    return new Blob([out], { type: 'audio/wav' });
  }

  async function extractVideoAudio(blob) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || !window.MediaRecorder) throw new Error('This browser cannot extract audio from video files.');
    const video = document.createElement('video');
    const objectUrl = URL.createObjectURL(blob);
    let stream = null, recorder = null, ctx = null;
    try {
      video.preload = 'auto';
      video.playsInline = true;
      video.src = objectUrl;
      await new Promise((resolve, reject) => {
        video.onloadedmetadata = resolve;
        video.onerror = () => reject(new Error('This video format is not supported on this device.'));
      });
      const capture = video.captureStream || video.mozCaptureStream;
      if (!capture) throw new Error('Video audio extraction is not supported in this browser. Try importing an audio file instead.');
      stream = capture.call(video);
      const audioTracks = stream.getAudioTracks();
      if (!audioTracks.length) throw new Error('This video does not contain an audio track.');
      const audioStream = new MediaStream(audioTracks);
      const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(t => {
        try { return MediaRecorder.isTypeSupported(t); } catch (_) { return false; }
      });
      recorder = new MediaRecorder(audioStream, mime ? { mimeType: mime } : undefined);
      const chunks = [];
      recorder.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      const finished = new Promise((resolve, reject) => {
        recorder.onstop = resolve;
        recorder.onerror = () => reject(new Error('The browser could not record the video audio track.'));
      });
      recorder.start(500);
      const ended = new Promise((resolve, reject) => {
        video.onended = resolve;
        video.onerror = () => reject(new Error('Playback failed while extracting audio.'));
      });
      const playback = video.play();
      if (playback && playback.catch) await playback.catch(() => { throw new Error('The browser blocked video playback. Tap to retry or import an audio file.'); });
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      if (duration > 2 * 60 * 60) throw new Error('Videos longer than two hours are not supported.');
      await Promise.race([ended, new Promise((_, reject) => setTimeout(() => reject(new Error('Video extraction timed out.')), Math.max(60000, (duration + 30) * 1000)))]);
      if (recorder.state !== 'inactive') recorder.stop();
      await finished;
      const recorded = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      if (!recorded.size) throw new Error('No audio data could be extracted from this video.');
      ctx = new Ctx();
      const decoded = await ctx.decodeAudioData(await recorded.arrayBuffer());
      if (!decoded || !decoded.length) throw new Error('The extracted audio could not be decoded.');
      return encodeWav(decoded);
    } catch (e) {
      if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (_) {} }
      if (e && /not supported|does not contain|blocked|timed out|two hours|No audio|could not/i.test(e.message || '')) throw e;
      throw new Error('Could not extract audio from this video on this device. Try importing an audio file.');
    } finally {
      video.pause();
      video.removeAttribute('src');
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function importBlob(blob, filename, source) {
    if (!blob || !blob.size) throw new Error('The selected media file is empty.');
    if (blob.size > MAX_BYTES) throw new Error('Please choose media smaller than 100 MB.');
    const name = safeName(filename);
    const video = /^video\//i.test(blob.type) || /\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(name);
    let audio = blob;
    if (video) {
      say('Extracting audio from video…');
      audio = await extractVideoAudio(blob);
    } else if (!/^audio\//i.test(blob.type) && !/\.(mp3|m4a|aac|flac|ogg|oga|opus|wav|aiff?)$/i.test(name)) {
      throw new Error('That file does not look like supported audio or video.');
    }
    const key = source || ('import:' + name + ':' + audio.size);
    const existing = D.T.find(t => t.src === key);
    if (existing) { say('That media is already in your library.'); return existing; }
    const file = new File([audio], name.replace(/\.(mp4|mov|m4v|webm|mkv|avi)$/i, '.wav'), { type: audio.type || 'audio/wav' });
    const meta = await tags(file);
    const title = meta.title || clean(name.replace(/\.(mp4|mov|m4v|webm|mkv|avi)$/i, ''));
    const track = await addT(Object.assign(tidy({ title, artist: meta.artist || 'Unknown artist' }), {
      album: meta.album || 'Unknown album',
      cover: meta.cover ? await thumb(meta.cover).catch(() => null) : null,
      blob: audio, src: key
    }));
    persistReq();
    if (idCfg.acid() || idCfg.audd() || idCfg.acr()) {
      idPage();
      idRun('file', { t: track }, false).catch(e => say(e && e.message || 'Imported, but identification could not finish.'));
    } else {
      say('Added to your library. Set up a recognition service in Settings → Identification to identify it.');
    }
    return track;
  }

  async function importUrl(raw) {
    let url;
    try { url = new URL(String(raw || '').trim()); } catch (_) { throw new Error('Paste a complete direct media URL.'); }
    if (!/^https?:$/.test(url.protocol)) throw new Error('Only HTTP and HTTPS media links are supported.');
    if (isBlockedHost(url.hostname)) throw new Error('That is a streaming-platform page, not a direct media file. Platform protections prevent extracting its audio here.');
    say('Fetching media link…');
    const response = await vf(url.href, { to: 45000 });
    if (!response.ok) throw new Error('The media server returned HTTP ' + response.status + '.');
    const length = +(response.headers.get('content-length') || 0);
    if (length > MAX_BYTES) throw new Error('Please use a media file smaller than 100 MB.');
    const blob = await response.blob();
    const type = (response.headers.get('content-type') || blob.type || '').split(';')[0].toLowerCase();
    const ext = /\.(mp3|m4a|aac|flac|ogg|oga|opus|wav|aiff?|mp4|mov|m4v|webm|mkv)(?:$|[?#])/i.test(url.pathname + url.search);
    if (!/^audio\//.test(type) && !/^video\//.test(type) && !ext) {
      throw new Error('That link did not return a recognizable audio/video file. It may need sign-in or block browser access.');
    }
    const media = new Blob([blob], { type: type || blob.type });
    return importBlob(media, safeName(url.pathname), 'url:' + url.href);
  }

  document.addEventListener('submit', (event) => {
    if (!event.target || event.target.id !== 'mi-url-form') return;
    event.preventDefault();
    const field = $i('#mi-url');
    const value = field && field.value.trim();
    if (!value) { say('Paste a direct audio or video file link first.'); return; }
    const button = $i('#mi-url-submit');
    if (button) { button.disabled = true; button.textContent = 'Importing…'; }
    importUrl(value).then(() => { if (field) field.value = ''; })
      .catch(e => say(e && e.message || 'Could not import that link.'))
      .finally(() => { if (button) { button.disabled = false; button.textContent = 'Import link'; } });
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest && event.target.closest('[data-mi-action="choose"]');
    if (button) { const picker = $i('#mi-file'); if (picker) picker.click(); }
  });

  document.addEventListener('change', (event) => {
    if (!event.target || event.target.id !== 'mi-file') return;
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    (async () => {
      for (const file of files) {
        try { say('Importing ' + file.name + '…'); await importBlob(file, file.name, 'local:' + file.name + ':' + file.size + ':' + file.lastModified); }
        catch (e) { say((file.name || 'File') + ': ' + (e && e.message || 'could not be imported')); }
      }
    })();
  });
})();
