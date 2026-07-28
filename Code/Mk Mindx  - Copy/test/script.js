
// ========================================
const articlesData = [
    {
        category: 'Hướng dẫn',
        date: '18 tháng 5, 2025',
        title: 'Cách nhận biết bạo lực học đường',
        description: 'Tìm hiểu các dấu hiệu nhận biết bạo lực học đường để can thiệp kịp thời và bảo vệ học sinh.',
    },
    {
        category: 'Tâm lý',
        date: '16 tháng 5, 2025',
        title: 'Hỗ trợ tâm lý cho nạn nhân',
        description: 'Các phương pháp hỗ trợ tâm lý hiệu quả cho học sinh bị ảnh hưởng bởi bạo lực học đường.',
    },
    {
        category: 'Phòng ngừa',
        date: '14 tháng 5, 2025',
        title: 'Xây dựng môi trường học đường an toàn',
        description: 'Hướng dẫn tạo môi trường học tập an toàn, thân thiện và tích cực cho học sinh.',
    },
    {
        category: 'Kiến thức',
        date: '12 tháng 5, 2025',
        title: 'Các hình thức bạo lực học đường',
        description: 'Tìm hiểu về các hình thức bạo lực học đường: thể chất, tinh thần, mạng xã hội.',
    },
    {
        category: 'Pháp luật',
        date: '10 tháng 5, 2025',
        title: 'Quy định pháp luật về bạo lực học đường',
        description: 'Những điều cần biết về khung pháp lý và quyền lợi của học sinh bị bạo lực.',
    },
    {
        category: 'Chia sẻ',
        date: '8 tháng 5, 2025',
        title: 'Câu chuyện từ học sinh',
        description: 'Những chia sẻ chân thực từ học sinh về trải nghiệm và cách vượt qua bạo lực học đường.',
    }
];

// Bài viết bổ sung cho chức năng \"Xem thêm\"
const moreArticlesData = [
    {
        category: 'Giáo dục',
        date: '6 tháng 5, 2025',
        title: 'Vai trò của phụ huynh trong phòng chống bạo lực',
        description: 'Cách phụ huynh có thể hỗ trợ con em và hợp tác với nhà trường để ngăn chặn bạo lực.',
    },
    {
        category: 'Kỹ năng',
        date: '4 tháng 5, 2025',
        title: 'Kỹ năng tự vệ cho học sinh',
        description: 'Các kỹ năng cơ bản giúp học sinh bảo vệ bản thân trong tình huống nguy hiểm.',
    },
    {
        category: 'Công nghệ',
        date: '2 tháng 5, 2025',
        title: 'Ứng dụng công nghệ trong phòng chống bạo lực',
        description: 'Các giải pháp công nghệ hỗ trợ giám sát và báo cáo bạo lực học đường.',
    }
];

// ========================================
// Sticky Header
// ========================================
const header = document.getElementById('header');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
});

// ========================================
// Mobile Menu Toggle
// ========================================
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const nav = document.getElementById('nav');

mobileMenuToggle.addEventListener('click', () => {
    nav.classList.toggle('show');
});

// Đóng menu khi click vào link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        nav.classList.remove('show');
    });
});

// ========================================
// Popup Support
// ========================================
const supportPopup = document.getElementById('supportPopup');
const closePopup = document.getElementById('closePopup');
const laterBtn = document.getElementById('laterBtn');
const reportBtn = document.getElementById('reportBtn');
const askExpertBtn = document.getElementById('askExpertBtn');
const reportIncidentBtn = document.getElementById('reportIncidentBtn');

// Hiển thị popup sau 5 giây
setTimeout(() => {
    supportPopup.classList.add('show');
}, 5000);

// Đóng popup
function hidePopup() {
    supportPopup.classList.remove('show');
}

closePopup.addEventListener('click', hidePopup);
laterBtn.addEventListener('click', hidePopup);

// Đóng popup khi click vào overlay
supportPopup.addEventListener('click', (e) => {
    if (e.target === supportPopup) {
        hidePopup();
    }
});

// Xử lý các button trong popup
reportBtn.addEventListener('click', () => {
    supportPopup.classList.add('show');
});

askExpertBtn.addEventListener('click', () => {
    alert('Chức năng \"Gửi câu hỏi cho chuyên viên\" sẽ được triển khai trong phiên bản đầy đủ.');
    hidePopup();
});

reportIncidentBtn.addEventListener('click', () => {
    alert('Chức năng \"Báo cáo bạo lực học đường\" sẽ được triển khai trong phiên bản đầy đủ.');
    hidePopup();
});

// ========================================
// Tạo bài viết
// ========================================
const articlesGrid = document.getElementById('articlesGrid');
let articlesDisplayed = 6;

function createArticleCard(article, index) {
    const card = document.createElement('div');
    card.className = 'article-card';
    card.style.animationDelay = `${index * 0.1}s`;
    
    card.innerHTML = `
        <div class=\"article-image\">
            <div class=\"article-placeholder\"></div>
        </div>
        <div class=\"article-content\">
            <div class=\"article-meta\">
                <span class=\"article-category\">${article.category}</span>
                <span class=\"article-date\">${article.date}</span>
            </div>
            <h3 class=\"article-title\">${article.title}</h3>
            <p class=\"article-description\">${article.description}</p>
            <a href=\"#\" class=\"article-link\">
                Đọc thêm 
                <svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\">
                    <path d=\"M5 12H19M19 12L12 5M19 12L12 19\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>
                </svg>
            </a>
        </div>
    `;
    
    return card;
}

// Hiển thị bài viết ban đầu
function displayInitialArticles() {
    articlesData.forEach((article, index) => {
        const card = createArticleCard(article, index);
        articlesGrid.appendChild(card);
    });
}

displayInitialArticles();

// ========================================
// Xem thêm bài viết
// ========================================
const loadMoreBtn = document.getElementById('loadMoreBtn');

loadMoreBtn.addEventListener('click', () => {
    const currentLength = articlesGrid.children.length;
    
    moreArticlesData.forEach((article, index) => {
        const card = createArticleCard(article, currentLength + index);
        articlesGrid.appendChild(card);
    });
    
    loadMoreBtn.style.display = 'none';
    
    // Scroll xuống các bài viết mới
    setTimeout(() => {
        const lastCard = articlesGrid.lastElementChild;
        lastCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
});

// ========================================
// Search Articles
// ========================================

// Remove Vietnamese accents
function removeVietnameseTones(text) {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase();
}

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", function () {

    const keyword = removeVietnameseTones(this.value.trim());

    articlesGrid.innerHTML = "";

    const allArticles = [...articlesData, ...moreArticlesData];

    const filteredArticles = allArticles.filter(article => {

        return (
            removeVietnameseTones(article.title).includes(keyword) ||
            removeVietnameseTones(article.description).includes(keyword) ||
            removeVietnameseTones(article.category).includes(keyword)
        );

    });

    if (filteredArticles.length === 0) {

        articlesGrid.innerHTML = `
            <div class="no-results">
                <h3>Không tìm thấy bài viết</h3>
                <p>Hãy thử tìm bằng từ khóa khác.</p>
            </div>
        `;

        return;
    }

    filteredArticles.forEach((article, index) => {

        const card = createArticleCard(article, index);

        articlesGrid.appendChild(card);

    });

});

// ========================================
// Counter Animation cho Statistics
// ========================================
function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000; // 2 giây
    const increment = target / (duration / 16); // 60 FPS
    let current = 0;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString() + (target >= 1000 ? '+' : '');
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// Intersection Observer để trigger counter khi visible
const observerOptions = {
    threshold: 0.5
};

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
            animateCounter(entry.target);
            entry.target.classList.add('counted');
        }
    });
}, observerOptions);

document.querySelectorAll('.stat-number').forEach(counter => {
    counterObserver.observe(counter);
});

// ========================================
// FAQ Accordion
// ========================================
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Đóng tất cả các items khác
        faqItems.forEach(otherItem => {
            if (otherItem !== item) {
                otherItem.classList.remove('active');
            }
        });
        
        // Toggle item hiện tại
        if (isActive) {
            item.classList.remove('active');
        } else {
            item.classList.add('active');
        }
    });
});

// ========================================
// Scroll to Top Button
// ========================================
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
    if (window.pageYOffset > 500) {
        scrollTopBtn.classList.add('show');
    } else {
        scrollTopBtn.classList.remove('show');
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// ========================================
// Fade In Animation on Scroll
// ========================================
const fadeElements = document.querySelectorAll('.category-card, .process-step, .news-card');

const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
        }
    });
}, {
    threshold: 0.1
});

fadeElements.forEach(element => {
    fadeObserver.observe(element);
});

// ========================================
// Smooth Scroll cho navigation links
// ========================================
document.querySelectorAll('a[href^=\"#\"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href !== '') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const headerHeight = header.offsetHeight;
                const targetPosition = target.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// ========================================
// Prevent default cho các link placeholder
// ========================================
document.querySelectorAll('a[href=\"#\"]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
    });
});

// ========================================
// Keyboard Accessibility
// ========================================
// ESC key để đóng popup
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && supportPopup.classList.contains('show')) {
        hidePopup();
    }
});

// ========================================
// Logout
// ========================================

const logoutBtn = document.getElementById("logoutBtn");
const logoutPopup = document.getElementById("logoutPopup");

const confirmLogout = document.getElementById("confirmLogout");
const cancelLogout = document.getElementById("cancelLogout");
const closeLogout = document.getElementById("closeLogout");

// Open popup
logoutBtn.addEventListener("click", () => {
    logoutPopup.classList.add("show");
});

// Close popup
cancelLogout.addEventListener("click", () => {
    logoutPopup.classList.remove("show");
});

closeLogout.addEventListener("click", () => {
    logoutPopup.classList.remove("show");
});

// Close when clicking outside
logoutPopup.addEventListener("click", (e) => {
    if (e.target === logoutPopup) {
        logoutPopup.classList.remove("show");
    }
});

// User confirms logout
confirmLogout.addEventListener("click", () => {

    logoutPopup.classList.remove("show");

    // Login Page
    window.location.href = "";

});

// ========================================
// Log thông báo khi trang load xong
// ========================================
window.addEventListener('load', () => {
    console.log('%c🛡️ Trường Học An Toàn', 'font-size: 20px; font-weight: bold; color: #2F6690;');
    console.log('%cHệ thống phòng chống bạo lực học đường', 'font-size: 14px; color: #4A5568;');
    console.log('%c© 2025 - Tất cả quyền được bảo lưu', 'font-size: 12px; color: #718096;');
});

// ========================================
// Hero Slider
// ========================================

const heroSlides = document.querySelectorAll(".hero-slide");
const heroImages = document.querySelectorAll(".hero-image");
const heroDots = document.querySelectorAll(".dot");

const prevHero = document.getElementById("prevHero");
const nextHero = document.getElementById("nextHero");

let currentSlide = 0;

// Show a specific slide
function showSlide(index) {

    // Hide all slides
    heroSlides.forEach(slide => {
        slide.classList.remove("active");
    });

    // Remove active dot
    heroDots.forEach(dot => {
        dot.classList.remove("active");
    });

    heroImages.forEach(image => {
        image.classList.remove("active");
    });

    // Show current slide
    heroSlides[index].classList.add("active");

    //show current image
    heroImages[index].classList.add("active");

    // Activate current dot
    heroDots[index].classList.add("active");
}

// Next button
nextHero.addEventListener("click", () => {

    currentSlide++;

    if (currentSlide >= heroSlides.length) {
        currentSlide = 0;
    }

    showSlide(currentSlide);

});

// Previous button
prevHero.addEventListener("click", () => {

    currentSlide--;

    if (currentSlide < 0) {
        currentSlide = heroSlides.length - 1;
    }

    showSlide(currentSlide);

});

// Click dots
heroDots.forEach((dot, index) => {

    dot.addEventListener("click", () => {

        currentSlide = index;
        showSlide(currentSlide);

    });

});

// Auto slide every 10 seconds
setInterval(() => {

    currentSlide++;

    if (currentSlide >= heroSlides.length) {
        currentSlide = 0;
    }

    showSlide(currentSlide);

}, 10000);