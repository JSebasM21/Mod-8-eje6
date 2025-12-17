// =====================================
// CLASE PRINCIPAL DEL RELOJ
// =====================================
class ChronosPro {
    constructor() {
        // Estado de la aplicación
        this.is24HourFormat = false;
        this.isDarkMode = false;
        this.userName = localStorage.getItem('userName') || '';
        this.accentColor = localStorage.getItem('accentColor') || '#3b82f6';
        this.soundEnabled = localStorage.getItem('soundEnabled') === 'true';
        this.stopwatchStart = Date.now();
        
        // Referencias a elementos del DOM
        this.initializeElements();
        
        // Inicializar la aplicación
        this.init();
    }
    
    // =====================================
    // INICIALIZACIÓN
    // =====================================
    initializeElements() {
        // Elementos del reloj
        this.hoursElement = document.getElementById('hours');
        this.minutesElement = document.getElementById('minutes');
        this.secondsElement = document.getElementById('seconds');
        this.periodElement = document.getElementById('period');
        this.dateElement = document.getElementById('date');
        this.timezoneElement = document.getElementById('timezone');
        this.greetingElement = document.getElementById('greeting');
        this.greetingNameElement = document.getElementById('greetingName');
        this.greetingIconElement = document.getElementById('greetingIcon');
        
        // Botones de control
        this.formatToggle = document.getElementById('formatToggle');
        this.formatText = document.getElementById('formatText');
        this.themeToggle = document.getElementById('themeToggle');
        this.fullscreenToggle = document.getElementById('fullscreenToggle');
        
        // Estadísticas
        this.dayOfYearElement = document.getElementById('dayOfYear');
        this.weekNumberElement = document.getElementById('weekNumber');
        this.secondsTodayElement = document.getElementById('secondsToday');
        this.timeRemainingElement = document.getElementById('timeRemaining');
        this.yearProgressElement = document.getElementById('yearProgress');
        this.yearProgressText = document.getElementById('yearProgressText');
        this.dayProgressElement = document.getElementById('dayProgress');
        this.dayProgressText = document.getElementById('dayProgressText');
        
        // Información adicional
        this.nextEventElement = document.getElementById('nextEvent');
        this.stopwatchElement = document.getElementById('stopwatch');
        this.eventsTodayElement = document.getElementById('eventsToday');
        this.resetStopwatchBtn = document.getElementById('resetStopwatch');
        
        // Modal y configuración
        this.settingsModal = document.getElementById('settingsModal');
        this.closeSettingsBtn = document.getElementById('closeSettings');
        this.userNameInput = document.getElementById('userName');
        this.colorOptions = document.querySelectorAll('.color-option');
        this.soundToggle = document.getElementById('soundToggle');
        this.saveSettingsBtn = document.getElementById('saveSettings');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.aboutBtn = document.getElementById('aboutBtn');
        
        // Notificaciones
        this.notificationContainer = document.getElementById('notificationContainer');
        
        // Fullscreen
        this.isFullscreen = false;
    }
    
    init() {
        this.setupEventListeners();
        this.applySavedSettings();
        this.updateClock();
        this.startClock();
        this.updateStats();
        this.updateStopwatch();
        this.applyAccentColor();
        this.loadNextEvent();
        this.loadEventsToday();
    }
    
    // =====================================
    // MANEJO DE EVENTOS
    // =====================================
    setupEventListeners() {
        // Botones de control
        this.formatToggle.addEventListener('click', () => this.toggleTimeFormat());
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.fullscreenToggle.addEventListener('click', () => this.toggleFullscreen());
        
        // Configuración
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.closeSettingsBtn.addEventListener('click', () => this.closeSettings());
        this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        this.aboutBtn.addEventListener('click', () => this.showAbout());
        
        // Color picker
        this.colorOptions.forEach(option => {
            option.addEventListener('click', (e) => this.selectColor(e.target.dataset.color));
        });
        
        // Cronómetro
        this.resetStopwatchBtn.addEventListener('click', () => this.resetStopwatch());
        
        // Cerrar modal haciendo clic fuera
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) this.closeSettings();
        });
        
        // Atajos de teclado
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
        
        // Detectar cambios en fullscreen
        document.addEventListener('fullscreenchange', () => {
            this.isFullscreen = !!document.fullscreenElement;
            this.updateFullscreenButton();
        });
    }
    
    // =====================================
    // FUNCIONES DEL RELOJ
    // =====================================
    updateClock() {
        const now = new Date();
        
        // Obtener componentes de tiempo
        let hours = now.getHours();
        const minutes = now.getMinutes();
        const seconds = now.getSeconds();
        
        // Determinar período (AM/PM)
        const period = hours >= 12 ? 'PM' : 'AM';
        
        // Convertir a formato 12h si es necesario
        if (!this.is24HourFormat) {
            hours = hours % 12 || 12; // Convertir 0 a 12
            this.periodElement.textContent = period;
            this.periodElement.style.display = 'block';
        } else {
            this.periodElement.style.display = 'none';
        }
        
        // Formatear con ceros a la izquierda
        const hoursStr = String(hours).padStart(2, '0');
        const minutesStr = String(minutes).padStart(2, '0');
        const secondsStr = String(seconds).padStart(2, '0');
        
        // Actualizar elementos del DOM con animaciones
        this.animateNumberChange(this.hoursElement, hoursStr);
        this.animateNumberChange(this.minutesElement, minutesStr);
        this.animateNumberChange(this.secondsElement, secondsStr);
        
        // Actualizar otros componentes
        this.updateDate(now);
        this.updateGreeting(now.getHours());
        this.updateTimezone();
        
        // Actualizar cada segundo
        setTimeout(() => this.updateClock(), 1000 - Date.now() % 1000);
    }
    
    animateNumberChange(element, newValue) {
        if (element.textContent !== newValue) {
            element.style.transform = 'translateY(-10px)';
            element.style.opacity = '0.5';
            
            setTimeout(() => {
                element.textContent = newValue;
                element.style.transform = 'translateY(0)';
                element.style.opacity = '1';
            }, 150);
        }
    }
    
    startClock() {
        // Primera actualización inmediata
        this.updateClock();
        
        // Actualizar estadísticas cada segundo
        setInterval(() => {
            this.updateStats();
            this.updateStopwatch();
        }, 1000);
    }
    
    updateDate(date) {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        
        const dateString = date.toLocaleDateString('es-ES', options);
        const capitalizedDate = dateString.charAt(0).toUpperCase() + dateString.slice(1);
        
        this.dateElement.querySelector('span').textContent = capitalizedDate;
    }
    
    updateGreeting(hour) {
        let greeting, icon;
        
        if (hour >= 5 && hour < 12) {
            greeting = 'Buenos días';
            icon = 'fa-sun';
        } else if (hour >= 12 && hour < 19) {
            greeting = 'Buenas tardes';
            icon = 'fa-cloud-sun';
        } else {
            greeting = 'Buenas noches';
            icon = 'fa-moon';
        }
        
        // Actualizar saludo con animación
        if (this.greetingElement.querySelector('.greeting-time').textContent !== greeting) {
            this.greetingElement.querySelector('.greeting-time').style.opacity = '0';
            setTimeout(() => {
                this.greetingElement.querySelector('.greeting-time').textContent = greeting;
                this.greetingElement.querySelector('.greeting-time').style.opacity = '1';
                this.greetingIconElement.className = `fas ${icon}`;
            }, 150);
        }
        
        // Actualizar nombre si existe
        if (this.userName) {
            this.greetingNameElement.textContent = `, ${this.userName}`;
        } else {
            this.greetingNameElement.textContent = '';
        }
    }
    
    updateTimezone() {
        const offset = new Date().getTimezoneOffset();
        const hours = Math.abs(Math.floor(offset / 60));
        const minutes = Math.abs(offset % 60);
        const sign = offset <= 0 ? '+' : '-';
        const timezone = `UTC${sign}${hours}${minutes > 0 ? ':' + String(minutes).padStart(2, '0') : ''}`;
        
        this.timezoneElement.textContent = timezone;
    }
    
    // =====================================
    // ESTADÍSTICAS
    // =====================================
    updateStats() {
        const now = new Date();
        
        // Día del año
        const dayOfYear = this.getDayOfYear(now);
        this.dayOfYearElement.textContent = String(dayOfYear).padStart(3, '0');
        
        // Progreso del año
        const yearProgress = (dayOfYear / 365) * 100;
        this.yearProgressElement.style.width = `${yearProgress}%`;
        this.yearProgressText.textContent = `${yearProgress.toFixed(1)}%`;
        
        // Número de semana
        const weekNumber = this.getWeekNumber(now);
        this.weekNumberElement.textContent = String(weekNumber).padStart(2, '0');
        
        // Segundos transcurridos hoy
        const secondsToday = this.getSecondsToday(now);
        this.secondsTodayElement.textContent = secondsToday.toLocaleString('es-ES');
        
        // Progreso del día
        const dayProgress = (secondsToday / 86400) * 100;
        this.dayProgressElement.style.width = `${dayProgress}%`;
        this.dayProgressText.textContent = `${dayProgress.toFixed(1)}%`;
        
        // Tiempo restante hasta medianoche
        const timeRemaining = 86400 - secondsToday;
        const hoursRemaining = Math.floor(timeRemaining / 3600);
        const minutesRemaining = Math.floor((timeRemaining % 3600) / 60);
        const secondsRemaining = timeRemaining % 60;
        
        this.timeRemainingElement.textContent = 
            `${String(hoursRemaining).padStart(2, '0')}:` +
            `${String(minutesRemaining).padStart(2, '0')}:` +
            `${String(secondsRemaining).padStart(2, '0')}`;
    }
    
    getDayOfYear(date) {
        const start = new Date(date.getFullYear(), 0, 0);
        const diff = date - start;
        const oneDay = 1000 * 60 * 60 * 24;
        return Math.floor(diff / oneDay);
    }
    
    getWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    }
    
    getSecondsToday(date) {
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const seconds = date.getSeconds();
        return (hours * 3600) + (minutes * 60) + seconds;
    }
    
    // =====================================
    // CRONÓMETRO
    // =====================================
    updateStopwatch() {
        const elapsed = Date.now() - this.stopwatchStart;
        const hours = Math.floor(elapsed / 3600000);
        const minutes = Math.floor((elapsed % 3600000) / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        
        this.stopwatchElement.textContent = 
            `${String(hours).padStart(2, '0')}:` +
            `${String(minutes).padStart(2, '0')}:` +
            `${String(seconds).padStart(2, '0')}`;
    }
    
    resetStopwatch() {
        this.stopwatchStart = Date.now();
        this.showNotification('Cronómetro reiniciado', 'info');
    }
    
    // =====================================
    // EVENTOS Y RECORDATORIOS
    // =====================================
    loadNextEvent() {
        // Simular próximos eventos
        const events = [
            { time: 2, name: 'Reunión de equipo' },
            { time: 5, name: 'Almuerzo' },
            { time: 8, name: 'Gimnasio' }
        ];
        
        const nextEvent = events[Math.floor(Math.random() * events.length)];
        this.nextEventElement.textContent = `${nextEvent.time} horas (${nextEvent.name})`;
    }
    
    loadEventsToday() {
        // Simular eventos del día
        const eventCount = Math.floor(Math.random() * 5);
        this.eventsTodayElement.textContent = eventCount;
    }
    
    // =====================================
    // CONFIGURACIÓN Y PERSONALIZACIÓN
    // =====================================
    toggleTimeFormat() {
        this.is24HourFormat = !this.is24HourFormat;
        localStorage.setItem('timeFormat', this.is24HourFormat ? '24h' : '12h');
        
        if (this.is24HourFormat) {
            this.formatText.textContent = 'Cambiar a 12h';
        } else {
            this.formatText.textContent = 'Cambiar a 24h';
        }
        
        this.showNotification(`Formato cambiado a ${this.is24HourFormat ? '24 horas' : '12 horas'}`, 'info');
        this.updateClock();
    }
    
    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        const theme = this.isDarkMode ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        // Actualizar icono
        const icon = this.themeToggle.querySelector('i');
        const text = this.themeToggle.querySelector('span');
        
        if (this.isDarkMode) {
            icon.className = 'fas fa-sun';
            text.textContent = 'Modo Claro';
        } else {
            icon.className = 'far fa-moon';
            text.textContent = 'Modo Oscuro';
        }
        
        this.showNotification(`Modo ${this.isDarkMode ? 'oscuro' : 'claro'} activado`, 'info');
    }
    
    toggleFullscreen() {
        if (!this.isFullscreen) {
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen();
            } else if (document.documentElement.webkitRequestFullscreen) {
                document.documentElement.webkitRequestFullscreen();
            } else if (document.documentElement.msRequestFullscreen) {
                document.documentElement.msRequestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    }
    
    updateFullscreenButton() {
        const icon = this.fullscreenToggle.querySelector('i');
        const text = this.fullscreenToggle.querySelector('span');
        
        if (this.isFullscreen) {
            icon.className = 'fas fa-compress';
            text.textContent = 'Salir de Pantalla Completa';
        } else {
            icon.className = 'fas fa-expand';
            text.textContent = 'Pantalla Completa';
        }
    }
    
    applySavedSettings() {
        // Tema
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.isDarkMode = savedTheme === 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // Formato de tiempo
        const savedFormat = localStorage.getItem('timeFormat') || '12h';
        this.is24HourFormat = savedFormat === '24h';
        
        // Nombre de usuario
        if (this.userName) {
            this.userNameInput.value = this.userName;
        }
        
        // Sonido
        this.soundToggle.checked = this.soundEnabled;
        
        // Actualizar UI
        this.updateThemeButton();
        this.updateFormatButton();
    }
    
    updateThemeButton() {
        const icon = this.themeToggle.querySelector('i');
        const text = this.themeToggle.querySelector('span');
        
        if (this.isDarkMode) {
            icon.className = 'fas fa-sun';
            text.textContent = 'Modo Claro';
        } else {
            icon.className = 'far fa-moon';
            text.textContent = 'Modo Oscuro';
        }
    }
    
    updateFormatButton() {
        if (this.is24HourFormat) {
            this.formatText.textContent = 'Cambiar a 12h';
        } else {
            this.formatText.textContent = 'Cambiar a 24h';
        }
    }
    
    openSettings() {
        this.settingsModal.classList.add('show');
        this.userNameInput.focus();
    }
    
    closeSettings() {
        this.settingsModal.classList.remove('show');
    }
    
    selectColor(color) {
        this.colorOptions.forEach(option => {
            option.classList.remove('active');
            if (option.dataset.color === color) {
                option.classList.add('active');
            }
        });
        
        this.accentColor = color;
        this.applyAccentColor();
    }
    
    applyAccentColor() {
        document.documentElement.style.setProperty('--accent-clock', this.accentColor);
        document.documentElement.style.setProperty('--accent-primary', this.accentColor);
        
        // Actualizar gradiente basado en el color
        const darkerColor = this.darkenColor(this.accentColor, 20);
        const gradient = `linear-gradient(135deg, ${this.accentColor} 0%, ${darkerColor} 100%)`;
        document.documentElement.style.setProperty('--gradient-clock', gradient);
    }
    
    darkenColor(color, percent) {
        const num = parseInt(color.slice(1), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = (num >> 8 & 0x00FF) - amt;
        const B = (num & 0x0000FF) - amt;
        
        return `#${(0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
                (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
                (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1)}`;
    }
    
    saveSettings() {
        this.userName = this.userNameInput.value.trim();
        this.soundEnabled = this.soundToggle.checked;
        
        // Guardar en localStorage
        localStorage.setItem('userName', this.userName);
        localStorage.setItem('accentColor', this.accentColor);
        localStorage.setItem('soundEnabled', this.soundEnabled);
        
        // Actualizar interfaz
        this.updateGreeting(new Date().getHours());
        this.closeSettings();
        
        this.showNotification('Configuración guardada correctamente', 'success');
    }
    
    showAbout() {
        this.showNotification('Chronos Pro v2.0 • Desarrollado con ❤️', 'info');
    }
    
    // =====================================
    // NOTIFICACIONES
    // =====================================
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        let icon;
        switch(type) {
            case 'success':
                icon = '<i class="fas fa-check-circle"></i>';
                break;
            case 'error':
                icon = '<i class="fas fa-exclamation-circle"></i>';
                break;
            case 'warning':
                icon = '<i class="fas fa-exclamation-triangle"></i>';
                break;
            default:
                icon = '<i class="fas fa-info-circle"></i>';
        }
        
        notification.innerHTML = `${icon} <span>${message}</span>`;
        
        this.notificationContainer.appendChild(notification);
        
        // Auto-eliminar después de 3 segundos
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // =====================================
    // ATAJOS DE TECLADO
    // =====================================
    handleKeyboardShortcuts(e) {
        // Ignorar si el usuario está escribiendo
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        switch(e.key.toLowerCase()) {
            case 'f':
                e.preventDefault();
                this.toggleFullscreen();
                break;
            case 't':
                e.preventDefault();
                this.toggleTimeFormat();
                break;
            case 'd':
                e.preventDefault();
                this.toggleTheme();
                break;
            case 's':
                e.preventDefault();
                this.openSettings();
                break;
            case 'escape':
                if (this.settingsModal.classList.contains('show')) {
                    this.closeSettings();
                }
                break;
        }
    }
    
    // =====================================
    // INICIALIZAR APLICACIÓN
    // =====================================
    static init() {
        // Crear instancia singleton
        if (!window.chronosPro) {
            window.chronosPro = new ChronosPro();
        }
        return window.chronosPro;
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    ChronosPro.init();
    
    // Mostrar mensaje de bienvenida
    setTimeout(() => {
        window.chronosPro.showNotification('¡Chronos Pro iniciado! Presiona S para configurar', 'info');
    }, 1000);
});

// Manejar errores globales
window.addEventListener('error', (e) => {
    console.error('Error en Chronos Pro:', e.error);
});

// Exportar para uso global (si es necesario)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChronosPro;
}