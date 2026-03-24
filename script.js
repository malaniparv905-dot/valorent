const API_URL = 'https://valorant-api.com/v1/agents?isPlayableCharacter=true';

const agentQuotes = {
    "Jett": `"Watch this!"`,
    "Phoenix": `"Joke's over, you're dead!"`,
    "Reyna": `"They will cower!"`,
    "Sova": `"I am the hunter!"`,
    "Sage": `"Your duty is not over!"`,
    "Omen": `"Scatter!"`,
    "Brimstone": `"Prepare for hellfire!"`,
    "Viper": `"Welcome to my world!"`,
    "Cypher": `"I know exactly where you are."`,
    "Killjoy": `"You should run!"`,
    "Breach": `"Off your feet!"`,
    "Raze": `"Here comes the party!"`,
    "Skye": `"Seek them out!"`,
    "Yoru": `"Who's next?"`,
    "Astra": `"You are divided!"`,
    "KAY/O": `"No one walks away."`,
    "Chamber": `"You want to play? Let's play."`,
    "Neon": `"I go fast!"`,
    "Fade": `"Face your fear!"`,
    "Harbor": `"I suggest you move!"`,
    "Gekko": `"Let's go, crew!"`,
    "Deadlock": `"My territory, my rules!"`,
    "Iso": `"It's just me and you."`,
    "Clove": `"I'm not finished with you yet!"`,
    "Vyse": `"Beautiful destruction."`,
    "Tejo": `"Right on target."`,
    "Waylay": `"Blink and you'll miss me."`,
    "Miks": `"Feel the beat!"`
};

const domElements = {
    grid: document.getElementById('agents-grid'),
    modal: document.getElementById('agent-modal'),
    modalBackdrop: document.getElementById('modal-backdrop'),
    closeBtn: document.getElementById('close-modal'),

    // Modal Content
    modalBg: document.getElementById('modal-bg'),
    modalPortrait: document.getElementById('modal-portrait'),
    modalRoleIcon: document.getElementById('modal-role-icon'),
    modalRole: document.getElementById('modal-role'),
    modalName: document.getElementById('modal-name'),
    modalQuote: document.getElementById('modal-quote'),
    modalDesc: document.getElementById('modal-desc'),
    modalAbilities: document.getElementById('modal-abilities'),

    // Ability Details
    abilityDetails: document.getElementById('ability-details'),
    abilityName: document.getElementById('ability-name'),
    abilityDesc: document.getElementById('ability-desc')
};

let allAgentsData = [];
const spokenAgents = new Set();

// Fetch Agents
async function fetchAgents() {
    try {
        const response = await fetch(API_URL);
        const json = await response.json();

        allAgentsData = json.data;
        renderGrid(allAgentsData);
    } catch (error) {
        domElements.grid.innerHTML = `<div class="loader" style="color:var(--valo-red)">FAILED TO DECRYPT DATABASE.<br><span style="font-size:1rem;color:white">Check your connection.</span></div>`;
        console.error('Failed to fetch agents:', error);
    }
}

// Render Grid
function renderGrid(agents) {
    domElements.grid.innerHTML = '';

    // Sort agents alphabetically for better showcase
    agents.sort((a, b) => a.displayName.localeCompare(b.displayName));

    agents.forEach(agent => {
        const card = document.createElement('div');
        card.className = 'agent-card';
        card.setAttribute('data-id', agent.uuid);

        // Setup background style based on agent gradient
        const bgGradient = agent.backgroundGradientColors;
        let linearGradient = 'linear-gradient(to bottom, #111, #000)';
        if (bgGradient && bgGradient.length >= 2) {
            linearGradient = `linear-gradient(to bottom, #${bgGradient[0].slice(0, 6)}, #111)`;
        }
        card.style.background = linearGradient;

        card.innerHTML = `
            ${agent.background ? `<img src="${agent.background}" alt="bg" class="card-bg">` : ''}
            <img src="${agent.fullPortrait}" alt="${agent.displayName}" class="card-portrait" loading="lazy">
            <div class="card-info">
                <div class="card-role">${agent.role ? agent.role.displayName : 'UNKNOWN'}</div>
                <div class="card-name">${agent.displayName}</div>
            </div>
        `;

        card.addEventListener('click', () => openModal(agent));
        domElements.grid.appendChild(card);
    });
}

// Open Modal
function openModal(agent) {
    // Populate Modal Info
    const bgGradient = agent.backgroundGradientColors;
    let bgStyle = '#0f1923';
    if (bgGradient && bgGradient.length > 0) {
        bgStyle = `linear-gradient(135deg, #${bgGradient[0].slice(0, 6)}, #${bgGradient[1] ? bgGradient[1].slice(0, 6) : '0f1923'})`;
    }

    // Animate resetting portrait to trigger entrance anim
    domElements.modalPortrait.style.display = 'none';

    // Visuals
    domElements.modalBg.style.background = `url('${agent.background}') no-repeat center/cover`;
    // domElements.modalBg.style.filter = `drop-shadow(0 0 50px rgba(255,0,0,0.5))`;

    setTimeout(() => {
        domElements.modalPortrait.src = agent.fullPortrait;
        domElements.modalPortrait.style.display = 'block';
    }, 50);

    // Details
    domElements.modalRoleIcon.src = agent.role ? agent.role.displayIcon : '';
    domElements.modalRoleIcon.style.display = agent.role ? 'inline' : 'none';
    domElements.modalRole.textContent = agent.role ? agent.role.displayName : 'Classified';

    domElements.modalName.textContent = agent.displayName;
    const quoteTextRaw = agentQuotes[agent.displayName] || `"I am the beginning. I am the end."`;
    domElements.modalQuote.textContent = quoteTextRaw;
    domElements.modalDesc.textContent = agent.description;

    // Play voice automatically on click, only once per agent
    if (!spokenAgents.has(agent.uuid)) {
        spokenAgents.add(agent.uuid);

        let sanitizedName = agent.displayName.replace('/', '');
        const audioUrl = `https://valorant.fandom.com/wiki/Special:FilePath/${encodeURIComponent(sanitizedName)}_Select.ogg`;

        const audio = new Audio(audioUrl);
        audio.volume = 0.8;

        audio.play().catch(e => {
            console.warn("Authentic audio failed, falling back to TTS", e);
            window.speechSynthesis.cancel();
            const cleanText = quoteTextRaw.replace(/"/g, '');
            const utterance = new SpeechSynthesisUtterance(cleanText);
            utterance.rate = 0.95;
            utterance.volume = 1;
            window.speechSynthesis.speak(utterance);
        });
    }
    // Abilities
    domElements.modalAbilities.innerHTML = '';
    domElements.abilityDetails.classList.remove('active');

    if (agent.abilities) {
        let firstAbility = null;
        agent.abilities.forEach(ability => {
            if (ability.displayIcon) {
                const item = document.createElement('div');
                item.className = 'ability-icon';
                item.setAttribute('data-name', ability.displayName);
                item.innerHTML = `<img src="${ability.displayIcon}" alt="${ability.displayName}">`;

                // Add click listener
                item.addEventListener('click', () => {
                    // Remove selected from all
                    document.querySelectorAll('.ability-icon').forEach(icon => icon.classList.remove('selected'));
                    item.classList.add('selected');

                    // Update details
                    domElements.abilityName.textContent = ability.displayName;
                    domElements.abilityDesc.textContent = ability.description;
                    domElements.abilityDetails.classList.add('active');
                });

                domElements.modalAbilities.appendChild(item);

                if (!firstAbility) {
                    firstAbility = item;
                }
            }
        });

        // Auto-select first ability to jumpstart the viewer UI
        if (firstAbility) {
            firstAbility.click();
        }
    }

    // Show Modal
    document.body.style.overflow = 'hidden';
    domElements.modal.classList.add('active');
}

// Close Modal
function closeModal() {
    domElements.modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    setTimeout(() => {
        domElements.modalPortrait.src = '';
    }, 400); // Wait for transition to end before clearing src to prevent blink
}

// Event Listeners
domElements.closeBtn.addEventListener('click', closeModal);
domElements.modalBackdrop.addEventListener('click', closeModal);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && domElements.modal.classList.contains('active')) {
        closeModal();
    }
});

// Init
window.addEventListener('DOMContentLoaded', fetchAgents);
