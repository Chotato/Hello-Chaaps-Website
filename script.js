document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Toggle icon
            if (navLinks.classList.contains('active')) {
                mobileMenuBtn.textContent = '✕';
            } else {
                mobileMenuBtn.textContent = '☰';
            }
        });
    }

    // Close mobile menu on link click
    const links = document.querySelectorAll('.nav-links a');
    links.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                mobileMenuBtn.textContent = '☰';
            }
        });
    });

    // Smooth Scrolling for anchor links (fallback/enhancement)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Adjust for fixed header height
                const headerHeight = document.querySelector('header').offsetHeight;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerHeight;
  
                window.scrollTo({
                     top: offsetPosition,
                     behavior: "smooth"
                });
            }
        });
    });

    // Auto-scroll reviews slightly on load to indicate scrollability
    const reviewsContainer = document.querySelector('.reviews-container');
    if(reviewsContainer) {
        setTimeout(() => {
            reviewsContainer.scrollBy({ left: 50, behavior: 'smooth' });
            setTimeout(() => {
                reviewsContainer.scrollBy({ left: -50, behavior: 'smooth' });
            }, 500);
        }, 1500);
    }

    // Modal Logic
    const menuModal = document.getElementById('full-menu-modal');
    const openMenuBtn = document.getElementById('open-menu-modal');
    const closeMenuBtn = document.getElementById('close-menu-modal');

    if (openMenuBtn && menuModal && closeMenuBtn) {
        openMenuBtn.addEventListener('click', () => {
            menuModal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        });

        closeMenuBtn.addEventListener('click', () => {
            menuModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });

        // Close on clicking outside the content
        menuModal.addEventListener('click', (e) => {
            if (e.target === menuModal) {
                menuModal.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    }
});
