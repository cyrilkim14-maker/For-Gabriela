(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const openButton = $('open-surprise');
  const welcome = $('welcome');
  const universe = $('universe');
  const music = $('background-music');
  const player = $('player');
  const playerPlay = $('player-play');
  const musicToggle = $('music-toggle');
  const musicState = $('music-state');

  function setPlaying(playing) {
    playerPlay.textContent = playing ? 'Ⅱ' : '▶';
    playerPlay.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    musicToggle.querySelector('.music-icon').textContent = playing ? '♫' : '♪';
    musicState.textContent = playing ? 'Playing' : 'Play';
    player.classList.toggle('playing', playing);
  }

  // Start playback directly inside the visitor's tap, but never let a failed
  // music request prevent the welcome screen from opening.
  openButton.addEventListener('click', () => {
    const playback = music.play();
    if (playback && typeof playback.then === 'function') {
      playback.then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
    welcome.classList.add('welcome-leaving');
    window.setTimeout(() => {
      welcome.classList.add('hidden');
      universe.classList.remove('hidden');
      player.classList.add('visible');
      revealLetter();
    }, 550);
  });

  async function toggleMusic() {
    if (music.paused) {
      try { await music.play(); setPlaying(true); }
      catch (error) { setPlaying(false); musicState.textContent = 'Tap to retry'; }
    } else {
      music.pause();
      setPlaying(false);
    }
  }
  playerPlay.addEventListener('click', toggleMusic);
  musicToggle.addEventListener('click', toggleMusic);
  music.addEventListener('play', () => setPlaying(true));
  music.addEventListener('pause', () => setPlaying(false));
  music.addEventListener('error', () => {
    setPlaying(false);
    musicState.textContent = 'Audio unavailable';
    console.error('Could not load music. Check music/watangoja.mp3 exists in the repository.');
  });

  const message = `Gabrielaaaa, ❤️🥹 I honestly don’t even know how to explain what you mean to me sometimes,,,, but I’m really glad I got to know you. There’s just something about you that makes me want to know you more, love you better and keep choosing you every single day. I love the little things about you, the way you make me smile, the way you make ordinary moments feel special,,,, and even the smallest conversations with you mean more than you probably realise. I’m not promising to be perfect, but I promise to put in the effort, to communicate, to learn you and to never make you question whether you matter to me. I want us to create memories, laugh at the most random things, grow together and have stories we’ll look back at years from now. You’re becoming someone really special to me, Gabriela,,,, and if there’s one thing I hope you never doubt, it’s how much I genuinely want you in my life. ❤️🫂`;
  let letterStarted = false;
  function revealLetter() {
    if (letterStarted) return;
    letterStarted = true;
    const target = $('letter-text');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target.textContent = message;
      return;
    }
    let index = 0;
    function step() {
      target.textContent = message.slice(0, index);
      index += 4;
      if (index <= message.length) window.setTimeout(step, 18);
      else target.textContent = message;
    }
    step();
  }

  // Photo lightbox
  const lightbox = $('lightbox');
  const lightboxImage = $('lightbox-image');
  document.querySelectorAll('[data-lightbox]').forEach(card => {
    card.addEventListener('click', () => {
      lightboxImage.src = card.dataset.lightbox;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });
  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImage.removeAttribute('src');
    document.body.style.overflow = '';
  }
  $('lightbox-close').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLightbox(); });

  // Only one memory video plays at a time; pause music during video playback.
  const videos = [...document.querySelectorAll('video')];
  videos.forEach(video => video.addEventListener('play', () => {
    videos.forEach(other => { if (other !== video) other.pause(); });
    if (!music.paused) music.pause();
  }));

  // The NO button moves within the answer area on touch and mouse.
  const noButton = $('no-button');
  const answerArea = $('answer-area');
  const hint = $('playful-hint');
  let noMoves = 0;
  function dodgeNoButton(event) {
    if (event) event.preventDefault();
    const area = answerArea.getBoundingClientRect();
    const button = noButton.getBoundingClientRect();
    const maxX = Math.max(0, area.width - button.width);
    const maxY = Math.max(0, area.height - button.height);
    const x = maxX * ([1, .72, .88, .55][noMoves % 4]);
    noButton.style.position = 'absolute';
    noButton.style.left = `${Math.max(0, Math.min(x, maxX))}px`;
    noButton.style.top = `${Math.max(0, Math.min(noMoves % 2 ? maxY : 0, maxY))}px`;
    noButton.style.transform = `rotate(${noMoves % 2 ? 4 : -4}deg)`;
    noMoves++;
    hint.textContent = ['Hehe, not so fast 👀', 'That answer is playing hide and seek 😭', 'The universe has other plans 💜'][noMoves % 3];
  }
  noButton.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') dodgeNoButton(event); });
  noButton.addEventListener('pointerdown', dodgeNoButton);
  noButton.addEventListener('click', dodgeNoButton);

  // YES celebration
  const celebration = $('celebration');
  const confettiLayer = $('confetti-layer');
  const symbols = ['♡', '♥', '✦', '✧', '💜', '✨'];
  $('yes-button').addEventListener('click', () => {
    celebration.hidden = false;
    document.body.style.overflow = 'hidden';
    confettiLayer.replaceChildren();
    for (let i = 0; i < 65; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.animationDuration = `${3 + Math.random() * 4}s`;
      piece.style.animationDelay = `${Math.random() * 2}s`;
      piece.style.fontSize = `${12 + Math.random() * 20}px`;
      confettiLayer.append(piece);
    }
  });
  $('back-to-universe').addEventListener('click', () => {
    celebration.hidden = true;
    document.body.style.overflow = '';
    $('home').scrollIntoView({ behavior: 'smooth' });
  });

  // Floating stars and hearts
  const sky = $('sky');
  for (let i = 0; i < 16; i++) {
    const heart = document.createElement('span');
    heart.textContent = i % 3 === 0 ? '♡' : '✧';
    heart.style.cssText = `position:absolute;left:${Math.random()*100}%;top:${Math.random()*100}%;color:#dcb9f4;opacity:${.12+Math.random()*.2};font-size:${10+Math.random()*15}px;animation:float ${5+Math.random()*7}s ease-in-out ${Math.random()*4}s infinite;`;
    sky.append(heart);
  }
})();
