document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // 1. Mobile Navigation Drawer
    // ---------------------------------------------------------
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');

    const closeMobileMenu = () => {
        if (!navLinks || !mobileMenuBtn) return;
        navLinks.classList.remove('active');
        mobileMenuBtn.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
    };

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            mobileMenuBtn.classList.toggle('open', isOpen);
            mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }

    // Smooth scroll with fixed header offset
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;

            e.preventDefault();
            const header = document.getElementById('site-header');
            const headerHeight = header ? header.offsetHeight : 0;
            const y = targetEl.getBoundingClientRect().top + window.pageYOffset - headerHeight + 2;
            window.scrollTo({ top: y, behavior: 'smooth' });
        });
    });

    // ---------------------------------------------------------
    // 2. Scroll-Driven Animations & Header State
    // ---------------------------------------------------------
    const header = document.getElementById('site-header');
    const progressBar = document.getElementById('scroll-progress-bar');
    const heroBg = document.getElementById('hero-bg');
    const supportsCssScrollTimeline = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: scroll()');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let ticking = false;
    const updateOnScroll = () => {
        const scrollY = window.scrollY || window.pageYOffset;

        if (header) {
            header.classList.toggle('scrolled', scrollY > 36);
        }

        if (!supportsCssScrollTimeline && !prefersReducedMotion) {
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;

            if (progressBar) {
                progressBar.style.transform = `scaleX(${ratio})`;
            }

            if (heroBg && scrollY < window.innerHeight) {
                const scale = 1 + (scrollY / window.innerHeight) * 0.1;
                const translateY = scrollY * 0.18;
                heroBg.style.transform = `scale(${scale.toFixed(3)}) translateY(${translateY.toFixed(1)}px)`;
            }
        }

        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateOnScroll);
            ticking = true;
        }
    }, { passive: true });
    updateOnScroll();

    // IntersectionObserver for section & card reveals
    const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('is-visible'));
    }

    // ---------------------------------------------------------
    // 3. Interactive Quick Menu Explorer Tabs
    // ---------------------------------------------------------
    const menuData = {
        'bbq-chaap': [
            { name: 'Signature Ghee Roast Soya Chaap', protein: '38g Protein', desc: 'Chaaps slow-roasted in rich desi ghee, authentic spices. High in protein. (Must Try)' },
            { name: 'Tandoori Soya Chaap', protein: '38g Protein', desc: 'Smoky, charred tandoori-spiced chaap. Classic favorite for kebab lovers. (Best Seller)' },
            { name: 'Malai Soya Chaap', protein: '38g Protein', desc: 'Creamy, buttery chaap offering a melt-in-mouth indulgence.' },
            { name: 'Malai Kali Mirch Soya Chaap', protein: '38g Protein', desc: 'Rich, velvety cream infused with a bold black pepper punch.' },
            { name: 'Lasuni (Butter Garlic) Soya Chaap', protein: '38g Protein', desc: 'Buttery garlic-infused chaap grilled to perfection. Irresistible aroma.' },
            { name: 'Afghani Soya Chaap', protein: '38g Protein', desc: 'Afghani-style creamy marinade with mild spices, lush and flavorful.' },
            { name: 'Achari Soya Chaap', protein: '38g Protein', desc: 'Tangy, pickle-spiced chaap marinated in bold North Indian spices.' },
            { name: 'Chatpata Masala Soya Chaap', protein: '38g Protein', desc: 'Spicy, tangy, charred with zesty roasted masala.' },
            { name: 'Hariyali Soya Chaap', protein: '38g Protein', desc: 'Fresh mint, coriander, and green chilli marinade, earthy and vibrant.' }
        ],
        'chinese-chaap': [
            { name: 'Chilli Soya Chaap', protein: '38g Protein', desc: 'Fiery and flavorful, tossed in spicy chilli sauce with crunchy green bell peppers.' },
            { name: 'Manchurian Soya Chaap', protein: '38g Protein', desc: 'Umami-rich, savory and tangy, soaked in rich Indo-Chinese Manchurian sauce.' },
            { name: 'Pepper Dry Soya Chaap', protein: '38g Protein', desc: 'Spicy and aromatic, wok-tossed with freshly crushed black pepper and onions.' }
        ],
        'paneer': [
            { name: 'Afghani Paneer', protein: '6 Pcs', desc: 'Afghani-style creamy paneer with mild spices, protein-packed and luxuriously rich.' },
            { name: 'Achari Paneer', protein: '6 Pcs', desc: 'Zesty and tangy soft paneer infused with pickled spices and charred edges.' },
            { name: 'Chatpata Masala Paneer', protein: '6 Pcs', desc: 'Spicy and tangy paneer grilled to perfection with bold street spices.' },
            { name: 'Hariyali Paneer', protein: '6 Pcs', desc: 'Soft cottage cheese marinated in fresh mint-coriander paste and grilled.' },
            { name: 'Lasuni (Butter Garlic) Paneer', protein: '6 Pcs', desc: 'Soft paneer tossed in luscious buttery garlic sauce.' },
            { name: 'Malai Kali Mirch Paneer', protein: '6 Pcs', desc: 'Creamy paneer spiced with crushed black peppercorns.' },
            { name: 'Malai Paneer', protein: '6 Pcs', desc: 'Creamy, velvety paneer with a melt-in-mouth buttery texture.' },
            { name: 'Tandoori Paneer', protein: '6 Pcs', desc: 'Smoky, charred tandoori-spiced paneer cubes, rich in protein.' }
        ],
        'rolls-biryani': [
            { name: 'Hyderabadi Soya Chaap Biryani', protein: '25.33g Protein', desc: 'Authentic slow-cooked handi recipe with long-grain basmati and marinated chaap. (Best Seller)' },
            { name: 'Paneer Stuffed Soya Chaap (6 Pcs)', protein: '38g Protein', desc: 'Aromatic selected spices matched with paneer & cheese filling, stuffed in jumbo chaap.' },
            { name: 'Tandoori Soya Chaap Roll', protein: '19g Protein', desc: 'Smoky tandoori chaap wrapped in soft hand-tossed Rumali Roti with onions and chutney.' },
            { name: 'Malai Soya Chaap Roll', protein: '19g Protein', desc: 'Creamy, rich grilled Malai chaap paired with fresh onions & capsicum in Rumali Roti.' }
        ],
        'combos-meals': [
            { name: '2 Rumali Roti & Signature Ghee Roast Chaap', protein: '38g Protein', desc: 'Soft, thin Rumali Roti paired with rich, aromatic high-protein ghee-roasted chaap.' },
            { name: 'Tandoori Chaap Meal Box', protein: 'Complete Meal', desc: 'Charred tandoori chaap pieces paired with fresh Rumali Roti, rich gravy, and salad.' }
        ],
        'sides-drinks': [
            { name: 'Rumali Roti', protein: 'Fresh Bread', desc: 'Soft, thin, hand-tossed flatbread, hot off the tawa.' },
            { name: 'Sweet Lassi', protein: 'Beverage', desc: 'Chilled thick-churned sweet yogurt drink.' },
            { name: 'Salty Lassi', protein: 'Beverage', desc: 'Traditional refreshing salted yogurt drink.' },
            { name: 'Butter Milk', protein: 'Beverage', desc: 'Cool spiced buttermilk infused with roasted cumin and fresh coriander.' }
        ]
    };

    const quickMenuList = document.getElementById('quick-menu-list');
    const catTabs = document.querySelectorAll('.cat-tab');

    const renderCategory = (catKey) => {
        if (!quickMenuList || !menuData[catKey]) return;
        quickMenuList.innerHTML = menuData[catKey].map(item => `
            <div class="quick-dish-item">
                <div class="quick-dish-head">
                    <strong>${item.name}</strong>
                    ${item.protein ? `<span class="quick-dish-protein">${item.protein}</span>` : ''}
                </div>
                <p>${item.desc}</p>
            </div>
        `).join('');
    };

    if (catTabs.length && quickMenuList) {
        renderCategory('bbq-chaap');
        catTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                catTabs.forEach(t => {
                    t.classList.remove('active');
                    t.setAttribute('aria-selected', 'false');
                });
                tab.classList.add('active');
                tab.setAttribute('aria-selected', 'true');
                renderCategory(tab.dataset.cat);
            });
        });
    }

    // ---------------------------------------------------------
    // 5. FAQ Accordion
    // ---------------------------------------------------------
    document.querySelectorAll('.faq-trigger').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            const isActive = item.classList.toggle('active');
            btn.setAttribute('aria-expanded', String(isActive));
        });
    });

    // ---------------------------------------------------------
    // 6. Placeholder Toast Notices (Contact / Franchise / IG)
    // ---------------------------------------------------------
    const toast = document.getElementById('toast-notice');
    let toastTimer = null;

    const showToast = (msg) => {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
    };

    const placeholderMessages = {
        contact: 'Placeholder: Add your phone / WhatsApp / email here in the next iteration.',
        franchise: 'Placeholder: Add your franchise inquiry form or email here.',
        instagram: 'Placeholder: Add your official Instagram handle URL here.'
    };

    document.querySelectorAll('[data-placeholder-action]').forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.placeholderAction;
            showToast(placeholderMessages[key] || 'Placeholder action — details coming soon.');
        });
    });
});
