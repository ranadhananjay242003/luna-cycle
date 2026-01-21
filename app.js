// ===================================
// 🌸 Luna Cycle - Application Logic
// ===================================

class LunaCycle {
    constructor() {
        this.currentUser = null;
        this.data = {
            periods: [],
            moods: {},
            symptoms: {},
            journal: {},
            settings: {
                cycleLength: 28,
                periodLength: 5,
                notifications: true
            }
        };
        this.affirmations = [
            "You are doing amazing, even on the hard days. 💕",
            "It's okay to slow down today. Rest is productive.",
            "Your feelings are valid. Be gentle with yourself.",
            "You are stronger than you know. 🌸",
            "Taking care of yourself is not selfish, it's necessary.",
            "Every phase of your cycle is beautiful and powerful.",
            "Listen to your body. It knows what it needs.",
            "You deserve comfort, care, and compassion.",
            "This too shall pass. Better days are coming. 🌙",
            "You are worthy of love and kindness, especially from yourself."
        ];
        this.careSuggestions = {
            menstrual: [
                { icon: "🛁", title: "Warm Bath", text: "A warm bath can help ease cramps and relax your muscles." },
                { icon: "🍫", title: "Dark Chocolate", text: "Rich in magnesium, it can help with cramps and boost your mood." },
                { icon: "🧘‍♀️", title: "Gentle Yoga", text: "Child's pose and cat-cow can relieve tension and discomfort." },
                { icon: "💧", title: "Stay Hydrated", text: "Drink plenty of water to reduce bloating and headaches." }
            ],
            follicular: [
                { icon: "🏃‍♀️", title: "Exercise", text: "Your energy is high! Great time for cardio or strength training." },
                { icon: "🥗", title: "Fresh Foods", text: "Focus on leafy greens, lean proteins, and whole grains." },
                { icon: "✨", title: "Try Something New", text: "Your creativity peaks now. Start that project you've been thinking about!" },
                { icon: "🌞", title: "Socialize", text: "You're feeling outgoing. Connect with friends and loved ones." }
            ],
            ovulation: [
                { icon: "💃", title: "High Energy", text: "You're at your peak! Perfect time for important meetings or events." },
                { icon: "🥑", title: "Healthy Fats", text: "Avocados, nuts, and seeds support hormone balance." },
                { icon: "💬", title: "Communication", text: "Your verbal skills are sharp. Have those important conversations." },
                { icon: "🌟", title: "Confidence Boost", text: "You're radiating! Wear that outfit, take that photo." }
            ],
            luteal: [
                { icon: "🍵", title: "Herbal Tea", text: "Chamomile or peppermint can soothe PMS symptoms." },
                { icon: "📚", title: "Cozy Activities", text: "Perfect time for reading, journaling, or quiet hobbies." },
                { icon: "🥜", title: "Complex Carbs", text: "Sweet potatoes, oats, and quinoa can stabilize mood." },
                { icon: "😴", title: "Extra Sleep", text: "Your body needs more rest. Go to bed a bit earlier." }
            ]
        };
        this.init();

        // Initialize EmailJS with your Public Key
        // Get this from: https://dashboard.emailjs.com/admin/account
        emailjs.init("C_mBDvSCXi_nz6CNC");
    }

    init() {
        this.showLoading();
        setTimeout(() => {
            this.hideLoading();
            this.checkAuth();
        }, 2000);
    }

    showLoading() {
        document.getElementById('loading-screen').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loading-screen').classList.add('hidden');
    }

    checkAuth() {
        const savedPin = localStorage.getItem('luna_pin');
        if (savedPin) {
            this.showAuthScreen(false);
        } else {
            this.showAuthScreen(true);
        }
    }

    showAuthScreen(isFirstTime) {
        const authScreen = document.getElementById('auth-screen');
        const authHint = authScreen.querySelector('.auth-hint');

        if (isFirstTime) {
            authHint.textContent = 'Create a 4-digit PIN to protect your privacy';
        } else {
            authHint.textContent = 'Enter your PIN to continue';
        }

        authScreen.classList.remove('hidden');
        this.setupAuthListeners();
    }

    setupAuthListeners() {
        const pinInput = document.getElementById('pin-input');
        const authSubmit = document.getElementById('auth-submit');

        authSubmit.onclick = () => {
            const pin = pinInput.value;
            if (pin.length !== 4) {
                this.showNotification('Please enter a 4-digit PIN', 'warning');
                return;
            }

            const savedPin = localStorage.getItem('luna_pin');
            if (!savedPin) {
                localStorage.setItem('luna_pin', pin);
                this.showNotification('PIN created successfully! 💕', 'success');
                this.enterApp();
            } else if (savedPin === pin) {
                this.enterApp();
            } else {
                this.showNotification('Incorrect PIN. Please try again.', 'danger');
                pinInput.value = '';
            }
        };

        pinInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                authSubmit.click();
            }
        });
    }

    enterApp() {
        document.getElementById('auth-screen').classList.add('hidden');
        document.getElementById('app').classList.remove('hidden');
        this.loadData();
        this.setupApp();
        this.updateUI();
    }

    loadData() {
        const savedData = localStorage.getItem('luna_data');
        if (savedData) {
            this.data = JSON.parse(savedData);
        }
    }

    saveData() {
        localStorage.setItem('luna_data', JSON.stringify(this.data));
    }

    setupApp() {
        this.updateMoonPhase();
        this.setupMoodSelector();
        this.setupPeriodLogger();
        this.setupJournal();
        this.setupSettings();
        this.setupMusicToggle();
        this.setupBottomNav();
        this.showDailyAffirmation();
    }

    updateMoonPhase() {
        const phases = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];
        const today = new Date();
        const dayOfMonth = today.getDate();
        const phaseIndex = Math.floor((dayOfMonth / 30) * 8) % 8;
        document.getElementById('moon-phase').textContent = phases[phaseIndex];
    }

    setupMoodSelector() {
        const moodButtons = document.querySelectorAll('.mood-btn');
        const today = this.getTodayKey();

        // Load today's mood
        if (this.data.moods[today]) {
            moodButtons.forEach(btn => {
                if (btn.dataset.mood === this.data.moods[today]) {
                    btn.classList.add('active');
                }
            });
        }

        moodButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                moodButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const mood = btn.dataset.mood;
                this.data.moods[today] = mood;
                this.saveData();
                this.showNotification(`Feeling ${mood}? We're here for you. 💕`, 'success');
                this.showDailyAffirmation();
                this.displayMoodFeature(mood);
            });
        });

        // Load initial feature if mood exists
        if (this.data.moods[today]) {
            this.displayMoodFeature(this.data.moods[today]);
        }
    }

    displayMoodFeature(mood) {
        const container = document.getElementById('mood-special-feature');
        container.classList.remove('hidden');

        let html = '';
        switch (mood) {
            case 'low':
                html = `
                    <h3 class="feature-title">Taking heart... 💝</h3>
                    <div class="suggestion-list">
                        <div class="suggestion-chip">🍦 Ice Cream</div>
                        <div class="suggestion-chip">🥞 Pancakes</div>
                        <div class="suggestion-chip">🍱 Comfort Food</div>
                    </div>
                    <div class="text-center">
                        <a href="https://www.savana.com" target="_blank" class="mood-link">Retail Therapy at Savana 🛍️</a>
                    </div>
                `;
                break;
            case 'anxious':
                html = `
                    <h3 class="feature-title">hmmmmm, talk to dudu hihiii 🌸</h3>
                    <p class="text-center" style="margin-bottom: 10px; font-style: italic;">Everything will be okay. Look at these cuties:</p>
                    <div class="cat-gallery">
                        <img src="cat1.png" alt="Cute Cat">
                        <img src="cat2.png" alt="Cute Cat">
                        <img src="cat3.png" alt="Cute Cat">
                    </div>
                `;
                break;
            case 'tired':
                html = `
                    <h3 class="feature-title">Rest your eyes, Bubuu... 😴</h3>
                    <p class="text-center" style="margin-bottom: 10px; font-style: italic;">Look at these cozy Bubu & Dudu moments:</p>
                    <div class="cat-gallery">
                        <img src="https://media.tenor.com/OrxXcqX25KcAAAAi/dudu-bubu-love-gif.gif" alt="Bubu Dudu 1" onerror="this.src='https://placehold.co/150/f5e6f0/4a4a4a?text=Bubu+Dudu+1'">
                        <img src="https://media1.tenor.com/m/Xr2ARW1PMNoAAAAd/dudu-touching-bubu-couples.gif" alt="Bubu Dudu 2" onerror="this.src='https://placehold.co/150/f5e6f0/4a4a4a?text=Bubu+Dudu+2'">
                        <img src="https://media.tenor.com/oW_yTsmU7C0AAAAm/bubu-dudu-sseeyall.webp" alt="Bubu Dudu 3" onerror="this.src='https://placehold.co/150/f5e6f0/4a4a4a?text=Bubu+Dudu+3'">
                    </div>
                `;
                break;
            case 'calm':
                html = `
                    <h3 class="feature-title">Kuch khaaate h bubuu 🥘</h3>
                    <div class="suggestion-list">
                        <div class="suggestion-chip">🍕 Pizza</div>
                        <div class="suggestion-chip">🍜 Ramen</div>
                        <div class="suggestion-chip">🍦 Ice Cream</div>
                    </div>
                    <div class="text-center" style="display: flex; gap: 10px; justify-content: center; margin-top: 15px;">
                        <a href="https://www.zomato.com" target="_blank" class="mood-link" style="flex: 1; margin-top: 0;">Zomato 🛵</a>
                        <a href="https://www.blinkit.com" target="_blank" class="mood-link" style="flex: 1; margin-top: 0; background: #f8cb46;">Blinkit 🛒</a>
                    </div>
                `;
                break;
            case 'happy':
                html = `
                    <h3 class="feature-title">hey bubu...lets seee something ✨</h3>
                    <div class="suggestion-list">
                        <div class="suggestion-chip">🎨 Aesthetic Art</div>
                        <div class="suggestion-chip">👗 Outfits</div>
                        <div class="suggestion-chip">📸 Travel</div>
                    </div>
                    <div class="text-center">
                        <a href="https://www.pinterest.com" target="_blank" class="mood-link">Pinterest Spark ✨</a>
                    </div>
                `;
                break;
            default:
                container.classList.add('hidden');
                return;
        }

        container.innerHTML = html;
        container.classList.add('fade-in');
    }

    showDailyAffirmation() {
        const affirmationEl = document.getElementById('affirmation');
        const randomAffirmation = this.affirmations[Math.floor(Math.random() * this.affirmations.length)];
        affirmationEl.textContent = randomAffirmation;
        affirmationEl.classList.add('fade-in');
    }

    setupPeriodLogger() {
        const logBtn = document.getElementById('log-period-btn');
        const modal = document.getElementById('period-modal');
        const closeBtn = modal.querySelector('.modal-close');
        const saveBtn = document.getElementById('save-period');

        logBtn.addEventListener('click', () => {
            modal.classList.remove('hidden');
            document.getElementById('period-start').valueAsDate = new Date();
        });

        closeBtn.addEventListener('click', () => {
            modal.classList.add('hidden');
        });

        saveBtn.addEventListener('click', () => {
            const start = document.getElementById('period-start').value;
            const end = document.getElementById('period-end').value;
            const flow = document.getElementById('flow-intensity').value;

            if (!start) {
                this.showNotification('Please select a start date', 'warning');
                return;
            }

            this.data.periods.push({
                start: start,
                end: end || null,
                flow: flow,
                timestamp: Date.now()
            });

            this.saveData();
            this.updateCycleInfo();
            this.updateCalendar();
            modal.classList.add('hidden');
            this.showNotification('Period logged successfully 🌸', 'success');
        });
    }

    updateCycleInfo() {
        if (this.data.periods.length === 0) {
            document.getElementById('cycle-day').textContent = '--';
            document.getElementById('last-period').textContent = '--';
            document.getElementById('next-period').textContent = 'Log your first period';
            document.getElementById('ovulation-date').textContent = '--';
            document.getElementById('current-phase').textContent = '--';
            return;
        }

        const lastPeriodData = this.data.periods[this.data.periods.length - 1];
        const lastPeriodDate = new Date(lastPeriodData.start);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Display Last Period
        document.getElementById('last-period').textContent = lastPeriodDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

        // Calculate Next Period
        const nextPeriodDate = new Date(lastPeriodDate);
        nextPeriodDate.setDate(nextPeriodDate.getDate() + this.data.settings.cycleLength);

        // Display Est. Next Period
        document.getElementById('next-period').textContent = nextPeriodDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

        // Days until next period
        const diffTime = nextPeriodDate - today;
        const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        const cycleDayEl = document.getElementById('cycle-day');
        const cycleLabelEl = document.querySelector('.cycle-label');

        if (daysLeft > 0) {
            cycleDayEl.textContent = daysLeft;
            cycleDayEl.style.fontSize = '3rem';
            cycleLabelEl.textContent = 'Days Left';
        } else if (daysLeft === 0) {
            cycleDayEl.textContent = 'Today';
            cycleDayEl.style.fontSize = '1.75rem';
            cycleLabelEl.textContent = 'Expected';
        } else {
            cycleDayEl.textContent = Math.abs(daysLeft);
            cycleDayEl.style.fontSize = '3rem';
            cycleLabelEl.textContent = 'Days Overdue';
        }

        // Current Cycle Day (for phase calculation)
        const daysSinceLastPeriod = Math.floor((today - lastPeriodDate) / (1000 * 60 * 60 * 24));
        const cycleDay = (daysSinceLastPeriod % this.data.settings.cycleLength) + 1;

        // Ovulation
        const ovulationDay = new Date(lastPeriodDate);
        ovulationDay.setDate(ovulationDay.getDate() + 14);
        const daysUntilOvulation = Math.floor((ovulationDay - today) / (1000 * 60 * 60 * 24));

        if (daysUntilOvulation < -2) {
            document.getElementById('ovulation-date').textContent = 'Passed';
        } else if (daysUntilOvulation >= -2 && daysUntilOvulation <= 2) {
            document.getElementById('ovulation-date').textContent = 'Now';
        } else {
            document.getElementById('ovulation-date').textContent = `In ${daysUntilOvulation} d`;
        }

        const phase = this.getCurrentPhase(cycleDay);
        document.getElementById('current-phase').textContent = phase.name;

        // Add a small note about estimation logic if it doesn't exist
        let logicNote = document.getElementById('estimation-logic-note');
        if (!logicNote) {
            logicNote = document.createElement('p');
            logicNote.id = 'estimation-logic-note';
            logicNote.style.cssText = 'font-size: 0.75rem; color: var(--color-text-secondary); text-align: center; margin-top: 15px; font-style: italic; opacity: 0.8;';
            document.querySelector('.cycle-overview .card').appendChild(logicNote);
        }
        logicNote.textContent = `*Estimated based on your ${this.data.settings.cycleLength}-day cycle setting. You can change this in Settings ⚙️`;
    }

    getCurrentPhase(cycleDay) {
        if (cycleDay <= this.data.settings.periodLength) {
            return { name: 'Menstrual', key: 'menstrual' };
        } else if (cycleDay <= 13) {
            return { name: 'Follicular', key: 'follicular' };
        } else if (cycleDay <= 17) {
            return { name: 'Ovulation', key: 'ovulation' };
        } else {
            return { name: 'Luteal', key: 'luteal' };
        }
    }




    updateCalendar() {
        const calendar = document.getElementById('calendar');
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        let html = '';
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        dayNames.forEach(day => {
            html += `<div class="calendar-day header">${day}</div>`;
        });

        for (let i = 0; i < startingDayOfWeek; i++) {
            html += `<div class="calendar-day"></div>`;
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toISOString().split('T')[0];
            let classes = 'calendar-day';

            if (day === today.getDate() && month === today.getMonth()) {
                classes += ' today';
            }

            if (this.isPeriodDay(dateStr)) {
                classes += ' period';
            } else if (this.isOvulationDay(dateStr)) {
                classes += ' ovulation';
            } else if (this.isPMSDay(dateStr)) {
                classes += ' pms';
            }

            html += `<div class="${classes}">${day}</div>`;
        }

        calendar.innerHTML = html;
    }

    isPeriodDay(dateStr) {
        return this.data.periods.some(period => {
            const start = new Date(period.start);
            const end = period.end ? new Date(period.end) : new Date(start.getTime() + this.data.settings.periodLength * 24 * 60 * 60 * 1000);
            const check = new Date(dateStr);
            return check >= start && check <= end;
        });
    }

    isOvulationDay(dateStr) {
        if (this.data.periods.length === 0) return false;
        const lastPeriod = new Date(this.data.periods[this.data.periods.length - 1].start);
        const ovulationStart = new Date(lastPeriod.getTime() + 12 * 24 * 60 * 60 * 1000);
        const ovulationEnd = new Date(lastPeriod.getTime() + 16 * 24 * 60 * 60 * 1000);
        const check = new Date(dateStr);
        return check >= ovulationStart && check <= ovulationEnd;
    }

    isPMSDay(dateStr) {
        if (this.data.periods.length === 0) return false;
        const lastPeriod = new Date(this.data.periods[this.data.periods.length - 1].start);
        const nextPeriod = new Date(lastPeriod.getTime() + this.data.settings.cycleLength * 24 * 60 * 60 * 1000);
        const pmsStart = new Date(nextPeriod.getTime() - 7 * 24 * 60 * 60 * 1000);
        const check = new Date(dateStr);
        return check >= pmsStart && check < nextPeriod;
    }


    setupJournal() {
        const textarea = document.getElementById('journal-entry');
        const saveBtn = document.getElementById('save-journal');
        const today = this.getTodayKey();

        if (this.data.journal[today]) {
            textarea.value = this.data.journal[today];
        }

        saveBtn.addEventListener('click', () => {
            const message = textarea.value;
            if (!message.trim()) {
                this.showNotification('Pehle kuch likho toh sahi! 🙄', 'warning');
                return;
            }

            this.showNotification('Bhejaa jaa raha hai... 💌', 'success');

            const templateParams = {
                to_name: "Dhananjay",
                to_email: "dhananjayrana24@gmail.com",
                dest_email: "dhananjayrana24@gmail.com",
                to: "dhananjayrana24@gmail.com",
                recipient: "dhananjayrana24@gmail.com",
                email: "dhananjayrana24@gmail.com",
                message: message,
                reply_to: "dhananjayrana24@gmail.com"
            };

            emailjs.send('service_3f6yuhx', 'template_21hhx7n', templateParams)
                .then(() => {
                    this.showNotification('Tumhara message mil gaya usse! 💕', 'success');
                    textarea.value = '';
                    this.data.journal[today] = message;
                    this.saveData();
                }, (error) => {
                    console.error('EmailJS Error:', error);
                    this.showNotification('Kuch gadbad ho gayi... setup check karo 🏗️', 'danger');
                });
        });

        textarea.addEventListener('input', () => {
            this.data.journal[today] = textarea.value;
            this.saveData();
        });
    }

    setupSettings() {
        const settingsBtn = document.getElementById('settings-btn');
        const modal = document.getElementById('settings-modal');
        const closeBtn = modal.querySelector('.modal-close');

        settingsBtn.addEventListener('click', () => {
            modal.classList.remove('hidden');
            document.getElementById('cycle-length').value = this.data.settings.cycleLength;
            document.getElementById('period-length').value = this.data.settings.periodLength;
            document.getElementById('notifications-toggle').checked = this.data.settings.notifications;
        });

        closeBtn.addEventListener('click', () => {
            modal.classList.add('hidden');
        });

        document.getElementById('cycle-length').addEventListener('change', (e) => {
            this.data.settings.cycleLength = parseInt(e.target.value);
            this.saveData();
            this.updateCycleInfo();
            this.updateCalendar();
        });

        document.getElementById('period-length').addEventListener('change', (e) => {
            this.data.settings.periodLength = parseInt(e.target.value);
            this.saveData();
            this.updateCycleInfo();
            this.updateCalendar();
        });

        document.getElementById('notifications-toggle').addEventListener('change', (e) => {
            this.data.settings.notifications = e.target.checked;
            this.saveData();
        });

        document.getElementById('change-pin').addEventListener('click', () => {
            const newPin = prompt('Enter new 4-digit PIN:');
            if (newPin && newPin.length === 4 && /^\d+$/.test(newPin)) {
                localStorage.setItem('luna_pin', newPin);
                this.showNotification('PIN changed successfully 🔒', 'success');
            } else {
                this.showNotification('Invalid PIN. Must be 4 digits.', 'warning');
            }
        });

        document.getElementById('export-data').addEventListener('click', () => {
            const dataStr = JSON.stringify(this.data, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `luna-cycle-data-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            this.showNotification('Data exported successfully 📥', 'success');
        });

        document.getElementById('clear-data').addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
                this.data = {
                    periods: [],
                    moods: {},
                    symptoms: {},
                    journal: {},
                    settings: {
                        cycleLength: 28,
                        periodLength: 5,
                        notifications: true
                    }
                };
                this.saveData();
                location.reload();
            }
        });
    }



    setupMusicToggle() {
        const musicBtn = document.getElementById('music-toggle');
        const musicIcon = document.getElementById('music-icon');
        const audio = document.getElementById('background-music');
        let isPlaying = false;

        musicBtn.addEventListener('click', () => {
            if (isPlaying) {
                audio.pause();
                musicIcon.textContent = '🎵';
                isPlaying = false;
            } else {
                // Note: Audio playback might be blocked by browser autoplay policies
                audio.play().catch(() => {
                    this.showNotification('Please interact with the page first to enable music', 'warning');
                });
                musicIcon.textContent = '🔇';
                isPlaying = true;
            }
        });
    }

    setupBottomNav() {
        const navItems = document.querySelectorAll('.nav-item');

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');

                const view = item.dataset.view;
                this.switchView(view);
            });
        });
    }

    switchView(view) {
        const sections = document.querySelectorAll('.main-content > section');

        switch (view) {
            case 'home':
                sections.forEach(s => s.style.display = 'block');
                break;
            case 'calendar':
                sections.forEach(s => s.style.display = 'none');
                document.querySelector('.calendar-section').style.display = 'block';
                break;
            case 'insights':
                sections.forEach(s => s.style.display = 'none');
                document.querySelector('.cycle-overview').style.display = 'block';
                break;
            case 'journal':
                sections.forEach(s => s.style.display = 'none');
                document.querySelector('.journal-section').style.display = 'block';
                document.querySelector('.check-in-card').style.display = 'block';
                break;
        }
    }

    updateUI() {
        this.updateCycleInfo();
        this.updateCalendar();
    }

    getTodayKey() {
        return new Date().toISOString().split('T')[0];
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: ${type === 'success' ? 'var(--color-success)' : type === 'warning' ? 'var(--color-warning)' : 'var(--color-danger)'};
            color: var(--color-text-primary);
            padding: 1rem 1.5rem;
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.lunaCycle = new LunaCycle();
});

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {
            // Service worker registration failed, but app still works
        });
    });
}
