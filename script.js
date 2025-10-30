// Global variables
let currentMode = 'study';
let score = 0;
let answeredQuestions = new Set();
let currentQuestionIndex = 0;
let timerInterval = null;
let startTime = null;
let currentTheme = 'light';
let userStats = {
    totalAttempts: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    timeSpent: 0,
    topicsPerformance: {}
};

// Theme Management System
class ThemeManager {
    constructor() {
        this.themes = {
            light: {
                name: 'Açık Tema',
                icon: 'fa-moon',
                buttonText: 'Koyu Tema'
            },
            dark: {
                name: 'Koyu Tema',
                icon: 'fa-sun',
                buttonText: 'Açık Tema'
            }
        };
        this.init();
    }

    init() {
        // Detect system theme preference
        const systemTheme = this.detectSystemTheme();
        const savedTheme = localStorage.getItem('preferredTheme');
        
        // Use saved theme if exists, otherwise use system theme
        currentTheme = savedTheme || systemTheme;
        this.applyTheme(currentTheme);
        this.updateThemeButton();
        
        // Listen for system theme changes
        this.watchSystemTheme();
    }

    detectSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    watchSystemTheme() {
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addEventListener('change', (e) => {
                // Only change theme if user hasn't explicitly set one
                if (!localStorage.getItem('preferredTheme')) {
                    const newTheme = e.matches ? 'dark' : 'light';
                    currentTheme = newTheme;
                    this.applyTheme(currentTheme);
                    this.updateThemeButton();
                }
            });
        }
    }

    applyTheme(theme) {
        const root = document.documentElement;
        
        if (theme === 'dark') {
            root.setAttribute('data-theme', 'dark');
            document.body.classList.add('dark-theme');
            document.body.classList.remove('light-theme');
            
            // Force update all white backgrounds in dark theme
            this.forceUpdateWhiteBackgrounds();
        } else {
            root.removeAttribute('data-theme');
            document.body.classList.add('light-theme');
            document.body.classList.remove('dark-theme');
        }
        
        // Add transition effect
        document.body.style.transition = 'all 0.15s ease';
        
        // Update meta theme-color for mobile browsers
        this.updateMetaThemeColor(theme);
        
        // Emit theme change event
        this.emitThemeChange(theme);
    }

    forceUpdateWhiteBackgrounds() {
        // NUCLEAR SOLUTION: Force ALL elements to transparent in dark theme
        const allElements = document.querySelectorAll('*');
        
        allElements.forEach(element => {
            // Skip elements that should keep their background
            const allowedClasses = [
                'topic-card', 'question-card', 'study-mode', 'exam-mode', 
                'gradient-bg', 'bg-purple-600', 'bg-blue-600', 'bg-green-600',
                'bg-red-600', 'bg-yellow-600', 'bg-orange-600', 'bg-indigo-600',
                'bg-gradient-to-r', 'bg-red-500'
            ];
            
            const tagName = element.tagName.toLowerCase();
            const hasAllowedClass = allowedClasses.some(cls => element.classList.contains(cls));
            const isStructural = ['body', 'main', 'header', 'footer'].includes(tagName);
            
            if (!hasAllowedClass && !isStructural) {
                // NUCLEAR: Force transparent background
                element.style.setProperty('background-color', 'transparent', 'important');
                element.style.setProperty('background', 'transparent', 'important');
            }
        });
        
        // Force body and main to dark background
        document.body.style.setProperty('background-color', 'var(--bg-primary)', 'important');
        document.querySelector('main')?.style.setProperty('background-color', 'var(--bg-primary)', 'important');
    }

    updateMetaThemeColor(theme) {
        let themeColor = '#1e3a8a'; // Default blue
        if (theme === 'dark') {
            themeColor = '#1e1b4b'; // Dark blue
        }
        
        // Update or create theme-color meta tag
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        metaThemeColor.content = themeColor;
    }

    updateThemeButton() {
        const themeIcon = document.getElementById('themeIcon');
        const themeText = document.getElementById('themeText');
        
        if (themeIcon && themeText) {
            const theme = this.themes[currentTheme];
            themeIcon.className = `fas ${theme.icon} text-yellow-300`;
            themeText.textContent = theme.buttonText;
        }
    }

    toggleTheme() {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(currentTheme);
        this.updateThemeButton();
        
        // Save user preference
        localStorage.setItem('preferredTheme', currentTheme);
        
        // Add animation effect
        this.addToggleAnimation();
    }

    addToggleAnimation() {
        const button = document.getElementById('themeToggle');
        if (button) {
            button.classList.add('scale-95');
            setTimeout(() => {
                button.classList.remove('scale-95');
                button.classList.add('scale-105');
                setTimeout(() => {
                    button.classList.remove('scale-105');
                }, 75);
            }, 50);
        }
    }

    emitThemeChange(theme) {
        const event = new CustomEvent('themeChanged', {
            detail: { theme: theme }
        });
        document.dispatchEvent(event);
    }

    getCurrentTheme() {
        return currentTheme;
    }

    setTheme(theme) {
        if (this.themes[theme]) {
            currentTheme = theme;
            this.applyTheme(theme);
            this.updateThemeButton();
            localStorage.setItem('preferredTheme', theme);
        }
    }
}

// Initialize theme manager
const themeManager = new ThemeManager();

// Global theme toggle function
function toggleTheme() {
    themeManager.toggleTheme();
}

// Enhanced questions database with more detailed explanations
const questions = {
    'din-bilim': [
        {
            question: "Aşağıdakilerden hangisi İslam'da din-bilim ilişkisini doğru açıklar?",
            options: [
                "Din ve bilim birbirine zıtdır, biri seçilmelidir",
                "Kur'an bilimsel gerçeklerle çelişir",
                "Vahiy ve akıl (bilim) arasında çelişki yoktur, birbirini tamamlar",
                "Bilimsel çalışmak günah sayılır"
            ],
            correct: 2,
            explanation: "İslam'da vahiy (Kur'an ve Sünnet) ile akıl (bilim) arasında çelişki yoktur. Kainat, Allah'ın sanatını gösteren bir kitap gibidir ve bilimsel araştırma bu kitabı okumaktır. Hz. Peygamber'in 'İlim Çin'de de olsa gidin alın' sözü bilimin teşvik edildiğini gösterir.",
            difficulty: "Orta",
            topic: "Temel İlkeler"
        }
    ],
    'gelisim-sureci': [
        {
            question: "İslam medeniyetinde bilimin altın çağı hangi dönemde yaşanmıştır?",
            options: [
                "Hz. Peygamber Dönemi",
                "Dört Halife Dönemi", 
                "Emeviler Dönemi",
                "Abbâsiler Dönemi"
            ],
            correct: 3,
            explanation: "Abbâsiler Dönemi (750-1258) İslam medeniyetinde bilimin altın çağı olarak kabul edilir. Bağdat bilim merkezi haline gelmiş, Beytü'l-Hikme kurulmuş ve tercüme hareketleri zirveye ulaşmıştır. Bu dönemde El-Harizmi, İbn Sina, El-Biruni gibi büyük alimler yetişmiştir.",
            difficulty: "Kolay",
            topic: "Dönemler"
        }
    ],
    'egitim-kurumlari': [
        {
            question: "Aşağıdakilerden hangisi İslam medeniyetindeki ilk eğitim yerlerindendir?",
            options: [
                "Sadece saraylar",
                "Mescitler ve camiler",
                "Sadece kütüphaneler",
                "Özel okullar"
            ],
            correct: 1,
            explanation: "İslam medeniyetinde ilk eğitim yerleri mescitler ve camiler olmuştur. İbadet ve ilim eğitimi aynı çatı altında yapılmıştır. Mescid-i Nebevi ilk eğitim merkezi olarak kabul edilir. Daha sonra medreseler, kütüphaneler ve darüşşifalar gibi kurumlar geliştirilmiştir.",
            difficulty: "Kolay",
            topic: "İlk Eğitim Yerleri"
        },
        {
            question: "Beytü'l-Hikme nerede ve hangi halife döneminde kurulmuştur?",
            options: [
                "Şam'da, Emeviler döneminde",
                "Bağdat'ta, Memun döneminde", 
                "Kahire'de, Fatımiler döneminde",
                "Semerkand'ta, Timur döneminde"
            ],
            correct: 1,
            explanation: "Beytü'l-Hikme (Bilim Evi) Bağdat'ta Halife Memun döneminde kurulmuştur. Dünyanın en büyük ilim merkezi olmuş, kütüphane, çeviri merkezi ve araştırma enstitüsü olarak hizmet vermiştir. Yunanca, Farsça, Sanskritçe eserler Arapçaya çevrilmiştir.",
            difficulty: "Orta",
            topic: "Büyük Kurumlar"
        },
        {
            question: "Nizamiye medreselerini kim kurmuştur?",
            options: [
                "Halife Memun",
                "Sultan Alparslan",
                "Nizamülmülk",
                "Ulug Bey"
            ],
            correct: 2,
            explanation: "Nizamiye medreseleri Selçuklu veziri Nizamülmülk tarafından 11. yüzyılda kurulmuştur. Bağdat, Nişabur, Rey, İsfahan, Basra, Musul, Belh gibi şehirlerde açılmıştır. İslam dünyasında sistemli yüksek eğitin öncüsü olmuştur.",
            difficulty: "Orta",
            topic: "Medreseler"
        },
        {
            question: "Hala faaliyet gösteren en eski İslam üniversitesi hangisidir?",
            options: [
                "Beytü'l-Hikme",
                "El-Ezher",
                "Nizamiye Medresesi",
                "Darüşşifa"
            ],
            correct: 1,
            explanation: "El-Ezher Üniversitesi 970 yılında Kahire'de Fatımiler döneminde kurulmuştur. Hala faaliyet gösteren dünyanın en eski üniversitesidir. Başlangıçta Şii bir eğitim merkezi iken zamanla Sünni eğitim kurumuna dönüşmüştür.",
            difficulty: "Orta",
            topic: "Tarihi Kurumlar"
        },
        {
            question: "Darüşşifaların İslam medeniyetindeki işlevi aşağıdakilerden hangisidir?",
            options: [
                "Sadece ibadet yeri",
                "Hasta tedavisi ve tıp eğitimi merkezi",
                "Sadece kitap kopyalama yeri",
                "Astronomi gözlem merkezi"
            ],
            correct: 1,
            explanation: "Darüşşifalar hastaların tedavi edildiği ve aynı zamanda hekim adaylarının eğitim aldığı tıp merkezleriydi. Şam'daki Nureddin Zengi Darüşşifası bunun en güzel örneğidir. Modern hastanelerin öncüsü sayılırlar.",
            difficulty: "Kolay",
            topic: "Darüşşifalar"
        },
        {
            question: "Aşağıdakilerden hangisi bir rasathane değildir?",
            options: [
                "Bağdat Rasathanesi",
                "Semerkand Rasathanesi",
                "El-Ezher",
                "Marakeş Rasathanesi"
            ],
            correct: 2,
            explanation: "El-Ezher bir üniversite ve medrese olup rasathane değildir. Diğer seçenekler ise İslam medeniyetinde kurulmuş önemli astronomi gözlemleri merkezleridir. Rasathaneler astronomi ve matematik çalışmaları için kullanılıyordu.",
            difficulty: "Kolay",
            topic: "Rasathaneler"
        }
    ],
    'ozgun-calismalar': [
        {
            question: "Cebir bilimini kuran ve 'algoritma' terimini veren alim kimdir?",
            options: [
                "Omar Hayyam",
                "El-Harizmi",
                "El-Battani",
                "İbnü'l-Heysem"
            ],
            correct: 1,
            explanation: "El-Harizmi cebir bilimini kurmuş ve 'el-Cebr ve'l-Mukabele' adlı eseriyle bu alana temel atmıştır. Adından türeyen 'algoritma' terimi matematiğe katkısıdır. 'Cebir' kelimesi de eserinin adından gelmektedir.",
            difficulty: "Kolay",
            topic: "Matematik"
        },
        {
            question: "Tıp alanında 'El-Kanun fi't-Tıb' adlı eseri yazan alim kimdir?",
            options: [
                "Er-Razi",
                "El-Zehravi",
                "İbn Sina",
                "İbn Nefis"
            ],
            correct: 2,
            explanation: "İbn Sina (Avicenna) 'El-Kanun fi't-Tıb' (Tıp Kanunu) adlı eseriyle tıp tarihinde devrim yaratmıştır. Bu eser yüzyıllarca Avrupa üniversitelerinde ders kitabı olarak kullanılmıştır. 5 ciltlik bu eser tıbbın tüm alanlarını kapsar.",
            difficulty: "Kolay",
            topic: "Tıp"
        },
        {
            question: "Kan dolaşımını ilk kez tanımlayan Müslüman alim kimdir?",
            options: [
                "İbn Sina",
                "Er-Razi",
                "İbn Nefis",
                "El-Zehravi"
            ],
            correct: 2,
            explanation: "İbn Nefis 13. yüzyılda kan dolaşımını ilk kez doğru olarak tanımlamıştır. William Harvey'den 400 yıl önce bu keşfi yapmıştır. 'Şerhü't-Tasrif' adlı eserinde küçük kan dolaşımını açıklamıştır.",
            difficulty: "Orta",
            topic: "Tıp"
        },
        {
            question: "Optik biliminin kurucusu kabul edilen ve 'Kitabü'l-Menazır' adlı eseri yazan alim kimdir?",
            options: [
                "El-Cezeri",
                "El-Biruni",
                "İbnü'l-Heysem",
                "Abbas ibn Firnas"
            ],
            correct: 2,
            explanation: "İbnü'l-Heysem (Alhazen) 'Kitabü'l-Menazır' (Optik Kitabı) adlı eseriyle modern optik biliminin kurucusu kabul edilir. Işığın doğasını ve görme sürecini bilimsel olarak açıklamıştır. Kamera obscura prensibini keşfetmiştir.",
            difficulty: "Orta",
            topic: "Fizik"
        },
        {
            question: "Dünyanın çevresini (çapını) çok hassas bir şekilde hesaplayan alim kimdir?",
            options: [
                "El-Battani",
                "El-Biruni",
                "Ulug Bey",
                "El-Sufi"
            ],
            correct: 1,
            explanation: "El-Biruni matematrik yöntemlerle Dünya'nın çevresini çok hassas bir şekilde hesaplamıştır. Modern değere %1 yakın sonuç elde etmiştir. 'Tahdidü Nihayeti'l-Emin' adlı eserinde bu hesaplamayı açıklamıştır.",
            difficulty: "Orta",
            topic: "Astronomi"
        },
        {
            question: "Çiçek hastalığını ilk kez tanımlayan ve aşının öncülüğünü yapan alim kimdir?",
            options: [
                "İbn Sina",
                "Er-Razi (Rhazes)",
                "El-Zehravi",
                "El-Beytar"
            ],
            correct: 1,
            explanation: "Er-Razi çiçek hastalığını ilk kez bilimsel olarak tanımlamıştır. Hastalığın klinik belirtilerini açıklamış ve tedavi yöntemleri geliştirmiştir. 'El-Havi' adlı eserinde bu hastalığı detaylı olarak incelemiştir.",
            difficulty: "Orta",
            topic: "Tıp"
        }
    ]
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    showStudyMode();
    loadUserStats();
    initializeAnimations();
});

// Load user statistics from localStorage
function loadUserStats() {
    const saved = localStorage.getItem('examStats');
    if (saved) {
        userStats = JSON.parse(saved);
    }
}

// Save user statistics to localStorage
function saveUserStats() {
    localStorage.setItem('examStats', JSON.stringify(userStats));
}

// Initialize animations
function initializeAnimations() {
    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add intersection observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe all sections
    document.querySelectorAll('section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
}

// Set study mode with enhanced features
function setStudyMode(mode) {
    currentMode = mode;
    const studyBtn = document.getElementById('studyBtn');
    const examBtn = document.getElementById('examBtn');
    const realisticBtn = document.getElementById('realisticBtn');
    const studyContent = document.getElementById('studyContent');
    const practiceContent = document.getElementById('practiceContent');

    if (mode === 'study') {
        studyBtn.className = 'study-mode py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition transform hover:scale-105';
        examBtn.className = 'bg-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition';
        realisticBtn.className = 'bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-700 transition';
        studyContent.classList.remove('hidden');
        practiceContent.classList.add('hidden');
        stopTimer();
    } else if (mode === 'exam') {
        studyBtn.className = 'bg-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition';
        examBtn.className = 'exam-mode py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition transform hover:scale-105';
        realisticBtn.className = 'bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-700 transition';
        studyContent.classList.add('hidden');
        practiceContent.classList.remove('hidden');
        loadQuestions();
        startTimer();
    } else if (mode === 'realistic') {
        studyBtn.className = 'bg-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition';
        examBtn.className = 'bg-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition';
        realisticBtn.className = 'bg-purple-700 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-800 transition transform hover:scale-105';
        studyContent.classList.add('hidden');
        practiceContent.classList.remove('hidden');
        loadRealisticQuestions();
        startTimer();
    }
}

// Show study mode
function showStudyMode() {
    setStudyMode('study');
}

// Load realistic exam questions
function loadRealisticQuestions() {
    const container = document.getElementById('questionsContainer');
    container.innerHTML = '';
    
    const realisticQuestions = [
        {
            topic: 'din-bilim',
            question: 'Aşağıdaki metni okuyunuz ve soruyu cevaplayınız:\n\n"İslam medeniyetinde bilim ve din birbirinin düşmanı değil, tamamlayıcısı olarak görülmüştür. Kur\'an-ı Kerim\'de "kainatı araştırın" anlamında birçok ayet mevcuttur. Peygamber Efendimiz (s.a.v.) "İlim Çin\'de de olsa arayınız" buyurmuştur. Bu anlayış, Müslüman bilim insanlarının bilimsel çalışmalara yönelmesinde önemli bir motivasyon kaynağı olmuştur."\n\nBu metne göre, İslam medeniyetinde bilim ve din ilişkisi nasıl bir temele dayanmaktadır?',
            options: [
                'Bilim ve dinin birbirinden ayrı olduğu',
                'Bilimin dine karşı olduğu',
                'Bilim ve dinin birbirini tamamladığı',
                'Dinin bilimsel çalışmaları engellediği'
            ],
            correct: 2,
            difficulty: 'Orta',
            explanation: 'Metinde açıkça belirtildiği gibi, İslam medeniyetinde bilim ve din birbirinin düşmanı değil, tamamlayıcısı olarak görülmüştür.'
        },
        {
            topic: 'gelisim-sureci',
            question: 'Aşağıdaki metni okuyunuz ve soruyu cevaplayınız:\n\n"İslam medeniyetinde bilimsel gelişim, Hz. Peygamber döneminde başlamış, Emeviler ve özellikle Abbasiler döneminde zirveye ulaşmıştır. Bağdat, Kurtuba, Şam gibi şehirler önemli bilim merkezleri haline gelmiştir. Bu dönemde çeviri faaliyetleri hızlanmış, antik Yunan ve Hint bilim eserleri Arapçaya kazandırılmıştır. Müslüman alimler bu eserleri yorumlayarak kendi özgün çalışmalarını ortaya koymuşlardır."\n\nBu metne göre, İslam medeniyetinde bilimsel gelişimin zirveye ulaşması hangi dönemde olmuştur?',
            options: [
                'Hz. Peygamber döneminde',
                'Emeviler döneminde',
                'Abbasiler döneminde',
                'Osmanlı döneminde'
            ],
            correct: 2,
            difficulty: 'Kolay',
            explanation: 'Metinde açıkça belirtildiği gibi, bilimsel gelişim özellikle Abbasiler döneminde zirveye ulaşmıştır.'
        },
        {
            topic: 'egitim-kurumlari',
            question: 'Mescid-i Nevi, İslam tarihinin ilk eğitim kurumlarından biri olarak kabul edilir. Hz. Peygamber (s.a.v.) bu mescitte hem ibadet hem de eğitim faaliyetleri yürütmüştür. Mescid-i Nevi\'nin eğitim işlevi aşağıdakilerden hangisidir?',
            options: [
                'Sadece dini eğitim vermek',
                'Hem dini hem de dünyevi eğitim vermek',
                'Sadece askeri eğitim vermek',
                'Sadece ticari eğitim vermek'
            ],
            correct: 1,
            difficulty: 'Kolay',
            explanation: 'Mescid-i Nevi, Hz. Peygamber döneminde hem dini hem de dünyevi eğitim verilen çok amaçlı bir kurumdu.'
        },
        {
            topic: 'egitim-kurumlari',
            question: 'Beytü\'l-Hikme, Abbasiler döneminde Bağdat\'ta kurulmuş olan kütüphane ve araştırma merkezidir. Bu kurumun en önemli özelliği nedir?',
            options: [
                'Sadece Kur\'an eğitim vermek',
                'Çeviri faaliyetleri ve bilimsel araştırmalar yapmak',
                'Sadece tıp eğitimi vermek',
                'Sadece hukuk eğitimi vermek'
            ],
            correct: 1,
            difficulty: 'Orta',
            explanation: 'Beytü\'l-Hikme, antik eserlerin çevirisi yapıldığı ve bilimsel araştırmaların yürütüldüğü önemli bir bilim merkezidir.'
        },
        {
            topic: 'egitim-kurumlari',
            question: 'Darü\'l-Hadis, hadis ilminin öğretildiği özel eğitim kurumlarıdır. Bu kurumlarda temel olarak ne öğretilirdi?',
            options: [
                'Sadece matematik',
                'Sadece tıp',
                'Hz. Peygamber\'in söz ve eylemleri',
                'Sadece astronomi'
            ],
            correct: 2,
            difficulty: 'Kolay',
            explanation: 'Darü\'l-Hadis kurumları, adından da anlaşılacağı gibi Hz. Peygamber\'in söz ve eylemlerini (hadis) öğretmek için kurulmuştu.'
        },
        {
            topic: 'egitim-kurumlari',
            question: 'Medreseler, İslam medeniyetinde yükseköğretim kurumları olarak hizmet vermiştir. Medreselerde öğretilen temel dersler aşağıdakilerden hangisinde doğru sıralanmıştır?',
            options: [
                'Sadece matematik ve fen bilimleri',
                'Tıp, hukuk, matematik ve astronomi',
                'Dini ilimler, mantık, matematik ve fen bilimleri',
                'Sadece dini ilimler'
            ],
            correct: 2,
            difficulty: 'Orta',
            explanation: 'Medreselerde dini ilimlerin yanı sıra mantık, matematik, astronomi, tıp gibi dünyevi ilimler de öğretilmiştir.'
        },
        {
            topic: 'egitim-kurumlari',
            question: 'Kütüphaneler, İslam medeniyetinde bilginin korunması ve yayılması açısından önemli rol oynamıştır. İslam medeniyetindeki kütüphaneler Batı dünyasının kütüphanelerinden ne açıdan farklıydı?',
            options: [
                'Sadece dini kitaplar bulundurması',
                'Herkesin erişimine kapık olması',
                'Geniş koleksiyonları ve ücretsiz erişim imkanı',
                'Sadece elit kesimin kullanması'
            ],
            correct: 2,
            difficulty: 'Orta',
            explanation: 'İslam medeniyetindeki kütüphaneler geniş koleksiyonlara sahipti ve genellikle halka ücretsiz hizmet veriyordu.'
        },
        {
            topic: 'egitim-kurumlari',
            question: 'Observatuarlar (gözlemevleri), İslam astronomisinin gelişmesinde önemli rol oynamıştır. İslam medeniyetindeki gözlemevlerinin temel amacı nedir?',
            options: [
                'Sadece takvim yapmak',
                'Astronomik gözlemler ve hesaplamalar yapmak',
                'Sadece astroloji yapmak',
                'Sadece navigasyon için yön bulmak'
            ],
            correct: 1,
            difficulty: 'Orta',
            explanation: 'İslam gözlemevleri, astronomik gözlemler yapmak, yıldız konumlarını hesaplamak ve bilimsel veriler toplamak için kurulmuştu.'
        },
        {
            topic: 'ozgun-calismalar',
            question: 'Aşağıdaki Müslüman alimlerin özgün çalışmalarını inceleyiniz ve sınıflandırınız:\n\n• El-Biruni: Coğrafya, astronomi, matematik\n• İbn-i Sina: Tıp, felsefe\n• El-Harezmi: Cebir, matematik\n• İbn-i Rüşt: Felsefe, tıp\n• El-Zehravi: Cerrahi, tıp\n• Ömer Hayyam: Matematik, astronomi, şiir\n\nBu alimlerin çalışmaları aşağıdaki alanlara nasıl sınıflandırılır?\n1. Matematik ve Astronomi\n2. Tıp ve Felsefe\n3. Çok Disiplinli Çalışmalar',
            options: [
                '1: El-Harezmi, Ömer Hayyam | 2: İbn-i Sina, İbn-i Rüşt, El-Zehravi | 3: El-Biruni',
                '1: El-Biruni, El-Harezmi, Ömer Hayyam | 2: İbn-i Sina, İbn-i Rüşt, El-Zehravi | 3: Hiçbiri',
                '1: El-Harezmi | 2: İbn-i Sina, El-Zehravi | 3: El-Biruni, İbn-i Rüşt, Ömer Hayyam',
                '1: El-Biruni | 2: İbn-i Sina | 3: Diğer hepsi'
            ],
            correct: 1,
            difficulty: 'Zor',
            explanation: 'Matematik ve Astronomi: El-Biruni, El-Harezmi, Ömer Hayyam | Tıp ve Felsefe: İbn-i Sina, İbn-i Rüşt, El-Zehravi'
        },
        {
            topic: 'ozgun-calismalar',
            question: 'El-Harezmi\'nin "Cebir" adlı eseri, matematik tarihinde bir devrim yaratmıştır. Bu eserin özgün katkısı nedir?',
            options: [
                'Sadece geometri problemlerini çözmek',
                'Denklem çözme yöntemleri geliştirmek',
                'Sadece aritmetik işlem öğretmek',
                'Sadece sayıları saymak'
            ],
            correct: 1,
            difficulty: 'Orta',
            explanation: 'El-Harezmi, denklem çözme yöntemleri geliştirerek cebir bilimine temel atmıştır.'
        },
        {
            topic: 'ozgun-calismalar',
            question: 'İbn-i Sina\'nın "El-Kanun fi\'t-Tıb" eseri, 600 yıl boyunca tıp fakültelerinde ders kitabı olarak kullanılmıştır. Bu eserin özgün özelliği nedir?',
            options: [
                'Sadece bitkisel tedaviler içermesi',
                'Kapsamlı tıp bilgisi sistematiği',
                'Sadece cerrahi yöntemler',
                'Sadece ruhsal hastalıklar'
            ],
            correct: 1,
            difficulty: 'Orta',
            explanation: 'El-Kanun fi\'t-Tıb, sistematik ve kapsamlı tıp bilgisiyle döneminin en önemli tıp eseridir.'
        },
        {
            topic: 'ozgun-calismalar',
            question: 'El-Biruni, "Kitabü\'t-Tahdid" adlı eserinde Dünya\'nın yarıçapını hesaplamıştır. Bu çalışma hangi alana özgün bir katkıdır?',
            options: [
                'Tıp',
                'Felsefe',
                'Coğrafya ve astronomi',
                'Matematik'
            ],
            correct: 2,
            difficulty: 'Orta',
            explanation: 'El-Biruni\'nin Dünya yarıçapı hesaplaması, coğrafya ve astronomi alanına özgün bir katkıdır.'
        },
        {
            topic: 'ozgun-calismalar',
            question: 'El-Zehravi, cerrahi alanında özgün çalışmalar yapmıştır. "El-Tasrif" adlı eserinin en önemli özelliği nedir?',
            options: [
                'Sadece ilaç tarifleri',
                'Cerrahi aletlerin tanıtımı ve teknikler',
                'Sadece diyet önerileri',
                'Sadece bitkisel tedaviler'
            ],
            correct: 1,
            difficulty: 'Orta',
            explanation: 'El-Tasrif, 200\'den fazla cerrahi aletin tanıtıldığı ve cerrahi tekniklerin anlatıldığı özgün bir eserdir.'
        },
        {
            topic: 'ozgun-calismalar',
            question: 'Ömer Hayyam, hem matematik hem de şiir alanında özgün çalışmalar yapmıştır. Rubaileriyle bilinen Hayyam\'ın bilimsel katkısı aşağıdakilerden hangisidir?',
            options: [
                'Sadece şiir yazmak',
                'Üçüncü dereceden denklemlerin çözümü',
                'Sadece felsefe yapmak',
                'Sadece astronomi gözlemleri'
            ],
            correct: 1,
            difficulty: 'Zor',
            explanation: 'Ömer Hayyam, üçüncü dereceden denklemlerin çözümü için matematiksel yöntemler geliştirmiştir.'
        }
    ];

    realisticQuestions.forEach((questionData, index) => {
        const card = createRealisticQuestionCard(questionData, index + 1);
        container.appendChild(card);
    });

    // Scroll to first question
    setTimeout(() => {
        document.getElementById('questionsContainer').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// Create realistic question card
function createRealisticQuestionCard(questionData, questionNumber) {
    const card = document.createElement('div');
    card.className = 'question-card rounded-xl p-8 mb-6 shadow-xl transform transition-all duration-300 hover:scale-102';
    card.id = `realistic-question-${questionNumber}`;

    const topicNames = {
        'din-bilim': 'Din-Bilim İlişkisi',
        'gelisim-sureci': 'Gelişim Süreci',
        'egitim-kurumlari': 'Eğitim Kurumları',
        'ozgun-calismalar': 'Özgün Çalışmalar'
    };

    const difficultyColors = {
        'Kolay': 'bg-green-500',
        'Orta': 'bg-yellow-500',
        'Zor': 'bg-red-500'
    };

    card.innerHTML = `
        <div class="mb-6">
            <div class="flex items-center justify-between mb-4">
                <span class="bg-white bg-opacity-20 px-4 py-2 rounded-full text-sm font-semibold">
                    ${topicNames[questionData.topic]}
                </span>
                <div class="flex items-center space-x-3">
                    <span class="${difficultyColors[questionData.difficulty] || 'bg-gray-500'} px-3 py-1 rounded-full text-xs font-semibold">
                        ${questionData.difficulty || 'Orta'}
                    </span>
                    <span class="font-bold text-lg">
                        ${questionNumber}/14
                    </span>
                </div>
            </div>
            <h3 class="text-2xl font-bold mb-2">Soru ${questionNumber}</h3>
            <p class="text-opacity-80 text-sm mb-4">${topicNames[questionData.topic]}</p>
        </div>
        <div class="mb-6">
            <div class="bg-white bg-opacity-10 p-6 rounded-lg mb-4">
                <p class="whitespace-pre-line text-lg leading-relaxed">${questionData.question}</p>
            </div>
        </div>
        <div class="space-y-3">
            ${questionData.options.map((option, index) => `
                <button 
                    onclick="checkRealisticAnswer(${questionNumber}, ${index})"
                    class="w-full text-left p-4 rounded-lg bg-white bg-opacity-20 hover:bg-opacity-30 transition-all duration-300 option-btn backdrop-blur-sm border border-white border-opacity-20"
                    data-option="${index}">
                    <span class="font-semibold text-lg mr-3">${String.fromCharCode(65 + index)}.</span> 
                    <span class="text-lg">${option}</span>
                </button>
            `).join('')}
        </div>
        <div id="realistic-explanation-${questionNumber}" class="hidden mt-6 p-6 bg-white bg-opacity-20 rounded-xl backdrop-blur-sm border border-white border-opacity-30 explanation-text">
            <h4 class="text-xl font-bold mb-3">💡 Açıklama</h4>
            <p class="text-lg">${questionData.explanation}</p>
        </div>
    `;

    return card;
}

// Check realistic answer
function checkRealisticAnswer(questionNumber, selectedOption) {
    const realisticQuestions = [
        { correct: 2, explanation: 'Metinde açıkça belirtildiği gibi, İslam medeniyetinde bilim ve din birbirinin düşmanı değil, tamamlayıcısı olarak görülmüştür.' },
        { correct: 2, explanation: 'Metinde açıkça belirtildiği gibi, bilimsel gelişim özellikle Abbasiler döneminde zirveye ulaşmıştır.' },
        { correct: 1, explanation: 'Mescid-i Nevi, Hz. Peygamber döneminde hem dini hem de dünyevi eğitim verilen çok amaçlı bir kurumdu.' },
        { correct: 1, explanation: 'Beytü\'l-Hikme, antik eserlerin çevirisi yapıldığı ve bilimsel araştırmaların yürütüldüğü önemli bir bilim merkezidir.' },
        { correct: 2, explanation: 'Darü\'l-Hadis kurumları, adından da anlaşılacağı gibi Hz. Peygamber\'in söz ve eylemlerini (hadis) öğretmek için kurulmuştu.' },
        { correct: 2, explanation: 'Medreselerde dini ilimlerin yanı sıra mantık, matematik, astronomi, tıp gibi dünyevi ilimler de öğretilmiştir.' },
        { correct: 2, explanation: 'İslam medeniyetindeki kütüphaneler geniş koleksiyonlara sahipti ve genellikle halka ücretsiz hizmet veriyordu.' },
        { correct: 1, explanation: 'İslam gözlemevleri, astronomik gözlemler yapmak, yıldız konumlarını hesaplamak ve bilimsel veriler toplamak için kurulmuştu.' },
        { correct: 1, explanation: 'Matematik ve Astronomi: El-Biruni, El-Harezmi, Ömer Hayyam | Tıp ve Felsefe: İbn-i Sina, İbn-i Rüşt, El-Zehravi' },
        { correct: 1, explanation: 'El-Harezmi, denklem çözme yöntemleri geliştirerek cebir bilimine temel atmıştır.' },
        { correct: 1, explanation: 'El-Kanun fi\'t-Tıb, sistematik ve kapsamlı tıp bilgisiyle döneminin en önemli tıp eseridir.' },
        { correct: 2, explanation: 'El-Biruni\'nin Dünya yarıçapı hesaplaması, coğrafya ve astronomi alanına özgün bir katkıdır.' },
        { correct: 1, explanation: 'El-Tasrif, 200\'den fazla cerrahi aletin tanıtıldığı ve cerrahi tekniklerin anlatıldığı özgün bir eserdir.' },
        { correct: 1, explanation: 'Ömer Hayyam, üçüncü dereceden denklemlerin çözümü için matematiksel yöntemler geliştirmiştir.' }
    ];

    const question = realisticQuestions[questionNumber - 1];
    const card = document.getElementById(`realistic-question-${questionNumber}`);
    const buttons = card.querySelectorAll('.option-btn');
    const explanationDiv = document.getElementById(`realistic-explanation-${questionNumber}`);

    // Disable all buttons
    buttons.forEach(button => {
        button.disabled = true;
        button.classList.remove('hover:bg-opacity-30');
    });

    // Show explanation
    explanationDiv.classList.remove('hidden');

    // Highlight correct and incorrect answers
    buttons.forEach((button, index) => {
        if (index === question.correct) {
            button.classList.add('bg-green-600', 'bg-opacity-50');
            button.innerHTML += ' <i class="fas fa-check-circle ml-2"></i>';
        } else if (index === selectedOption && selectedOption !== question.correct) {
            button.classList.add('bg-red-600', 'bg-opacity-50');
            button.innerHTML += ' <i class="fas fa-times-circle ml-2"></i>';
        }
    });

    // Update score
    if (selectedOption === question.correct) {
        score += 10;
        document.getElementById('scoreDisplay').textContent = `Puan: ${score}`;
        
        // Update user stats
        userStats.correctAnswers++;
        userStats.totalAttempts++;
        saveUserStats();
    }
}
function scrollToTopic(topicId) {
    const element = document.getElementById(topicId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Enhanced highlight animation
        element.classList.add('ring-4', 'ring-blue-400', 'ring-opacity-75', 'transform', 'scale-105');
        element.style.transition = 'all 0.3s ease';
        
        setTimeout(() => {
            element.classList.remove('ring-4', 'ring-blue-400', 'ring-opacity-75', 'transform', 'scale-105');
        }, 2000);
    }
}

// Enhanced load questions function
function loadQuestions() {
    const container = document.getElementById('questionsContainer');
    container.innerHTML = '';
    score = 0;
    answeredQuestions.clear();
    currentQuestionIndex = 0;
    updateScore();
    resetTimer();

    // Shuffle questions for variety
    let allQuestions = [];
    Object.keys(questions).forEach(topic => {
        questions[topic].forEach((q, index) => {
            allQuestions.push({...q, topic, index});
        });
    });
    
    // Shuffle array
    allQuestions.sort(() => Math.random() - 0.5);

    let questionNumber = 1;
    allQuestions.forEach((qData, globalIndex) => {
        const questionCard = createQuestionCard(qData, questionNumber, qData.topic, qData.index);
        container.appendChild(questionCard);
        questionNumber++;
    });

    // Update user stats
    userStats.totalAttempts++;
    saveUserStats();
}

// Enhanced create question card
function createQuestionCard(questionData, questionNumber, topic, questionIndex) {
    const card = document.createElement('div');
    card.className = 'question-card rounded-xl p-8 mb-6 shadow-xl transform transition-all duration-300 hover:scale-102';
    card.id = `question-${topic}-${questionIndex}`;

    const topicNames = {
        'din-bilim': 'Din-Bilim İlişkisi',
        'gelisim-sureci': 'Gelişim Süreci',
        'egitim-kurumlari': 'Eğitim Kurumları',
        'ozgun-calismalar': 'Özgün Çalışmalar'
    };

    const difficultyColors = {
        'Kolay': 'bg-green-500',
        'Orta': 'bg-yellow-500',
        'Zor': 'bg-red-500'
    };

    card.innerHTML = `
        <div class="mb-6">
            <div class="flex items-center justify-between mb-4">
                <span class="bg-white bg-opacity-20 px-4 py-2 rounded-full text-sm font-semibold">
                    ${topicNames[topic]}
                </span>
                <div class="flex items-center space-x-3">
                    <span class="${difficultyColors[questionData.difficulty] || 'bg-gray-500'} px-3 py-1 rounded-full text-xs font-semibold">
                        ${questionData.difficulty || 'Orta'}
                    </span>
                    <span class="font-bold text-lg">
                        ${questionNumber}/14
                    </span>
                </div>
            </div>
            <h3 class="text-2xl font-bold mb-2">Soru ${questionNumber}: ${questionData.question}</h3>
            <p class="text-opacity-80 text-sm">${questionData.topic}</p>
        </div>
        <div class="space-y-3">
            ${questionData.options.map((option, index) => `
                <button 
                    onclick="checkAnswer('${topic}', ${questionIndex}, ${index})"
                    class="w-full text-left p-4 rounded-lg bg-white bg-opacity-20 hover:bg-opacity-30 transition-all duration-300 option-btn backdrop-blur-sm border border-white border-opacity-20"
                    data-option="${index}">
                    <span class="font-semibold text-lg mr-3">${String.fromCharCode(65 + index)}.</span> 
                    <span class="text-lg">${option}</span>
                </button>
            `).join('')}
        </div>
        <div id="explanation-${topic}-${questionIndex}" class="hidden mt-6 p-6 bg-white bg-opacity-20 rounded-xl backdrop-blur-sm border border-white border-opacity-30 explanation-text">
            <div class="flex items-start">
                <i class="fas fa-lightbulb text-yellow-300 text-xl mr-3 mt-1"></i>
                <div>
                    <p class="font-bold text-lg mb-2">Açıklama:</p>
                    <p class="text-lg leading-relaxed">${questionData.explanation}</p>
                </div>
            </div>
        </div>
    `;

    return card;
}

// Enhanced check answer function
function checkAnswer(topic, questionIndex, selectedOption) {
    const questionId = `${topic}-${questionIndex}`;
    
    if (answeredQuestions.has(questionId)) {
        return; // Already answered
    }

    const question = questions[topic][questionIndex];
    const questionCard = document.getElementById(`question-${topic}-${questionIndex}`);
    const options = questionCard.querySelectorAll('.option-btn');
    const explanation = document.getElementById(`explanation-${topic}-${questionIndex}`);

    answeredQuestions.add(questionId);

    // Update topic performance
    if (!userStats.topicsPerformance[topic]) {
        userStats.topicsPerformance[topic] = { correct: 0, total: 0 };
    }
    userStats.topicsPerformance[topic].total++;

    options.forEach((option, index) => {
        option.disabled = true;
        option.style.cursor = 'not-allowed';
        
        if (index === question.correct) {
            option.classList.add('correct-answer', 'transform', 'scale-105');
            option.innerHTML = option.innerHTML.replace('<i class="fas fa-check-circle"></i>', '') + ' <i class="fas fa-check-circle ml-2"></i>';
        } else if (index === selectedOption && selectedOption !== question.correct) {
            option.classList.add('wrong-answer', 'animate-pulse');
            option.innerHTML = option.innerHTML.replace('<i class="fas fa-times-circle"></i>', '') + ' <i class="fas fa-times-circle ml-2"></i>';
        }
    });

    if (selectedOption === question.correct) {
        score += 10;
        userStats.correctAnswers++;
        userStats.topicsPerformance[topic].correct++;
        
        // Add celebration animation
        questionCard.classList.add('animate-bounce');
        setTimeout(() => {
            questionCard.classList.remove('animate-bounce');
        }, 1000);
    } else {
        userStats.wrongAnswers++;
    }

    updateScore();
    explanation.classList.remove('hidden');
    explanation.classList.add('animate-fade-in');
    
    saveUserStats();
    updateProgress();
}

// Enhanced update score display
function updateScore() {
    const scoreDisplay = document.getElementById('scoreDisplay');
    scoreDisplay.textContent = `Puan: ${score}`;
    
    // Add animation with color change
    scoreDisplay.classList.add('transform', 'scale-110', 'text-green-400');
    setTimeout(() => {
        scoreDisplay.classList.remove('transform', 'scale-110', 'text-green-400');
    }, 300);

    // Check if all questions answered
    if (answeredQuestions.size === 14) {
        showCompletionMessage();
    }
}

// Show completion message
function showCompletionMessage() {
    const percentage = Math.round((score / 140) * 100);
    let message = '';
    
    if (percentage >= 90) {
        message = '🎉 Mükemmel! Sınavı büyük bir başarıyla tamamladınız!';
    } else if (percentage >= 70) {
        message = '👏 Harika! Çok iyi bir performans gösterdiniz!';
    } else if (percentage >= 50) {
        message = '👍 İyi! Daha fazla gelişim potansiyeliniz var!';
    } else {
        message = '📚 Çalışmaya devam! Konuları tekrar gözden geçirin.';
    }

    const completionDiv = document.createElement('div');
    completionDiv.className = 'bg-gradient-to-r from-green-500 to-blue-500 p-8 rounded-xl mb-6 text-center animate-fade-in';
    completionDiv.innerHTML = `
        <h3 class="text-3xl font-bold mb-4">Sınav Tamamlandı! 🏆</h3>
        <p class="text-xl mb-4">${message}</p>
        <p class="text-2xl font-bold">Sonuç: ${score}/140 (%${percentage})</p>
        <div class="mt-6 flex justify-center space-x-4">
            <button onclick="showDetailedResults()" class="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition">
                Detaylı Sonuçlar
            </button>
            <button onclick="resetExam()" class="bg-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
                Tekrar Çöz
            </button>
        </div>
    `;
    
    const container = document.getElementById('questionsContainer');
    container.insertBefore(completionDiv, container.firstChild);
    
    stopTimer();
    userStats.timeSpent += getElapsedTime();
    saveUserStats();
}

// Show detailed results
function showDetailedResults() {
    let resultsHTML = '<div class="bg-white p-6 rounded-xl">';
    resultsHTML += '<h3 class="text-2xl font-bold mb-4">Detaylı Performans Analizi</h3>';
    
    Object.keys(userStats.topicsPerformance).forEach(topic => {
        const perf = userStats.topicsPerformance[topic];
        const percentage = perf.total > 0 ? Math.round((perf.correct / perf.total) * 100) : 0;
        resultsHTML += `
            <div class="mb-4 p-4 bg-gray-50 rounded-lg">
                <h4 class="font-semibold">${topic}</h4>
                <p class="text-sm text-gray-600">${perf.correct}/${perf.total} doğru (%${percentage})</p>
                <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div class="bg-blue-600 h-2 rounded-full" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    });
    
    resultsHTML += '</div>';
    
    // Show in modal or alert
    alert(resultsHTML.replace(/<[^>]*>/g, '\n'));
}

// Timer functions
function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(updateTimer, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function resetTimer() {
    startTime = Date.now();
    updateTimer();
}

function updateTimer() {
    const elapsed = getElapsedTime();
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    
    let timerDisplay = document.getElementById('timerDisplay');
    if (!timerDisplay) {
        timerDisplay = document.createElement('div');
        timerDisplay.id = 'timerDisplay';
        timerDisplay.className = 'font-semibold text-lg';
        const scoreContainer = document.getElementById('scoreDisplay').parentElement;
        scoreContainer.appendChild(timerDisplay);
    }
    
    timerDisplay.textContent = `⏱️ ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function getElapsedTime() {
    if (!startTime) return 0;
    return Math.floor((Date.now() - startTime) / 1000);
}

// Update progress tracking
function updateProgress() {
    const totalQuestions = 14;
    const answeredCount = answeredQuestions.size;
    const progressPercentage = (answeredCount / totalQuestions) * 100;
    
    // Update progress bar if it exists
    let progressBar = document.getElementById('progressBar');
    if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.id = 'progressBar';
        progressBar.className = 'w-full bg-gray-200 rounded-full h-3 mb-6';
        progressBar.innerHTML = '<div class="bg-blue-600 h-3 rounded-full transition-all duration-500" style="width: 0%"></div>';
        const container = document.getElementById('questionsContainer');
        container.insertBefore(progressBar, container.firstChild);
    }
    
    progressBar.querySelector('div').style.width = `${progressPercentage}%`;
}

// Enhanced reset exam function
function resetExam() {
    if (confirm('Sınavı sıfırlamak istediğinizden emin misiniz? Tüm cevaplarınız silinecektir.')) {
        loadQuestions();
        resetTimer();
        if (currentMode === 'exam') {
            startTimer();
        }
    }
}

// Enhanced keyboard navigation
document.addEventListener('keydown', function(event) {
    if (currentMode === 'study') {
        // Number keys to navigate to topics
        const topicKeys = {
            '1': 'din-bilim',
            '2': 'gelisim-sureci', 
            '3': 'egitim-kurumlari',
            '4': 'ozgun-calismalar'
        };
        
        if (topicKeys[event.key]) {
            scrollToTopic(topicKeys[event.key]);
        }
        
        // 'E' key to switch to exam mode
        if (event.key.toLowerCase() === 'e') {
            setStudyMode('exam');
        }
        
        // 'T' key to toggle theme
        if (event.key.toLowerCase() === 't') {
            toggleTheme();
        }
        
        // 'H' key for help
        if (event.key.toLowerCase() === 'h') {
            showHelp();
        }
    } else if (currentMode === 'exam') {
        // 'S' key to switch to study mode
        if (event.key.toLowerCase() === 's') {
            setStudyMode('study');
        }
        
        // 'R' key to reset exam
        if (event.key.toLowerCase() === 'r') {
            resetExam();
        }
        
        // 'T' key to toggle theme (works in both modes)
        if (event.key.toLowerCase() === 't') {
            toggleTheme();
        }
    }
});

// Show help dialog
function showHelp() {
    const currentThemeName = themeManager.getCurrentTheme() === 'dark' ? 'Koyu Tema' : 'Açık Tema';
    const helpText = `
🎯 Klavye Kısayolları:
1-4: Konular arasında hızlı geçiş
E: Sınav moduna geçiş
S: Çalışma moduna geçiş
T: Tema değiştir (${currentThemeName})
R: Sınavı sıfırla
H: Yardım menüsü

🎨 Tema Özellikleri:
• Otomatik sistem teması algılama
• Manuel tema değiştirme
• Tercih kaydetme
• Mobil uyumlu

📚 İpuçları:
- Konu kartlarına tıklayarak ilgili bölüme atlayabilirsiniz
- Sınav modunda puanınız ve süreniz takip edilir
- İstatistikleriniz kaydedilir
- Her sorunun detaylı açıklaması vardır
- Tema tercihiniz hatırlanır
    `;
    alert(helpText);
}

// Enhanced print functionality
function printContent() {
    if (currentMode === 'study') {
        window.print();
    } else {
        alert('Sınav modunda yazdırma özelliği kullanılamaz. Çalışma moduna geçin.');
    }
}

// Enhanced search functionality
function searchContent(searchTerm) {
    if (currentMode === 'study') {
        const sections = document.querySelectorAll('section');
        let foundCount = 0;
        
        sections.forEach(section => {
            const text = section.textContent.toLowerCase();
            if (text.includes(searchTerm.toLowerCase())) {
                section.classList.add('ring-4', 'ring-yellow-400', 'transform', 'scale-102');
                section.scrollIntoView({ behavior: 'smooth', block: 'center' });
                foundCount++;
                
                setTimeout(() => {
                    section.classList.remove('ring-4', 'ring-yellow-400', 'transform', 'scale-102');
                }, 3000);
            }
        });
        
        if (foundCount === 0) {
            alert(`'${searchTerm}' için sonuç bulunamadı.`);
        } else {
            alert(`${foundCount} sonuç bulundu ve vurgulandı.`);
        }
    }
}

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in {
        animation: fade-in 0.5s ease-out;
    }
    .correct-answer {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
        color: white !important;
        font-weight: bold !important;
        transform: scale(1.05);
    }
    .wrong-answer {
        background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
        color: white !important;
        font-weight: bold !important;
    }
`;
document.head.appendChild(style);
