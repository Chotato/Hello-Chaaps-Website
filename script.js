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
    // 3. Interactive Map in About Us Section (Leaflet.js)
    // ---------------------------------------------------------
    const mapContainer = document.getElementById('about-interactive-map');
    const kitchenCoords = [12.8936, 77.6510]; // Vinayaka Layout, Silver County Road, Kudlu / HSR Extension

    if (mapContainer && typeof window.L !== 'undefined') {
        const map = L.map(mapContainer, {
            center: kitchenCoords,
            zoom: 15,
            scrollWheelZoom: false
        });

        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap &copy; CARTO',
            maxZoom: 19
        }).addTo(map);

        const customIcon = L.divIcon({
            className: 'hc-map-pin',
            html: '<div class="hc-pin-badge">🔥 Hello Chaaps</div>',
            iconSize: [120, 32],
            iconAnchor: [60, 16]
        });

        const marker = L.marker(kitchenCoords, { icon: customIcon }).addTo(map);
        marker.bindPopup(
            '<strong>Hello Chaaps by Lifestyle Naturals</strong><br>' +
            '170, Vinayaka Layout, Silver County Road,<br>' +
            'Kudlu / HSR Extension, Bengaluru 560102<br>' +
            '<a href="https://maps.google.com/?q=Hello+Chaaps+By+Lifestyle+Naturals+HSR+Bangalore" target="_blank" rel="noopener" style="color:#ea4816;font-weight:700;">Open in Google Maps ↗</a>'
        ).openPopup();

        // Highlight approximate local delivery radius
        L.circle(kitchenCoords, {
            color: '#ea4816',
            fillColor: '#ea4816',
            fillOpacity: 0.08,
            weight: 1.5,
            dashArray: '5, 6',
            radius: 2200
        }).addTo(map);

        const landmarkChips = document.querySelectorAll('.landmark-chip');
        landmarkChips.forEach(chip => {
            chip.addEventListener('click', () => {
                landmarkChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                const lat = parseFloat(chip.dataset.lat);
                const lng = parseFloat(chip.dataset.lng);
                const zoom = parseInt(chip.dataset.zoom || '15', 10);
                map.flyTo([lat, lng], zoom, { duration: 0.8 });
            });
        });

        const recenterBtn = document.getElementById('recenter-map-btn');
        if (recenterBtn) {
            recenterBtn.addEventListener('click', () => {
                landmarkChips.forEach((c, idx) => c.classList.toggle('active', idx === 0));
                map.flyTo(kitchenCoords, 15, { duration: 0.8 });
                marker.openPopup();
            });
        }
    } else if (mapContainer) {
        mapContainer.innerHTML =
            '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:1.5rem;text-align:center;background:#fff6ed;color:#89153a;">' +
            '<strong>Hello Chaaps by Lifestyle Naturals</strong>' +
            '<p style="font-size:0.9rem;margin:0.5rem 0 1rem;">170, Vinayaka Layout, Silver County Road, Bengaluru 560102</p>' +
            '<a href="https://maps.google.com/?q=Hello+Chaaps+By+Lifestyle+Naturals+HSR+Bangalore" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Open Google Maps ↗</a>' +
            '</div>';
    }

    // ---------------------------------------------------------
    // 4. Interactive Quick Menu Explorer Tabs
    // ---------------------------------------------------------
    const menuData = {
        'bbq-chaap': [
            { name: 'Signature Ghee Roast Soya Chaap', protein: '38g Protein', desc: 'Chaaps slow-roasted in desi ghee, rich in authentic flavors. (Must Try)' },
            { name: 'Tandoori Soya Chaap', protein: '38g Protein', desc: 'Smoky, tandoori-spiced chaap, ideal for kebab lovers. (Best Seller)' },
            { name: 'Malai Soya Chaap', protein: '38g Protein', desc: 'Creamy, buttery chaap offering a melt-in-mouth experience.' },
            { name: 'Malai Kali Mirch Soya Chaap', protein: '38g Protein', desc: 'Rich, creamy, black pepper-infused chaap for a bold flavor kick.' },
            { name: 'Lasuni (Butter Garlic) Soya Chaap', protein: '38g Protein', desc: 'Buttery garlic-flavored chaap, perfect for garlic lovers.' },
            { name: 'Afghani Soya Chaap', protein: '38g Protein', desc: 'Afghani-style creamy chaap, mild yet deeply flavorful.' },
            { name: 'Achari Soya Chaap', protein: '38g Protein', desc: 'Tangy, pickle-spiced chaap, ideal for spice lovers.' },
            { name: 'Chatpata Masala Soya Chaap', protein: '38g Protein', desc: 'Spicy, tangy chaap grilled with bold Indian spices.' },
            { name: 'Hariyali Soya Chaap', protein: '38g Protein', desc: 'Fresh mint-coriander marinated chaap, flavor-packed.' }
        ],
        'chinese-chaap': [
            { name: 'Chilli Soya Chaap', protein: '38g Protein', desc: 'Fiery and flavorful, tossed in spicy chilli sauce with green bell pepper.' },
            { name: 'Manchurian Soya Chaap', protein: '38g Protein', desc: 'Umami-rich, tangy, soaked in rich Manchurian sauce.' },
            { name: 'Pepper Dry Soya Chaap', protein: '38g Protein', desc: 'Spicy and aromatic, stir-fried with crushed black pepper.' }
        ],
        'paneer': [
            { name: 'Tandoori Paneer', protein: '6 Pcs', desc: 'Smoky and charred tandoori-spiced paneer, protein-packed.' },
            { name: 'Malai Paneer', protein: '6 Pcs', desc: 'Creamy and velvety paneer with a buttery texture.' },
            { name: 'Malai Kali Mirch Paneer', protein: '6 Pcs', desc: 'Creamy paneer with a bold punch of black pepper.' },
            { name: 'Lasuni (Butter Garlic) Paneer', protein: '6 Pcs', desc: 'Soft paneer tossed in buttery garlic sauce.' },
            { name: 'Afghani Paneer', protein: '6 Pcs', desc: 'Afghani-style creamy paneer with mild spices.' },
            { name: 'Achari Paneer', protein: '6 Pcs', desc: 'Zesty and tangy paneer infused with pickled spices.' },
            { name: 'Hariyali Paneer', protein: '6 Pcs', desc: 'Soft paneer marinated in fresh mint-coriander paste.' },
            { name: 'Chatpata Masala Paneer', protein: '6 Pcs', desc: 'Spicy and tangy paneer grilled to perfection.' }
        ],
        'rolls-specials': [
            { name: 'Hyderabadi Soya Chaap Biryani', protein: '25.33g Protein', desc: 'Best Seller — authentic Hyderabadi soya chaap biryani.' },
            { name: 'Paneer Stuffed Soya Chaap (6 Pcs)', protein: '38g Protein', desc: 'Jumbo chaap stuffed with spiced paneer & cheese filling.' },
            { name: '2 Rumali Roti & Ghee Roast Chaap', protein: '38g Protein', desc: 'Soft thin Rumali Roti paired with signature ghee-roasted chaap.' },
            { name: 'Tandoori Soya Chaap Roll', protein: '19g Protein', desc: 'Smoky tandoori soya chaap wrapped in soft Rumali Roti.' },
            { name: 'Malai Soya Chaap Roll', protein: '19g Protein', desc: 'Creamy grilled Malai soya chaap paired with fresh onions.' },
            { name: 'Rumali Roti', protein: 'Bread', desc: 'Soft, thin, hand-tossed flatbread for pairing with grills.' }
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
                    <span class="quick-dish-protein">${item.protein}</span>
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
    // 6. Full Menu Modal
    // ---------------------------------------------------------
    const menuModal = document.getElementById('full-menu-modal');
    const openMenuBtn = document.getElementById('open-menu-modal');
    const mobileOpenMenuBtn = document.getElementById('mobile-open-menu');
    const closeMenuBtn = document.getElementById('close-menu-modal');

    const openModal = () => {
        if (!menuModal) return;
        menuModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
        if (!menuModal) return;
        menuModal.classList.remove('active');
        document.body.style.overflow = '';
    };

    if (openMenuBtn) openMenuBtn.addEventListener('click', openModal);
    if (mobileOpenMenuBtn) mobileOpenMenuBtn.addEventListener('click', openModal);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeModal);

    if (menuModal) {
        menuModal.addEventListener('click', (e) => {
            if (e.target === menuModal) closeModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // ---------------------------------------------------------
    // 7. Placeholder Toast Notices (Contact / Franchise / IG)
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
