
// =====================================
// 1. CONFIGURACIÓN GENERAL
// =====================================

const TEST_MODE = false;

const icons = [
    '🎀', '🌷', '💌', '🐇', '🎁', '♡',
    '🌸', '🧸', '✦', '💌', '🎁', '🌷',
    '♡', '🎀', '🐇', '✦', '🎁', '🌸',
    '🎀', '♡', '🧸', '💌', '🌷', '👑'
];

let surprises = {};


// =====================================
// 2. ELEMENTOS DEL HTML
// =====================================

const cover = document.getElementById('cover-view');
const calendar = document.getElementById('calendar-view');
const detail = document.getElementById('detail-view');
const doors = document.getElementById('doors');

const dateLabel = document.getElementById('paraguay-date');


// =====================================
// 3. CARGAR LAS SORPRESAS
// =====================================

async function loadSurprises() {

    try {

        const response = await fetch(
            './surprises.json',
            { cache: 'no-store' }
        );

        if (!response.ok) {
            throw new Error('No se pudieron cargar las sorpresas');
        }

        surprises = await response.json();

        renderCalendar();

    } catch (error) {

        console.error(error);

        dateLabel.textContent =
            'No se pudieron cargar las sorpresas. Intenta nuevamente.';

    }
}


// =====================================
// 4. FECHA DE PARAGUAY
// =====================================

function paraguayParts() {

    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Asuncion',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric'
    }).formatToParts(new Date());

    return Object.fromEntries(
        parts
            .filter(p => p.type !== 'literal')
            .map(p => [p.type, Number(p.value)])
    );
}


// =====================================
// 5. DESBLOQUEAR VENTANITAS
// =====================================

function unlocked(day) {

    // Modo de prueba: permite abrir el día 1
    if (TEST_MODE) {
        return day === 1 && Boolean(surprises[day]);
    }

    const p = paraguayParts();

    const dateReached =
        p.year > 2026 ||
        (
            p.year === 2026 &&
            (
                p.month > 12 ||
                (p.month === 12 && p.day >= day)
            )
        );

    const surpriseReady = Boolean(surprises[day]);

    return dateReached && surpriseReady;
}


// =====================================
// 6. GENERAR LAS 24 VENTANITAS
// =====================================

function renderCalendar() {

    const p = paraguayParts();

    dateLabel.textContent =
        `Hora de Paraguay · ${
            String(p.day).padStart(2, '0')
        }/${
            String(p.month).padStart(2, '0')
        }/${p.year}`;

    doors.innerHTML = '';

    for (let day = 1; day <= 24; day++) {

        const open = unlocked(day);

        const button = document.createElement('button');

        button.type = 'button';

        button.className = open
            ? 'door'
            : 'door locked';

        button.disabled = !open;

        button.setAttribute(
            'aria-label',
            `Día ${day}: ${open ? 'Disponible' : 'Bloqueado'}`
        );

        button.innerHTML = `
            <img
    src="./assets/images/${day}.png"
    class="door-image"
    alt=""
>

            <span class="door-number">
                ${day}
            </span>

            <span class="door-label">
                ${open ? 'Abrir sorpresa' : 'Próximamente'}
            </span>

            ${open ? '' : `
    <span class="lock-mark">
        <svg width="14" height="14"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.5"
             stroke-linecap="round"
             stroke-linejoin="round">

            <rect x="5" y="10"
                  width="14" height="11" rx="2"/>

            <path d="M8 10V6a4 4 0 0 1 8 0v4"/>

        </svg>
    </span>
`}
        `;

       if (open) {
    button.addEventListener('click', () => {
        openMagicDay(day, button);
    });
}

        doors.appendChild(button);
    }
}


// =====================================
// 7. MOSTRAR CADA SORPRESA
// =====================================

function showDay(day) {

    if (!unlocked(day)) {
        return;
    }

    const surprise = surprises[day];

    document.getElementById('detail-title').textContent =
        surprise.title;

    document.getElementById('detail-subtitle').textContent =
        surprise.subtitle;

    document.getElementById('detail-kicker').textContent =
        `${day} de diciembre de 2026`;

    document.getElementById('detail-ornament').innerHTML = `
    <img
        src="./assets/images/${day}.png"
        class="door-image"
        alt=""
    >
`;

    const content = document.getElementById('surprise-content');

    content.innerHTML = '';

    // Mostrar carta, poema o mensaje

if (surprise.message) {

    const message = document.createElement('div');

    message.className = 'surprise-message';

    if (surprise.type === 'letter') {
        message.classList.add('letter-paper');
    }

    if (surprise.type === 'poem') {
        message.classList.add('poem-paper');
    }

    const paragraphs = surprise.message.split('\n\n');

    paragraphs.forEach(text => {

        const paragraph = document.createElement('p');

        paragraph.textContent = text;

        message.appendChild(paragraph);

    });

    // Firma personalizada

    if (surprise.signature) {

        const signature = document.createElement('div');

        signature.className = 'letter-signature';

        signature.textContent = surprise.signature;

        message.appendChild(signature);
    }

    content.appendChild(message);
}

    // Mostrar imagen o dibujo
    if (surprise.image) {

        const image = document.createElement('img');

        image.src = surprise.image;
        image.alt = 'Un dibujito especial para ti';

        content.appendChild(image);
    }

    // Mostrar múltiples imágenes con sus frases
if (Array.isArray(surprise.images)) {

    surprise.images.forEach(item => {

        const container = document.createElement('div');

        container.style.marginTop = '30px';
        container.style.textAlign = 'center';

        // Mostrar frase de la imagen
        if (item.caption) {

            const caption = document.createElement('p');

            caption.textContent = item.caption;
            caption.style.fontStyle = 'italic';
            caption.style.fontSize = '1.2em';
            caption.style.marginBottom = '15px';

            container.appendChild(caption);
        }

        // Mostrar imagen
        const image = document.createElement('img');

        image.src = item.src;
        image.alt = item.caption || 'Una imagen especial para ti';
        image.style.width = item.width || '100%';
        image.style.maxWidth = '100%';
        image.style.height = 'auto';
        image.style.borderRadius = '12px';
        image.style.display = 'block';
        image.style.margin = '0 auto';

        container.appendChild(image);

        // Mostrar crédito de la imagen
        if (item.credit) {

            const credit = document.createElement('p');

            credit.textContent = item.credit;
            credit.style.fontSize = '0.75em';
            credit.style.opacity = '0.7';
            credit.style.marginTop = '8px';

            container.appendChild(credit);
        }
        // Mostrar descripción de la imagen
if (item.description) {

    const description = document.createElement('p');

    description.textContent = item.description;
    description.style.whiteSpace = 'pre-line';
    description.style.textAlign = 'center';
    description.style.fontSize = '1em';
    description.style.lineHeight = '1.8';
    description.style.marginTop = '20px';
    description.style.marginBottom = '30px';

    container.appendChild(description);
}

        content.appendChild(container);
    });
}

// Mostrar frase de cierre
if (surprise.closingPhrase) {

    const closing = document.createElement('p');

    closing.textContent = surprise.closingPhrase;
    closing.style.fontStyle = 'italic';
    closing.style.textAlign = 'center';
    closing.style.fontSize = '1.2em';
    closing.style.marginTop = '30px';
    closing.style.marginBottom = '20px';

    content.appendChild(closing);
}

    // Mostrar enlace a una canción
    if (surprise.song) {

        const song = document.createElement('a');

        song.href = surprise.song;
        song.target = '_blank';
        song.rel = 'noopener noreferrer';
        song.textContent = 'Escucha esta canción ♡';

        content.appendChild(song);
    }

    // Reproducir un audio
    if (surprise.audio) {

        const audio = document.createElement('audio');

        audio.src = surprise.audio;
        audio.controls = true;
        audio.style.width = '100%';
        audio.style.marginTop = '20px';

        content.appendChild(audio);
    }
    // Mostrar minijuego de cumpleaños
if (surprise.type === 'birthday') {
    renderBirthdayGame(content, surprise);
}

    if (surprise.type === 'bouquet') {
        renderLoveBouquet(content, surprise);
    }

    calendar.hidden = true;
    detail.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}


function createMagic(x, y, amount = 65) {

    if (window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches) {
        return;
    }

    const layer = document.createElement('div');
    layer.className = 'magic-layer';

    const flash = document.createElement('div');
    flash.className = 'magic-flash';

    document.body.appendChild(flash);
    document.body.appendChild(layer);

    const symbols = ['✦', '✧', '♡', '⋆', '·'];

    const colors = [
        '#D4AF77',
        '#F1B8CE',
        '#FFFDF5',
        '#C99BAF',
        '#E8C98B'
    ];

    for (let i = 0; i < amount; i++) {

        const particle = document.createElement('span');

        particle.className = 'magic-particle';

        particle.textContent =
            symbols[Math.floor(Math.random() * symbols.length)];

        particle.style.color =
            colors[Math.floor(Math.random() * colors.length)];

        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;

        particle.style.fontSize =
            `${10 + Math.random() * 22}px`;

        const angle = Math.random() * Math.PI * 2;
        const distance = 80 + Math.random() * 350;

        particle.style.setProperty(
            '--x',
            `${Math.cos(angle) * distance}px`
        );

        particle.style.setProperty(
            '--y',
            `${Math.sin(angle) * distance}px`
        );

        particle.style.animationDelay =
            `${Math.random() * 0.2}s`;

        layer.appendChild(particle);
    }

    setTimeout(() => {
        layer.remove();
        flash.remove();
    }, 1800);
}
let openingSurprise = false;

function openMagicDay(day, button) {

    if (!unlocked(day) || openingSurprise) {
        return;
    }

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reducedMotion) {
        showDay(day);
        return;
    }

    openingSurprise = true;

    const rect = button.getBoundingClientRect();

    button.classList.add('magic-unlock');

    createMagic(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        45
    );

    setTimeout(() => {

        button.classList.remove('magic-unlock');

        showDay(day);

        detail.classList.add('magic-reveal');

        openingSurprise = false;

        setTimeout(() => {
            detail.classList.remove('magic-reveal');
        }, 1300);

    }, 850);
}


// =====================================
// 8. NAVEGACIÓN ENTRE LAS VISTAS
// =====================================

function showCalendar() {

    cover.hidden = true;
    detail.hidden = true;
    calendar.hidden = false;

    loadSurprises();

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function showCover() {

    calendar.hidden = true;
    detail.hidden = true;
    cover.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}


document.getElementById('open-cover')
    .addEventListener('click', function () {

        const button = this;
        const rect = button.getBoundingClientRect();

        button.disabled = true;

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        if (reducedMotion) {
            showCalendar();
            button.disabled = false;
            return;
        }

        createMagic(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            75
        );

        cover.classList.add('magic-opening');

        setTimeout(() => {

            showCalendar();

            calendar.classList.add('magic-reveal');

            cover.classList.remove('magic-opening');
            button.disabled = false;

            setTimeout(() => {
                calendar.classList.remove('magic-reveal');
            }, 1300);

        }, 850);

    });


document.getElementById('return-cover')
    .addEventListener('click', showCover);

document.getElementById('back-top')
    .addEventListener('click', showCalendar);

document.getElementById('back-bottom')
    .addEventListener('click', showCalendar);


// =====================================
// 9. INICIAR EL CALENDARIO
// =====================================

loadSurprises();

// Actualizar las sorpresas cada 30 segundos
setInterval(loadSurprises, 30000);

// =====================================
// 10. MINIJUEGO DE CUMPLEAÑOS
// =====================================

function renderBirthdayGame(content, surprise) {

    const game = document.createElement('section');
    game.className = 'birthday-game';

    game.innerHTML = `
        <h2>En busca de los corazoncitos</h2>

        <p>
            He escondido cinco corazones para ti.
            ¡Toca los dibujitos para encontrarlos, princesa!
        </p>

        <div class="birthday-progress"></div>

        <p class="birthday-counter" aria-live="polite"></p>

        <div class="birthday-grid"></div>

        <div class="birthday-message" 
             aria-live="polite" hidden></div>

        <div class="birthday-final" hidden></div>
    `;

    content.appendChild(game);

    const items = [
        '🎀', '🧸', '🌷', '🎁',
        '🧁', '🐰', '💌', '🌸',
        '🎂', '🦋', '🍓', '✨'
    ];

    const secrets = {
        1: 0,
        3: 1,
        5: 2,
        8: 3,
        10: 4
    };

    const found = new Set();

    const grid = game.querySelector('.birthday-grid');
    const progress = game.querySelector('.birthday-progress');
    const counter = game.querySelector('.birthday-counter');
    const message = game.querySelector('.birthday-message');
    const final = game.querySelector('.birthday-final');

    function updateProgress() {

        progress.textContent =
            '♥'.repeat(found.size) +
            '♡'.repeat(5 - found.size);

        counter.textContent =
            `${found.size} de 5 corazoncitos encontrados`;
    }

    updateProgress();

    items.forEach((item, index) => {

        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'birthday-tile';
        button.textContent = item;

        button.setAttribute(
            'aria-label',
            `Buscar corazón en ${item}`
        );

        button.addEventListener('click', () => {

            message.hidden = false;

            if (secrets[index] !== undefined) {

                const heartIndex = secrets[index];
                const heart = surprise.hearts[heartIndex];

                const isNew = !found.has(heartIndex);

                found.add(heartIndex);

                button.textContent = '💗';
                button.classList.add('heart-found');

                message.innerHTML = `
                    <span class="heart-announcement">
                        ¡Encontraste un corazoncito!
                    </span>
                    <h3></h3>
                    <p></p>
                `;

                message.querySelector('h3').textContent =
                    heart.title;

                message.querySelector('p').textContent =
                    heart.message;

                if (isNew) {

                    const rect = button.getBoundingClientRect();

                    createMagic(
                        rect.left + rect.width / 2,
                        rect.top + rect.height / 2,
                        25
                    );
                }

                updateProgress();

                if (found.size === 5 && final.hidden) {
                    showBirthdayCake();
                }

            } else {

                button.textContent = '♡';
                button.classList.add('empty-tile');

                message.textContent =
                    '¡Aquí no hay ninguno! Sigue buscando, princesa. ♡';
            }
        });

        grid.appendChild(button);
    });

    // Mostrar el pastelito

    function showBirthdayCake() {

        final.hidden = false;

        final.innerHTML = `
            <h2>¡Encontraste todos los corazoncitos!</h2>

            <p>
                Ahora tengo una última sorpresita para ti...
            </p>

            <div class="birthday-cake">

                <div class="birthday-candles">

                    <div class="birthday-candle">
                        <span class="birthday-flame"></span>
                    </div>

                    <div class="birthday-candle">
                        <span class="birthday-flame"></span>
                    </div>

                    <div class="birthday-candle">
                        <span class="birthday-flame"></span>
                    </div>

                </div>

                <div class="cake-body">
                    <div class="cake-frosting"></div>
                    <div class="cake-age">24</div>
                    <div class="cake-decoration">
                        ♡ ♡ ♡ ♡ ♡
                    </div>
                </div>

                <div class="cake-plate"></div>

            </div>

            <p class="birthday-instruction">
                ¿Me ayudas a soplar las velitas, princesa?
            </p>

            <button type="button" class="blow-candles">
                Soplar las velitas ♡
            </button>

            <div class="birthday-wish" hidden></div>
        `;

        const blowButton =
            final.querySelector('.blow-candles');

        blowButton.addEventListener('click', () => {

            const rect = blowButton.getBoundingClientRect();

            final.querySelector('.birthday-cake')
                .classList.add('candles-out');

            blowButton.hidden = true;

            final.querySelector('.birthday-instruction')
                .textContent = '¡Pedimos un deseo juntitas!';

            createMagic(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2,
                85
            );

            const wish =
                final.querySelector('.birthday-wish');

            wish.hidden = false;

            const title = document.createElement('h2');
            title.textContent = 'Mi deseo de cumpleaños';

            wish.appendChild(title);

            surprise.wish.split('\n\n').forEach(text => {

                const paragraph = document.createElement('p');

                paragraph.textContent = text;

                wish.appendChild(paragraph);
            });

            wish.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
    }
}

// 11. RAMITO DE AMOR — DÍA 12
function renderLoveBouquet(content, surprise) {
    const section = document.createElement('section');
    section.className = 'love-bouquet';
    section.innerHTML = `<div class="love-words" aria-live="polite"><div class="love-phrase">Para ti, princesa ♡</div><div class="love-language">25 maneras de decirte que te amo</div></div>
      <div class="love-stage"><div class="love-garden"></div><div class="love-picture"></div><div class="love-sparkles" aria-hidden="true">✧ ♡ ✦</div></div>
      <div class="love-progress"><span></span></div><p class="love-count">0 / 25</p>
      <div class="love-ending" hidden><h3>Rohayhu, mi princesa. ♡</h3><p></p><p>Con amor, tu Alysita. ♡</p></div>
      <button type="button" class="love-start">Deja que florezca ♡</button>`;
    content.appendChild(section);
    const garden = section.querySelector('.love-garden');
    garden.innerHTML = buildLilyGarden();
    const picture = section.querySelector('.love-picture');
    picture.style.backgroundImage = `url("${surprise.bouquetImage}")`;
    const phrase = section.querySelector('.love-phrase');
    const language = section.querySelector('.love-language');
    const progress = section.querySelector('.love-progress span');
    const count = section.querySelector('.love-count');
    const ending = section.querySelector('.love-ending');
    const button = section.querySelector('.love-start');
    ending.querySelector('p').textContent = surprise.dedication;
    const items = surprise.languages;
    let timer;
    button.addEventListener('click', () => {
        clearTimeout(timer);
        let i = 0;
        ending.hidden = true;
        section.classList.remove('love-complete');
        garden.classList.remove('growing');
        void garden.offsetWidth;
        garden.classList.add('growing');
        progress.style.width = '0%';
        button.disabled = true;
        button.textContent = 'Floreciendo para ti…';
        function next() {
            if (!section.isConnected || detail.hidden) return;
            if (i === items.length) {
                ending.hidden = false;
                section.classList.add('love-complete');
                button.disabled = false;
                button.textContent = 'Volver a florecer ♡';
                const rect = picture.getBoundingClientRect();
                createMagic(rect.left + rect.width / 2, rect.top + rect.height / 2, 35);
                return;
            }
            phrase.textContent = items[i].phrase;
            language.textContent = items[i].language;
            phrase.classList.remove('love-word-in');
            void phrase.offsetWidth;
            phrase.classList.add('love-word-in');
            i++;
            
            progress.style.width = `${i / items.length * 100}%`;
            count.textContent = `${i} / ${items.length}`;
            timer = setTimeout(next, 1500);
        }
        next();
    });
}


function buildLilyGarden() {
    const flowers = [[160,83,1,0],[92,133,.85,4],[230,130,.88,8],[53,196,.68,12],[266,190,.72,16],[128,193,.83,20],[201,209,.75,24]];
    const stems = flowers.map(([x,y,size,delay],i) => `<g style="--delay:${delay}s"><path class="lily-stem" pathLength="1" d="M160 305 Q${x} 245 ${x} ${y}"/><g transform="translate(${(x+160)/2} 250) rotate(${x<160?-25:25})"><path class="lily-leaf" d="M0 0 Q-43 -4 -48 -40 Q-12 -38 0 0Z"/><path class="lily-leaf" d="M0 0 Q40 -9 45 -43 Q12 -36 0 0Z"/></g></g>`).join('');
    const blooms = flowers.map(([x,y,size,delay],i) => `<g transform="translate(${x} ${y}) scale(${size})"><g class="lily-head" style="--delay:${delay}s"><g class="lily-bud"><path d="M0 5 Q-20 -14 0 -37 Q20 -14 0 5Z" fill="#dc91ad"/></g>${[0,60,120,180,240,300].map((a,j)=>`<g transform="rotate(${a})"><g class="lily-petal" style="--petal:${j*.12}s"><path d="M0 3 C-12 -8 -28 -31 -7 -56 Q0 -65 7 -56 C28 -31 12 -8 0 3Z" fill="url(#lilyPink12)" stroke="#d995ae" stroke-width=".65"/><path d="M0 -3 Q4 -24 0 -48" stroke="#c77b99" stroke-width=".7" fill="none" opacity=".6"/><g fill="#a95177" opacity=".65"><circle cx="-5" cy="-16" r="1.2"/><circle cx="5" cy="-22" r="1"/><circle cx="-3" cy="-29" r="1"/></g></g></g>`).join('')}<g class="lily-center"><circle r="6" fill="#f5e6b5"/>${[0,60,120,180,240,300].map(a=>`<g transform="rotate(${a})"><path d="M0 0 Q5 -9 2 -21" stroke="#bca35b" fill="none" stroke-width="1.5"/><ellipse cx="2" cy="-21" rx="2" ry="4" fill="#a77a50"/></g>`).join('')}</g></g></g>`).join('');
    return `<svg viewBox="0 0 320 340" role="img" aria-label="Lirios rosados floreciendo"><defs><radialGradient id="lilyPink12" cx="50%" cy="95%" r="95%"><stop stop-color="#c66c91"/><stop offset=".45" stop-color="#efa9c3"/><stop offset="1" stop-color="#fff0f4"/></radialGradient></defs>${stems}${blooms}</svg>`;
}
