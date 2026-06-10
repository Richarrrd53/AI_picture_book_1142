const pages = [
    { id: 1, title: '封面 (Cover)', color: 'from-[#2e1c0c] to-[#120802]', border: 'border-amber-600/30', img: './img/1.png' },
    { id: 2, title: '內容頁 2', color: 'from-[#1e293b] to-[#0f172a]', border: 'border-slate-700/30', img: './img/2.png' },
    { id: 3, title: '內容頁 3', color: 'from-[#0f172a] to-[#1e293b]', border: 'border-slate-700/30', img: './img/3.png' },
    { id: 4, title: '內容頁 4', color: 'from-[#14532d] to-[#052e16]', border: 'border-emerald-800/30', img: './img/4.png' },
    { id: 5, title: '內容頁 5', color: 'from-[#052e16] to-[#14532d]', border: 'border-emerald-800/30', img: './img/5.png' },
    { id: 6, title: '內容頁 6', color: 'from-[#581c87] to-[#3b0764]', border: 'border-purple-800/30', img: './img/6.png' },
    { id: 7, title: '內容頁 7', color: 'from-[#3b0764] to-[#581c87]', border: 'border-purple-800/30', img: './img/7.png' },
    { id: 8, title: '內容頁 8', color: 'from-[#701a75] to-[#4a044e]', border: 'border-fuchsia-800/30', img: './img/8.png' },
    { id: 9, title: '內容頁 9', color: 'from-[#4a044e] to-[#701a75]', border: 'border-fuchsia-800/30', img: './img/9.png' },
    { id: 10, title: '內容頁 10', color: 'from-[#7c2d12] to-[#431407]', border: 'border-orange-800/30', img: './img/10.png' },
    { id: 11, title: '內容頁 11', color: 'from-[#431407] to-[#7c2d12]', border: 'border-orange-800/30', img: './img/11.png' },
    { id: 12, title: '內容頁 12', color: 'from-[#1e1b4b] to-[#0f172a]', border: 'border-indigo-900/30', img: './img/12.png' },
    { id: 13, title: '內容頁 13', color: 'from-[#0f172a] to-[#1e1b4b]', border: 'border-indigo-900/30', img: './img/13.png' },
    { id: 14, title: '封底 (Back Cover)', color: 'from-[#1e293b] to-[#0f172a]', border: 'border-slate-800/40', img: './img/14.png' }
];

const spreads = [
    { index: 0, label: '封面', leavesLeft: 0, isClosed: true },
    { index: 1, label: '1 - 2 頁', leavesLeft: 1, isClosed: false },
    { index: 2, label: '3 - 4 頁', leavesLeft: 2, isClosed: false },
    { index: 3, label: '5 - 6 頁', leavesLeft: 3, isClosed: false },
    { index: 4, label: '7 - 8 頁', leavesLeft: 4, isClosed: false },
    { index: 5, label: '9 - 10 頁', leavesLeft: 5, isClosed: false },
    { index: 6, label: '11 - 12 頁', leavesLeft: 6, isClosed: false },
    { index: 7, label: '封底', leavesLeft: 7, isClosed: true }
];

const leaves = [
    { id: 0, front: pages[0], back: pages[1] },
    { id: 1, front: pages[2], back: pages[3] },
    { id: 2, front: pages[4], back: pages[5] },
    { id: 3, front: pages[6], back: pages[7] },
    { id: 4, front: pages[8], back: pages[9] },
    { id: 5, front: pages[10], back: pages[11] },
    { id: 6, front: pages[12], back: pages[13] }
];

let currentSpreadIndex = 0;
let isSoundEnabled = true;
let audioCtx = null;
let isDragging = false;
let startX = 0;
let deltaX = 0;
const threshold = 120;
let cachedAudioBuffer = null;

let currentTTSAudio = null;
let ttsQueue = [];
let currentQueueIndex = 0;
let isPlayingTTS = false;
let isAutoPlay = false;
let ttsDelayTimeout = null;

const book = document.getElementById('book');
const viewport = document.getElementById('book-viewport');
const spine = document.getElementById('spine');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const pageIndicator = document.getElementById('page-indicator');
const dotsContainer = document.getElementById('dots-container');
const thumbnailStrip = document.getElementById('thumbnail-strip');
const ambientBg = document.getElementById('ambient-bg');
const soundToggle = document.getElementById('sound-toggle');
const soundIconPath = document.getElementById('sound-icon-path');

function initBook() {
    book.innerHTML = '<div id="spine" class="book-spine"></div>';

    leaves.forEach((leaf, index) => {
        const leafEl = document.createElement('div');
        leafEl.className = 'leaf';
        leafEl.id = `leaf-${index}`;

        leafEl.innerHTML = `
          <div class="page-face front bg-gradient-to-br ${leaf.front.color} ${leaf.front.border}">
            ${leaf.front.img ? `<img src="${leaf.front.img}" class="absolute inset-0 w-full h-full object-cover pointer-events-none" />` : ''}
            <div class="absolute inset-0 page-shadow-right pointer-events-none"></div>
            <span class="text-[10px] tracking-widest text-white/30 uppercase font-mono">${leaf.front.title}</span>
            <div class="space-y-2 relative z-10">
              <h2 class="text-2xl md:text-3xl font-bold tracking-wider text-white/90 drop-shadow-md">${leaf.front.title}</h2>
              <p class="text-xs text-white/40">此處為預留圖片框架，可直接替換成您的繪本圖片</p>
            </div>
            <div class="flex justify-between items-center text-xs font-mono text-white/30 relative z-10">
              <span>PAGE ${leaf.front.id}</span>
              <span>16:9 CONTENT</span>
            </div>
          </div>
          <div class="page-face back bg-gradient-to-br ${leaf.back.color} ${leaf.back.border}">
            ${leaf.back.img ? `<img src="${leaf.back.img}" class="absolute inset-0 w-full h-full object-cover pointer-events-none" />` : ''}
            <div class="absolute inset-0 page-shadow-left pointer-events-none"></div>
            <span class="text-[10px] tracking-widest text-white/30 uppercase font-mono text-right w-full block">${leaf.back.title}</span>
            <div class="space-y-2 relative z-10 text-right">
              <h2 class="text-2xl md:text-3xl font-bold tracking-wider text-white/90 drop-shadow-md">${leaf.back.title}</h2>
              <p class="text-xs text-white/40">此處為預留圖片框架，可直接替換成您的繪本圖片</p>
            </div>
            <div class="flex justify-between items-center text-xs font-mono text-white/30 relative z-10">
              <span>PAGE ${leaf.back.id}</span>
              <span>16:9 CONTENT</span>
            </div>
          </div>
          <div class="page-edge"></div>
        `;
        book.appendChild(leafEl);
    });

    spreads.forEach(spread => {
        const dot = document.createElement('button');
        dot.className = 'dot-indicator';
        dot.addEventListener('click', () => goToSpread(spread.index));
        dotsContainer.appendChild(dot);
    });

    spreads.forEach(spread => {
        const thumb = document.createElement('button');
        thumb.className = 'thumb-btn';

        let previewColor = 'bg-gradient-to-r ';
        if (spread.isClosed) {
            const page = spread.index === 0 ? pages[0] : pages[13];
            previewColor += `${page.color} ${page.color}`;
        } else {
            const leftP = pages[(spread.index * 2) - 1];
            const rightP = pages[spread.index * 2];
            previewColor += `${leftP.color.split(' ')[0]} ${rightP.color.split(' ')[2] || rightP.color.split(' ')[0]}`;
        }

        thumb.innerHTML = `
          <div class="thumb-inner thumb-${spread.index}"></div>
          <span class="thumb-label">${spread.label}</span>
        `;
        thumb.addEventListener('click', () => goToSpread(spread.index));
        thumbnailStrip.appendChild(thumb);
    });

    resizeBook();
    updateBookState();
}

async function playPageTurnSound() {
    if (!isSoundEnabled) return;
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        if (!cachedAudioBuffer) {
            const res = await fetch('./sound/flip2.mp3');
            const arrayBuffer = await res.arrayBuffer();
            cachedAudioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        }

        if (cachedAudioBuffer) {
            const source = audioCtx.createBufferSource();
            source.buffer = cachedAudioBuffer;
            source.connect(audioCtx.destination);
            source.start(0);
        }
    } catch (e) {
        const fallbackAudio = new Audio('./sound/flip.mp3');
        fallbackAudio.play().catch(() => {});
    }
}

soundToggle.addEventListener('click', () => {
    isSoundEnabled = !isSoundEnabled;
    if (isSoundEnabled) {
        soundIconPath.setAttribute('d', 'M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z');
        soundToggle.classList.remove('opacity-50');
    } else {
        soundIconPath.setAttribute('d', 'M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2');
        soundToggle.classList.add('opacity-50');
    }
});

function resizeBook() {
    const containerWidth = viewport.clientWidth;
    const containerHeight = viewport.clientHeight;
    const targetRatio = 32 / 9;

    let width = containerWidth;
    let height = width / targetRatio;

    if (height > containerHeight) {
        height = containerHeight;
        width = height * targetRatio;
    }

    book.style.width = `${width}px`;
    book.style.height = `${height}px`;
}

function goToSpread(index) {
    if (index < 0 || index >= spreads.length) return;
    if (index !== currentSpreadIndex) {
        playPageTurnSound();
    }
    currentSpreadIndex = index;
    updateBookState();
}

function getSpreadPages(spreadIndex) {
    if (spreadIndex === 0) return [1];
    if (spreadIndex === spreads.length - 1) return [];
    return [spreadIndex * 2, spreadIndex * 2 + 1];
}

function stopTTS() {
    if (ttsDelayTimeout) {
        clearTimeout(ttsDelayTimeout);
        ttsDelayTimeout = null;
    }
    if (currentTTSAudio) {
        currentTTSAudio.pause();
        currentTTSAudio.currentTime = 0;
        currentTTSAudio = null;
    }
    isPlayingTTS = false;
    updateTTSButtonUI();
}

function startTTSForSpread() {
    if (ttsDelayTimeout) {
        clearTimeout(ttsDelayTimeout);
        ttsDelayTimeout = null;
    }
    if (currentTTSAudio) {
        currentTTSAudio.pause();
        currentTTSAudio.currentTime = 0;
        currentTTSAudio = null;
    }

    const pagesToPlay = getSpreadPages(currentSpreadIndex);
    ttsQueue = pagesToPlay.filter(p => p <= 13);
    currentQueueIndex = 0;

    if (ttsQueue.length > 0) {
        isPlayingTTS = true;
        updateTTSButtonUI();
        ttsDelayTimeout = setTimeout(() => {
            playNextInQueue();
        }, 1000);
    } else {
        isPlayingTTS = false;
        updateTTSButtonUI();
        if (isAutoPlay && currentSpreadIndex < spreads.length - 1) {
            setTimeout(() => {
                if (isAutoPlay) goToSpread(currentSpreadIndex + 1);
            }, 1500);
        } else if (currentSpreadIndex === spreads.length - 1) {
            isAutoPlay = false;
            updateTTSButtonUI();
        }
    }
}

function playNextInQueue() {
    if (!isPlayingTTS) return;

    if (currentQueueIndex >= ttsQueue.length) {
        isPlayingTTS = false;
        updateTTSButtonUI();
        if (isAutoPlay && currentSpreadIndex < spreads.length - 1) {
            setTimeout(() => {
                if (isAutoPlay) goToSpread(currentSpreadIndex + 1);
            }, 1500);
        }
        return;
    }

    const pageNum = ttsQueue[currentQueueIndex];
    currentTTSAudio = new Audio(`./sound/TTS/${pageNum}.mp3`);

    currentTTSAudio.play().catch(() => {
        currentQueueIndex++;
        playNextInQueue();
    });

    currentTTSAudio.onended = () => {
        currentQueueIndex++;
        playNextInQueue();
    };
}

function updateTTSButtonUI() {
    const ttsBtn = document.getElementById('tts-toggle');
    const autoplayBtn = document.getElementById('autoplay-toggle');

    if (isPlayingTTS) {
        ttsBtn.classList.add('active-state');
    } else {
        ttsBtn.classList.remove('active-state');
    }

    if (isAutoPlay) {
        autoplayBtn.classList.add('active-state');
    } else {
        autoplayBtn.classList.remove('active-state');
    }
}

function updateBookState() {
    const activeSpread = spreads[currentSpreadIndex];
    const targetLeavesLeft = activeSpread.leavesLeft;

    leaves.forEach((leaf, index) => {
        const leafEl = document.getElementById(`leaf-${index}`);
        leafEl.style.transition = 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)';

        if (index < targetLeavesLeft) {
            leafEl.style.transform = 'rotateY(-180deg)';
            leafEl.style.zIndex = index + 10;
            leafEl.classList.add('flipped');
        } else {
            leafEl.style.transform = 'rotateY(0deg)';
            leafEl.style.zIndex = (leaves.length - index) + 10;
            leafEl.classList.remove('flipped');
        }
    });

    const bookSpine = document.getElementById('spine');
    if (activeSpread.isClosed) {
        bookSpine.style.opacity = '0';
        if (currentSpreadIndex === 0) {
            book.style.transform = 'translateX(-25%)';
        } else {
            book.style.transform = 'translateX(25%)';
        }
    } else {
        bookSpine.style.opacity = '1';
        book.style.transform = 'translateX(0px)';
    }

    pageIndicator.textContent = activeSpread.label;

    const dots = dotsContainer.children;
    Array.from(dots).forEach((dot, i) => {
        if (i === currentSpreadIndex) {
            dot.className = 'dot-indicator active';
        } else {
            dot.className = 'dot-indicator';
        }
    });

    const thumbs = thumbnailStrip.children;
    Array.from(thumbs).forEach((thumb, i) => {
        if (i === currentSpreadIndex) {
            thumb.className = 'thumb-btn active';
            const containerWidth = thumbnailStrip.clientWidth;
            const thumbOffsetLeft = thumb.offsetLeft;
            const thumbWidth = thumb.clientWidth;
            thumbnailStrip.scrollTo({
                left: thumbOffsetLeft - (containerWidth / 2) + (thumbWidth / 2),
                behavior: 'smooth'
            });
        } else {
            thumb.className = 'thumb-btn';
        }
    });

    let targetColor = 'rgb(30, 41, 59)';
    if (activeSpread.isClosed) {
        const page = currentSpreadIndex === 0 ? pages[0] : pages[13];
        if (page.color.includes('emerald')) targetColor = 'rgb(16, 185, 129)';
        else if (page.color.includes('amber')) targetColor = 'rgb(245, 158, 11)';
        else if (page.color.includes('slate')) targetColor = 'rgb(71, 85, 105)';
    } else {
        const leftPage = pages[(currentSpreadIndex * 2) - 1];
        if (leftPage.color.includes('teal')) targetColor = 'rgb(13, 148, 136)';
        else if (leftPage.color.includes('indigo')) targetColor = 'rgb(79, 70, 229)';
        else if (leftPage.color.includes('purple')) targetColor = 'rgb(147, 51, 234)';
        else if (leftPage.color.includes('fuchsia')) targetColor = 'rgb(192, 38, 211)';
        else if (leftPage.color.includes('orange')) targetColor = 'rgb(234, 88, 12)';
    }

    if (isAutoPlay) {
        startTTSForSpread();
    } else {
        stopTTS();
    }
}

prevBtn.addEventListener('click', () => goToSpread(currentSpreadIndex - 1));
nextBtn.addEventListener('click', () => goToSpread(currentSpreadIndex + 1));

window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') goToSpread(currentSpreadIndex - 1);
    if (e.key === 'ArrowRight') goToSpread(currentSpreadIndex + 1);
});

viewport.addEventListener('pointerdown', (e) => {
    isDragging = true;
    startX = e.clientX;
    deltaX = 0;

    leaves.forEach((_, index) => {
        const leafEl = document.getElementById(`leaf-${index}`);
        leafEl.style.transition = 'none';
    });
});

window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    deltaX = e.clientX - startX;
    const bookWidth = book.clientWidth;

    if (deltaX < 0) {
        const leafIndex = spreads[currentSpreadIndex].leavesLeft;
        if (leafIndex < leaves.length) {
            const activeLeaf = document.getElementById(`leaf-${leafIndex}`);
            const angle = Math.max(-180, Math.min(0, (deltaX / (bookWidth / 2)) * 180));
            activeLeaf.style.transform = `rotateY(${angle}deg)`;
            activeLeaf.style.zIndex = 200;
        }
    } else if (deltaX > 0) {
        const leafIndex = spreads[currentSpreadIndex].leavesLeft - 1;
        if (leafIndex >= 0) {
            const activeLeaf = document.getElementById(`leaf-${leafIndex}`);
            const angle = Math.max(-180, Math.min(0, -180 + (deltaX / (bookWidth / 2)) * 180));
            activeLeaf.style.transform = `rotateY(${angle}deg)`;
            activeLeaf.style.zIndex = 200;
        }
    }
});

window.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;

    if (deltaX < -threshold) {
        goToSpread(currentSpreadIndex + 1);
    } else if (deltaX > threshold) {
        goToSpread(currentSpreadIndex - 1);
    } else {
        updateBookState();
    }
    deltaX = 0;
});

window.addEventListener('resize', () => {
    resizeBook();
    updateBookState();
});

document.getElementById('tts-toggle').addEventListener('click', () => {
    if (isPlayingTTS) {
        stopTTS();
    } else {
        isAutoPlay = false;
        startTTSForSpread();
    }
});

document.getElementById('autoplay-toggle').addEventListener('click', () => {
    if (isAutoPlay) {
        isAutoPlay = false;
        stopTTS();
    } else {
        isAutoPlay = true;
        startTTSForSpread();
    }
});

window.onload = initBook;