/* Javascript Operations - The Chronicles of Celibacy */

document.addEventListener('DOMContentLoaded', () => {
    // State Variables
    let investigatorName = '';
    let isAuthorized = false;
    let currentSectionId = 'cover';
    let foodCounterInterval = null;
    let foodCount = 52410; // Base number
    let hasStamped = false;
    let isInvestigatorMode = false;
    
    // Dynamic dossier settings
    let subjectName = 'Japheth "JayOnChain" Adamu';
    let subjectShort = 'JayOnChain';
    let primarySchool = 'Hekan Women School';
    let higherSchool = 'Kaduna Polytechnic';

    // Synthetic Audio Synthesizer Class using Web Audio API
    class SyntheticAudioPack {
        constructor() {
            this.ctx = null;
            this.muted = false;
        }

        init() {
            if (this.ctx) return;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }

        toggleMute() {
            this.muted = !this.muted;
            const btn = document.getElementById('btn-toggle-audio');
            if (btn) {
                if (this.muted) {
                    btn.classList.add('muted');
                } else {
                    btn.classList.remove('muted');
                }
            }
            return this.muted;
        }

        playClick() {
            if (this.muted) return;
            this.init();
            if (this.ctx.state === 'suspended') this.ctx.resume();

            // Synthesize click noise
            const bufferSize = this.ctx.sampleRate * 0.01;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noiseNode = this.ctx.createBufferSource();
            noiseNode.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.value = 1200;

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.006);

            noiseNode.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noiseNode.start();
        }

        playSlide() {
            if (this.muted) return;
            this.init();
            if (this.ctx.state === 'suspended') this.ctx.resume();

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(250, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(450, this.ctx.currentTime + 0.15);

            gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.06, this.ctx.currentTime + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.15);
        }

        playBeep(freq = 600, duration = 0.08) {
            if (this.muted) return;
            this.init();
            if (this.ctx.state === 'suspended') this.ctx.resume();

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

            gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        }

        playStamp() {
            if (this.muted) return;
            this.init();
            if (this.ctx.state === 'suspended') this.ctx.resume();

            // Low frequency thud
            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(120, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.25);
            oscGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
            oscGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
            osc.connect(oscGain);
            oscGain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.25);

            // Mid frequency paper clap noise
            const bufferSize = this.ctx.sampleRate * 0.12;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 500;
            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
            noise.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(this.ctx.destination);
            noise.start();
        }
    }

    const audioPack = new SyntheticAudioPack();

    // Elements
    const investigatorInput = document.getElementById('investigator-input');
    const btnAuthorize = document.getElementById('btn-authorize');
    const authMeta = document.getElementById('auth-meta');
    const caseIdValue = document.getElementById('case-id-value');
    const btnStart = document.getElementById('btn-start');
    const navInvestigatorName = document.getElementById('nav-investigator-name');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.dossier-section');
    const prevButtons = document.querySelectorAll('.btn-prev');
    const nextButtons = document.querySelectorAll('.btn-next');
    
    // Core Navigation Setup
    const navigationMap = {
        'cover': 'sec-cover',
        'chapter1': 'sec-chapter1',
        'chapter2': 'sec-chapter2',
        'chapter3': 'sec-chapter3',
        'chapter4': 'sec-chapter4',
        'verdict': 'sec-verdict'
    };

    // 1. PARTICLES CANVAS SYSTEM
    setupParticles();

    // 2. GENERATE CASE ID
    generateCaseID();

    // Check for Investigator Mode parameters
    checkURLParams();

    // Setup dynamic accordions
    setupReportCardAccordions();

    // Setup Chapter IV Polygraph Analyzer
    setupPolygraphAnalyzer();

    // Setup Chapter V Appeals modal
    setupAppealsProcess();

    // Setup Chapter V Print certificate
    setupPrintAction();

    // Toggle mute switch
    const btnToggleAudio = document.getElementById('btn-toggle-audio');
    if (btnToggleAudio) {
        btnToggleAudio.addEventListener('click', () => {
            audioPack.toggleMute();
        });
    }

    // Capture global clicks to play synthesized typewriter clicks
    document.body.addEventListener('click', (e) => {
        const target = e.target;
        if (target.closest('.btn, .sim-trigger, .sim-scenario-btn, .nav-item, .accordion-header, .btn-audio-icon')) {
            audioPack.playClick();
        }
    });

    // 3. AUTHORIZATION ACTION
    btnAuthorize.addEventListener('click', authorizeInvestigator);
    investigatorInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') authorizeInvestigator();
    });

    btnStart.addEventListener('click', () => {
        switchSection('chapter1');
    });

    // Copy Shareable Link Action
    const btnCopy = document.getElementById('btn-copy-link');
    if (btnCopy) {
        btnCopy.addEventListener('click', () => {
            const shareInput = document.getElementById('share-link-input');
            if (shareInput) {
                shareInput.select();
                shareInput.setSelectionRange(0, 99999);
                navigator.clipboard.writeText(shareInput.value).then(() => {
                    const toast = document.getElementById('copy-toast-msg');
                    if (toast) {
                        toast.classList.remove('hidden');
                        setTimeout(() => toast.classList.add('hidden'), 3000);
                    }
                });
            }
        });
    }

    // 4. NAVIGATION CONTROLS
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (item.classList.contains('disabled')) return;
            const target = item.getAttribute('data-target');
            switchSection(target);
        });
    });

    prevButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-target');
            switchSection(target);
        });
    });

    nextButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-target');
            switchSection(target);
        });
    });

    // 5. CHAPTER II: OBLIVIOUS ENGINE SIMULATOR
    setupObliviousEngine();

    // 6. CHAPTER IV: FLIRT SIMULATOR
    setupFlirtSimulator();

    // 7. VERDICT SIGNATURE & STAMP
    setupAffidavitStamp();

    // --- FUNCTION DEFINITIONS ---

    // Particles Setup
    function setupParticles() {
        const canvas = document.getElementById('particles-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let particles = [];
        
        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        // Particle Class
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 1.5 + 0.5;
                this.speedX = Math.random() * 0.2 - 0.1;
                this.speedY = Math.random() * -0.3 - 0.1; // Float upwards
                this.color = Math.random() > 0.5 ? 'rgba(212, 175, 55, 0.15)' : 'rgba(168, 85, 247, 0.15)';
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.y < 0) {
                    this.y = canvas.height;
                    this.x = Math.random() * canvas.width;
                }
                if (this.x < 0 || this.x > canvas.width) {
                    this.speedX *= -1;
                }
            }
            draw() {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Initialize particles
        for (let i = 0; i < 60; i++) {
            particles.push(new Particle());
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animate);
        }
        animate();
    }

    // Generate Case ID
    function generateCaseID() {
        const hex = '0123456789ABCDEF';
        let segment = '';
        for (let i = 0; i < 5; i++) {
            segment += hex.charAt(Math.floor(Math.random() * hex.length));
        }
        const year = new Date().getFullYear();
        caseIdValue.textContent = `GBC-${year}-${segment}`;
    }

    // Authorize Investigator
    function authorizeInvestigator() {
        const inputVal = investigatorInput.value.trim();
        if (!inputVal) {
            investigatorInput.classList.add('error-shake');
            setTimeout(() => investigatorInput.classList.remove('error-shake'), 500);
            return;
        }

        investigatorName = inputVal;
        isAuthorized = true;

        if (!isInvestigatorMode) {
            subjectName = document.getElementById('subject-input').value.trim();
            primarySchool = document.getElementById('primary-school-input').value.trim();
            higherSchool = document.getElementById('higher-school-input').value.trim();

            if (!subjectName) {
                subjectName = 'Japheth "JayOnChain" Adamu';
            }

            // Extract short subject name
            const quoteMatch = subjectName.match(/["']([^"']+)["']/);
            if (quoteMatch) {
                subjectShort = quoteMatch[1];
            } else {
                subjectShort = subjectName.split(' ')[0];
            }

            // Generate customized link for Lead Investigator
            generateShareLink();
        }

        // Update Text across elements dynamically
        navInvestigatorName.textContent = investigatorName.toUpperCase();
        
        document.querySelectorAll('.investigator-placeholder').forEach(el => {
            el.textContent = investigatorName;
        });
        
        updatePlaceholders();

        // Toggle UI states
        document.getElementById('auth-form-card').classList.add('hidden');
        authMeta.classList.remove('hidden');

        // Enable Navigation Items
        navItems.forEach(item => {
            item.classList.remove('disabled');
        });

        // Enable Stamp, Appeal, and Print Button states
        document.getElementById('btn-stamp-action').removeAttribute('disabled');
        document.getElementById('btn-appeal-action').removeAttribute('disabled');
        document.getElementById('btn-print-action').removeAttribute('disabled');
        document.getElementById('investigator-signature-display').textContent = investigatorName;
    }

    // Check URL parameters for Investigator Mode
    function checkURLParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const paramC = urlParams.get('c');
        
        let paramSubject = urlParams.get('subject');
        let paramPrimary = urlParams.get('primary');
        let paramHigher = urlParams.get('higher');

        // Parse Base64 configuration if present
        if (paramC) {
            try {
                const decodedJson = decodeURIComponent(escape(atob(paramC)));
                const config = JSON.parse(decodedJson);
                paramSubject = config.s;
                paramPrimary = config.p;
                paramHigher = config.h;
            } catch (e) {
                console.error("Failed to parse base64 config", e);
            }
        }

        if (window.location.search) {
            isInvestigatorMode = true;
            subjectName = paramSubject || 'Japheth "JayOnChain" Adamu';
            primarySchool = paramPrimary !== null && paramPrimary !== undefined ? paramPrimary : '';
            higherSchool = paramHigher !== null && paramHigher !== undefined ? paramHigher : '';

            // Show the main subtitle element in Investigator Mode
            const subtitleEl = document.getElementById('main-subtitle-element');
            if (subtitleEl) subtitleEl.classList.remove('hidden');

            // Extract short subject name
            const quoteMatch = subjectName.match(/["']([^"']+)["']/);
            if (quoteMatch) {
                subjectShort = quoteMatch[1];
            } else {
                subjectShort = subjectName.split(' ')[0];
            }

            // Hide compiler specific inputs from investigator form
            document.getElementById('group-subject').classList.add('hidden');
            document.getElementById('group-primary').classList.add('hidden');
            document.getElementById('group-higher').classList.add('hidden');

            // Set grid template for single column input field (investigator name)
            document.querySelector('.config-grid').style.gridTemplateColumns = '1fr';

            // Adjust headers for Investigator Mode
            document.getElementById('auth-card-title').textContent = 'Investigator Authorization';
            document.getElementById('auth-card-desc').innerHTML = `You have been assigned to audit the case file of <strong>${subjectName}</strong>. Enter your credentials to begin.`;
            btnAuthorize.textContent = 'AUTHORIZE & BEGIN AUDIT';

            // Populate all labels immediately
            updatePlaceholders();
        }
    }

    // Update variables dynamically in document placeholders
    function updatePlaceholders() {
        document.querySelectorAll('.subject-placeholder').forEach(el => {
            el.textContent = subjectName || '[No Subject]';
        });
        document.querySelectorAll('.subject-short-placeholder').forEach(el => {
            el.textContent = subjectShort || 'Subject';
        });
        document.querySelectorAll('.primary-school-placeholder').forEach(el => {
            el.textContent = primarySchool || '[N/A]';
        });
        document.querySelectorAll('.higher-school-placeholder').forEach(el => {
            el.textContent = higherSchool || '[N/A]';
        });

        applyDynamicVisibility();
    }

    // Apply visibility overrides based on empty institutions
    function applyDynamicVisibility() {
        const primaryReport = document.getElementById('primary-report-card');
        const primaryHeaders = document.querySelectorAll('#sec-chapter1 .academic-record-header');
        if (!primarySchool) {
            if (primaryReport) primaryReport.classList.add('hidden');
            primaryHeaders.forEach(el => el.classList.add('hidden'));
        } else {
            if (primaryReport) primaryReport.classList.remove('hidden');
            primaryHeaders.forEach(el => el.classList.remove('hidden'));
        }

        const higherReport = document.getElementById('higher-report-card');
        const higherHeaders = document.querySelectorAll('#sec-chapter3 .academic-record-header');
        if (!higherSchool) {
            if (higherReport) higherReport.classList.add('hidden');
            higherHeaders.forEach(el => el.classList.add('hidden'));
        } else {
            if (higherReport) higherReport.classList.remove('hidden');
            higherHeaders.forEach(el => el.classList.remove('hidden'));
        }

        updateAffidavitText();
    }

    // Update Affidavit text dynamically based on which schools are present
    function updateAffidavitText() {
        const textEl = document.getElementById('affidavit-declaration-text');
        if (!textEl) return;

        let text = 'Having analyzed ';
        if (primarySchool && higherSchool) {
            text += `all primary school data from <strong class="gold-text">${primarySchool}</strong>, secondary school behavioral logs, and <strong class="gold-text">${higherSchool}</strong> records`;
        } else if (primarySchool) {
            text += `all primary school data from <strong class="gold-text">${primarySchool}</strong> and secondary school behavioral logs`;
        } else if (higherSchool) {
            text += `all secondary school behavioral logs and <strong class="gold-text">${higherSchool}</strong> records`;
        } else {
            text += `all secondary school behavioral logs`;
        }
        text += ', the Bureau hereby verifies that:';
        textEl.innerHTML = text;
    }

    // Global JSONP callback for is.gd link shortener
    window.handleShortenedUrl = function(response) {
        if (response.shorturl) {
            const shareInput = document.getElementById('share-link-input');
            if (shareInput) {
                shareInput.value = response.shorturl;
            }
        }
    };

    // Generate Shareable Link with Search Query Params
    function generateShareLink() {
        const baseUrl = window.location.origin + window.location.pathname;
        const queryParams = new URLSearchParams();
        
        // Compile config into a compact object
        const config = {
            s: subjectName,
            p: primarySchool,
            h: higherSchool
        };

        try {
            const jsonStr = JSON.stringify(config);
            const encoded = btoa(unescape(encodeURIComponent(jsonStr)));
            queryParams.set('c', encoded);
        } catch (e) {
            console.error("Failed to encode link config", e);
            if (subjectName) queryParams.set('subject', subjectName);
            if (primarySchool) queryParams.set('primary', primarySchool);
            if (higherSchool) queryParams.set('higher', higherSchool);
        }
        
        const connector = baseUrl.endsWith('/') ? '' : '/';
        const shareUrl = `${baseUrl}${connector}?${queryParams.toString()}`;
        
        const shareInput = document.getElementById('share-link-input');
        if (shareInput) {
            // Set long URL as fallback instantly
            shareInput.value = shareUrl;
        }

        // Show compiler share link panel
        const sharePanel = document.getElementById('compiler-share-panel');
        if (sharePanel) {
            sharePanel.classList.remove('hidden');
        }

        // Automatically shorten the link client-side using is.gd JSONP API
        try {
            const existingScript = document.getElementById('isgd-shortener-script');
            if (existingScript) existingScript.remove();

            const script = document.createElement('script');
            script.id = 'isgd-shortener-script';
            script.src = `https://is.gd/create.php?format=json&url=${encodeURIComponent(shareUrl)}&callback=handleShortenedUrl`;
            document.body.appendChild(script);
        } catch (err) {
            console.error("Link shortener error:", err);
        }
    }

    // Switch Dossier Section
    function switchSection(targetId) {
        if (!isAuthorized && targetId !== 'cover') return;
        
        currentSectionId = targetId;

        // Play page turn sound sweep
        audioPack.playSlide();

        // Update Navigation selection state
        navItems.forEach(item => {
            if (item.getAttribute('data-target') === targetId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Transition Sections
        sections.forEach(sec => {
            sec.classList.remove('active');
        });
        const activeSection = document.getElementById(navigationMap[targetId]);
        if (activeSection) {
            activeSection.classList.add('active');
            // Scroll section back to top
            const scrollContainer = activeSection.querySelector('.section-scroll');
            if (scrollContainer) scrollContainer.scrollTop = 0;
        }

        // Special Section Activation Events
        if (targetId === 'chapter3') {
            triggerStatsCountUp();
        } else {
            stopFoodCounter();
        }
    }

    // Chapter II Engine Simulator Logs
    function setupObliviousEngine() {
        const triggers = document.querySelectorAll('.sim-trigger');
        const outputTerminal = document.getElementById('engine-terminal-output');
        
        const logsData = {
            pencil: [
                { type: 'action', text: '[EVENT] Female classmate requested carbon writing implement.' },
                { type: 'system', text: '[PROCESSING] Calculating proximity risk index...' },
                { type: 'system', text: '[DEFENSE ACTIVE] Hand-off executed with 1.5m arm-extension buffer.' },
                { type: 'success', text: '[OUTCOME] Pencil swapped. Zero eye contact achieved. Status: Safe.' }
            ],
            crush: [
                { type: 'action', text: '[EVENT] Direct interrogation: "Who is your crush?"' },
                { type: 'system', text: '[THREAT DETECTED] High vulnerability scenario. Emotional exposure possible.' },
                { type: 'system', text: '[COUNTER-TACTIC] Deploying non-romantic entity defense.' },
                { type: 'success', text: '[OUTCOME] Answer submitted: "Optimus Prime". Inquiry terminated. Status: Safe.' }
            ],
            partner: [
                { type: 'action', text: '[EVENT] Seating placement adjacent to female colleague.' },
                { type: 'system', text: '[COGNITIVE DEFENSE] Constructing physical boundary metrics.' },
                { type: 'system', text: '[BARRIER] Placed 3 heavy chemistry textbooks in partition zone.' },
                { type: 'success', text: '[OUTCOME] Area secured. Discussion limited to Calculus formulas. Status: Safe.' }
            ],
            valentines: [
                { type: 'action', text: '[EVENT] Annual greeting card exchange event detected.' },
                { type: 'system', text: '[DEFENSIVE PATROL] Initiating tactical retreat protocols.' },
                { type: 'system', text: '[ACTIONS] Closed window blinds, launched Minecraft server for 14 hours.' },
                { type: 'success', text: '[OUTCOME] Absolute containment. Consumed 1 box of sweet biscuits. Status: Safe.' }
            ]
        };

        triggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                const eventKey = trigger.getAttribute('data-event');
                const logLines = logsData[eventKey];
                
                // Clear terminal content
                outputTerminal.innerHTML = '';
                
                // Append lines sequentially simulating typing
                logLines.forEach((line, index) => {
                    setTimeout(() => {
                        const lineEl = document.createElement('div');
                        lineEl.className = `terminal-line ${line.type}`;
                        lineEl.textContent = line.text;
                        outputTerminal.appendChild(lineEl);
                        outputTerminal.scrollTop = outputTerminal.scrollHeight;
                    }, index * 400);
                });
            });
        });
    }

    // Chapter III Stats Count Up
    function triggerStatsCountUp() {
        // Zero counters stay zero, but let's run animation effect
        animateValue('stat-dates', 0, 0, 1000);
        animateValue('stat-walks', 0, 0, 1000);
        animateValue('stat-situationships', 0, 0, 1000);
        
        // Food count counter
        animateValue('stat-food', 0, foodCount, 1500, () => {
            // Once base count-up is finished, tick up periodically
            startFoodCounter();
        });
    }

    function animateValue(id, start, end, duration, callback) {
        const obj = document.getElementById(id);
        if (!obj) return;
        if (start === end) {
            obj.textContent = end.toLocaleString();
            if (callback) callback();
            return;
        }
        
        const range = end - start;
        let current = start;
        const increment = end > start ? Math.ceil(range / (duration / 16)) : -1;
        const stepTime = 16; // approx 60fps
        
        const timer = setInterval(() => {
            current += increment;
            if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
                current = end;
                clearInterval(timer);
                if (callback) callback();
            }
            obj.textContent = current.toLocaleString();
        }, stepTime);
    }

    function startFoodCounter() {
        stopFoodCounter();
        foodCounterInterval = setInterval(() => {
            foodCount += Math.floor(Math.random() * 3) + 1;
            const foodObj = document.getElementById('stat-food');
            if (foodObj) {
                foodObj.textContent = foodCount.toLocaleString();
            }
        }, 1500);
    }

    function stopFoodCounter() {
        if (foodCounterInterval) {
            clearInterval(foodCounterInterval);
            foodCounterInterval = null;
        }
    }

    // Chapter IV Flirt Simulator Logic
    function setupFlirtSimulator() {
        const scenarios = {
            1: {
                prompt: "A classmate says: \"It's really cold today, I wish I had a jacket.\"",
                options: [
                    {
                        text: "Hand over jacket silently and stand in freezing wind.",
                        reply: "*hands over jacket silently, turns around, and stands in the freezing wind*",
                        report: "CRITICAL FAILURE. Subject physical hand-off completed, but verbal exchange index was 0. Subject caught a mild cold and spent the weekend drinking warm lemon water alone. No romance detected."
                    },
                    {
                        text: "Explain thermodynamics and heat conservation.",
                        reply: "According to thermodynamics, shivering is your body's motor response to generate kinetic warmth. You should have worn a thicker sweater.",
                        report: "TECHNICAL INTERRUPT. Subject spent 12 minutes explaining convective heat transfer coefficients. The conversation died. Subject returned to default single state."
                    },
                    {
                        text: "Agree and propose immediate departure.",
                        reply: "Same. My hands are frozen. I'm going home to sleep under three blankets. See you tomorrow.",
                        report: "TACTICAL EXIT. Subject exited the coordinate range immediately. No further conversational handshake established. Singleness maintained."
                    }
                ]
            },
            2: {
                prompt: "A colleague messages: \"What are you doing this weekend? I'm free.\"",
                options: [
                    {
                        text: "Declare detailed hardware maintenance.",
                        reply: "I am taking apart my mechanical keyboard to lubricate the stabilizers and refactor CSS on my repository.",
                        report: "DEFAULT SYSTEM RESTORE. Keyboard is dust-free. Code is clean. Social engagement level: 0.0%. Subject spent weekend in absolute isolation."
                    },
                    {
                        text: "Propose high-stress strategy board match.",
                        reply: "Nothing. We can play a 10-minute blitz match on chess.com. I'll send the lobby link, I get white pieces.",
                        report: "COGNITIVE STALL. Interlocutor did not understand chess openings. Game was not initialized. Subject spent weekend studying the Sicilian Defense."
                    },
                    {
                        text: "Acknowledge availability and close contact.",
                        reply: "Nice! Enjoy your free time. Make sure you get enough rest.",
                        report: "COMMUNICATION TERMINATED. Subject went offline to watch video essays. Signal completely lost. Romance index: 0.0."
                    }
                ]
            },
            3: {
                prompt: "Classmate states: \"You look really nice today, did you do something to your hair?\"",
                options: [
                    {
                        text: "Suspicion and hygiene denial.",
                        reply: "No, I just forgot to wash it this morning. Is there dirt visible on it?",
                        report: "DEFENSIVE DEFLECT. Subject interpreted aesthetic praise as a hygiene failure audit. Dialogue stalled instantly."
                    },
                    {
                        text: "Provide statistical geometry breakdown.",
                        reply: "The follicle geometry is identical to the past 74 days. It is statistically highly improbable that you noticed a structural alteration.",
                        report: "ANALYTICAL FAILURE. Interlocutor ceased chatting. Subject logged out and returned to refactoring database queries."
                    },
                    {
                        text: "Attribute physical properties to aerodynamics.",
                        reply: "The wind velocity was quite high on the way to the building. Must be wind resistance shaping it.",
                        report: "OUTCOME: NEUTRAL. Subject attributed personal appearance entirely to external fluid dynamics. Zero flirtatious response registered."
                    }
                ]
            }
        };

        const scenarioButtons = document.querySelectorAll('.sim-scenario-btn');
        const simPrompt = document.getElementById('sim-prompt');
        const simFeedback = document.getElementById('sim-feedback');
        const simOutcome = document.getElementById('sim-outcome');
        const simOutcomeText = document.getElementById('sim-outcome-text');
        const optionsWrapper = document.getElementById('sim-options-wrapper');
        const optionsGrid = document.getElementById('sim-options-grid');

        scenarioButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Clear active states on buttons
                scenarioButtons.forEach(b => b.classList.remove('btn-accent'));
                btn.classList.add('btn-accent');

                const scNum = btn.getAttribute('data-scenario');
                const data = scenarios[scNum];

                // Load prompt
                simPrompt.textContent = `Scenario Prompt: "${data.prompt}"`;
                
                // Clear feed & outcome
                simFeedback.innerHTML = '<div class="placeholder-text">Waiting for subject action selection...</div>';
                simOutcome.classList.add('hidden');

                // Render options
                optionsGrid.innerHTML = '';
                data.options.forEach((opt, idx) => {
                    const optBtn = document.createElement('button');
                    optBtn.className = 'btn btn-secondary';
                    optBtn.textContent = opt.text;
                    optBtn.addEventListener('click', () => {
                        executeSimulationStep(data.prompt, opt.reply, opt.report);
                    });
                    optionsGrid.appendChild(optBtn);
                });

                optionsWrapper.classList.remove('hidden');
            });
        });

        function executeSimulationStep(promptText, replyText, reportText) {
            // Render dialog bubbles
            simFeedback.innerHTML = `
                <div class="feedback-dialog">
                    <div class="bubble crush-prompt"><strong>Investigator / Target:</strong> "${promptText}"</div>
                    <div class="bubble subject-reply"><strong>Subject (${subjectShort}):</strong> "${replyText}"</div>
                </div>
            `;

            // Render lab outcome report
            simOutcomeText.textContent = reportText;
            simOutcome.classList.remove('hidden');
        }
    }

    // Affidavit & Stamp Animation
    function setupAffidavitStamp() {
        const btnStamp = document.getElementById('btn-stamp-action');
        const stampTargetZone = document.getElementById('stamp-target-zone');
        const caseStatusEl = document.querySelector('.case-meta .meta-value');

        btnStamp.addEventListener('click', () => {
            if (!isAuthorized || hasStamped) return;

            hasStamped = true;
            btnStamp.setAttribute('disabled', 'true');
            btnStamp.textContent = 'DOCUMENT CERTIFIED';
            
            // Update Case status
            caseStatusEl.textContent = 'VERIFIED SINGLE';
            caseStatusEl.className = 'meta-value status-resolved';

            // Create stamp SVG overlay
            const stampContainer = document.createElement('div');
            stampContainer.className = 'applied-stamp';
            stampContainer.innerHTML = `
                <svg viewBox="0 0 100 100" class="stamp-svg">
                    <!-- Stamp circular outline -->
                    <circle cx="50" cy="50" r="42" fill="none" stroke="var(--seal-red)" stroke-width="3" stroke-dasharray="1 1"/>
                    <circle cx="50" cy="50" r="38" fill="none" stroke="var(--seal-red)" stroke-width="2"/>
                    
                    <!-- Text path details -->
                    <path id="stampPath" d="M 18,50 A 32,32 0 1,1 82,50" fill="none" stroke="none" />
                    <text font-family="var(--font-mono)" font-size="7.5" fill="var(--seal-red)" font-weight="900" letter-spacing="1">
                        <textPath href="#stampPath" startOffset="50%" text-anchor="middle">
                            GLOBAL BUREAU OF CELIBACY
                        </textPath>
                    </text>
                    
                    <!-- Center stamp text -->
                    <text x="50" y="48" font-family="var(--font-sans)" font-size="10" font-weight="900" fill="var(--seal-red)" text-anchor="middle" letter-spacing="0.5">VERIFIED</text>
                    <text x="50" y="60" font-family="var(--font-sans)" font-size="10" font-weight="900" fill="var(--seal-red)" text-anchor="middle" letter-spacing="0.5">SINGLE</text>
                    <text x="50" y="70" font-family="var(--font-mono)" font-size="5" fill="var(--seal-red)" text-anchor="middle">CASE SECURE</text>
                </svg>
            `;
            
            stampTargetZone.appendChild(stampContainer);

            // Play satisfying stamp impact sound
            audioPack.playStamp();

            // Audio synthesis / visual impact shake
            triggerImpactShake();
        });
    }

    function triggerImpactShake() {
        const container = document.getElementById('affidavit-print');
        container.style.animation = 'none';
        
        // Simple shake animation trigger
        container.style.transform = 'scale(0.98)';
        setTimeout(() => {
            container.style.transform = 'scale(1.01)';
            setTimeout(() => {
                container.style.transform = 'scale(1)';
            }, 100);
        }, 100);
    }

    // Setup Accordions for Chapter I & III Report Cards
    function setupReportCardAccordions() {
        const accordions = document.querySelectorAll('.archive-report-card');
        accordions.forEach(acc => {
            const header = acc.querySelector('.accordion-header');
            const content = acc.querySelector('.accordion-content');
            header.addEventListener('click', () => {
                const isOpen = acc.classList.toggle('open');
                if (isOpen) {
                    content.classList.remove('hidden');
                } else {
                    content.classList.add('hidden');
                }
            });
        });
    }

    // Chapter IV Polygraph Analyzer
    function setupPolygraphAnalyzer() {
        const canvas = document.getElementById('polygraph-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const statusText = document.getElementById('poly-status-text');
        const reportCard = document.getElementById('polygraph-report-card');
        const reportText = document.getElementById('polygraph-report-text');
        const buttons = document.querySelectorAll('.btn-poly-trigger');

        let points = [];
        let width = canvas.width = canvas.offsetWidth;
        let height = canvas.height = canvas.offsetHeight;
        let isScanning = false;
        let angle = 0;

        window.addEventListener('resize', () => {
            if (!canvas.offsetWidth) return;
            width = canvas.width = canvas.offsetWidth;
            height = canvas.height = canvas.offsetHeight;
        });

        // Seed initial line points
        for (let i = 0; i < 400; i++) {
            points.push(height / 2);
        }

        // Draw loop
        function draw() {
            if (!canvas.offsetWidth) {
                requestAnimationFrame(draw);
                return;
            }
            
            // Adjust dimensions dynamically if needed
            if (canvas.width !== canvas.offsetWidth) {
                width = canvas.width = canvas.offsetWidth;
                height = canvas.height = canvas.offsetHeight;
            }

            ctx.fillStyle = '#020306';
            ctx.fillRect(0, 0, width, height);

            // Draw grid lines
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
            ctx.lineWidth = 1;
            for (let x = 0; x < width; x += 20) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, height);
                ctx.stroke();
            }
            for (let y = 0; y < height; y += 20) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }

            // Calculate current heartbeat line point
            let targetY = height / 2;
            angle += isScanning ? 0.3 : 0.08;
            
            if (isScanning) {
                // Erratic line drawing
                targetY += Math.sin(angle * 3) * (Math.random() * 30 + 5);
                if (Math.random() > 0.85) {
                    targetY += (Math.random() * 45 - 22);
                }
            } else {
                // Resting heartbeat wave (QRS pattern)
                const cycle = angle % (Math.PI * 2);
                if (cycle < 0.25) {
                    targetY -= Math.sin(cycle * 4) * 22;
                } else if (cycle >= 0.25 && cycle < 0.45) {
                    targetY += Math.sin((cycle - 0.25) * 5) * 8;
                } else if (cycle >= 0.8 && cycle < 1.1) {
                    targetY -= Math.sin((cycle - 0.8) * (Math.PI / 0.3)) * 5;
                }
            }

            // Shift points and add new target
            points.shift();
            points.push(targetY);

            // Draw the biometric line
            ctx.beginPath();
            ctx.strokeStyle = isScanning ? '#c084fc' : '#34d399';
            ctx.lineWidth = 2;
            
            ctx.moveTo(0, points[0]);
            const step = width / points.length;
            for (let i = 1; i < points.length; i++) {
                ctx.lineTo(i * step, points[i]);
            }
            ctx.stroke();

            requestAnimationFrame(draw);
        }
        draw();

        // Run Scan Action
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                if (isScanning) return;
                
                isScanning = true;
                statusText.textContent = 'SCANNING SUBJECT BIOMETRICS...';
                statusText.className = 'poly-status scanning';
                reportCard.classList.add('hidden');

                // Play scanner stress beeps
                const beepInterval = setInterval(() => {
                    if (!isScanning) {
                        clearInterval(beepInterval);
                        return;
                    }
                    audioPack.playBeep(Math.random() * 120 + 700, 0.04);
                }, 160);

                // Stop scan after 3 seconds
                setTimeout(() => {
                    clearInterval(beepInterval);
                    isScanning = false;
                    statusText.textContent = 'SCAN COMPLETE - FINDINGS LOGGED';
                    statusText.className = 'poly-status finished';
                    audioPack.playBeep(440, 0.12);
                    setTimeout(() => audioPack.playBeep(880, 0.25), 100);

                    const queryType = btn.getAttribute('data-query');
                    let feedback = '';
                    if (queryType === 'history') {
                        feedback = `BIOMETRIC INTEGRITY: 100%. No signals of romantic historical variables. Heart rate only spikes when subject consumes excessive carbohydrates or refactors database loops. Verdict: Firmly Single.`;
                    } else if (queryType === 'crush') {
                        feedback = `CRUSH ANOMALY DETECTED: Stress response flagged during visual focus on Investigator ${investigatorName}. However, subject's verbal default remains locked to: "I am fine. No anomalies to log." Verdict: Safe.`;
                    } else if (queryType === 'excuses') {
                        feedback = `AUDIT RESULT: VERIFIED. Excuse integrity has been verified. Priority ratios: CSS refactoring = 75%, Cooking Indomie = 20%, Social networking = 5%. No deceptive deviations found.`;
                    }
                    reportText.textContent = feedback;
                    reportCard.classList.remove('hidden');
                }, 3000);
            });
        });
    }

    // Chapter V Appeals Overlay
    function setupAppealsProcess() {
        const btnAppeal = document.getElementById('btn-appeal-action');
        const modal = document.getElementById('appeal-modal');
        const btnCancel = document.getElementById('btn-cancel-appeal');
        const btnConfirm = document.getElementById('btn-confirm-appeal');

        btnAppeal.addEventListener('click', () => {
            modal.classList.remove('hidden');
        });

        btnCancel.addEventListener('click', () => {
            modal.classList.add('hidden');
        });

        btnConfirm.addEventListener('click', () => {
            modal.classList.add('hidden');
            audioPack.playBeep(880, 0.3);

            // Pre-composed WhatsApp dinner cross-examination request
            const whatsappMsg = `Hi ${subjectShort}, I am officially filing a GBC Case Appeal. We need a manual cross-examination audit session (dinner date) to verify your records. When are you free?`;
            
            // Open message in a new tab
            const url = `https://wa.me/?text=${encodeURIComponent(whatsappMsg)}`;
            window.open(url, '_blank');
        });
    }

    // Setup Print Certificate Button Action
    function setupPrintAction() {
        const btnPrint = document.getElementById('btn-print-action');
        if (btnPrint) {
            btnPrint.addEventListener('click', () => {
                window.print();
            });
        }
    }
});
