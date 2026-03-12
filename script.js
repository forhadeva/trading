// Fundifys Interactions

document.addEventListener('DOMContentLoaded', () => {

    // 1. Scroll Reveal Animation
    const revealElements = document.querySelectorAll('.reveal');
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // observer.unobserve(entry.target); // Optional: only animate once
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // 2. Header Scroll Effect
    const header = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('active');
        } else {
            header.classList.remove('active');
        }
    });

    // 3. FAQ Accordion
    const faqToggles = document.querySelectorAll('.faq-toggle');
    faqToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const content = toggle.nextElementSibling;
            const isOpen = toggle.classList.contains('active');

            // Close all others
            faqToggles.forEach(other => {
                other.classList.remove('active');
                other.nextElementSibling.style.maxHeight = null;
                other.nextElementSibling.style.paddingBottom = '0';
            });

            if (!isOpen) {
                toggle.classList.add('active');
                content.style.maxHeight = content.scrollHeight + "px";
                content.style.paddingBottom = "1.25rem";
            }
        });
    });

    // 4. Smooth Scrolling for Nav Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({
                    top: target.offsetTop - 80, // Offset for header
                    behavior: 'smooth'
                });
            }
        });
    });

    // 5. Pricing Toggle
    const btnStep1 = document.getElementById('btn-step-1');
    const btnStep2 = document.getElementById('btn-step-2');
    const pricingStep1 = document.getElementById('pricing-step-1');
    const pricingStep2 = document.getElementById('pricing-step-2');

    if (btnStep1 && btnStep2 && pricingStep1 && pricingStep2) {
        btnStep1.addEventListener('click', () => {
            // Update button styles
            btnStep1.className = 'px-6 py-2 rounded-lg bg-brand text-white font-bold text-sm shadow-lg transition-all';
            btnStep2.className = 'px-6 py-2 rounded-lg text-gray-400 font-bold text-sm hover:text-white transition-all';
            
            // Show Step 1
            pricingStep1.classList.remove('hidden', 'absolute', 'top-0', 'left-0', 'w-full');
            setTimeout(() => {
                pricingStep1.classList.remove('opacity-0', 'pointer-events-none');
                pricingStep1.classList.add('opacity-100');
            }, 10);
            
            // Hide Step 2
            pricingStep2.classList.remove('opacity-100');
            pricingStep2.classList.add('opacity-0', 'pointer-events-none', 'absolute', 'top-0', 'left-0', 'w-full');
            setTimeout(() => {
                pricingStep2.classList.add('hidden');
            }, 300);
        });

        btnStep2.addEventListener('click', () => {
            // Update button styles
            btnStep2.className = 'px-6 py-2 rounded-lg bg-brand text-white font-bold text-sm shadow-lg transition-all';
            btnStep1.className = 'px-6 py-2 rounded-lg text-gray-400 font-bold text-sm hover:text-white transition-all';
            
            // Show Step 2
            pricingStep2.classList.remove('hidden', 'absolute', 'top-0', 'left-0', 'w-full');
            setTimeout(() => {
                pricingStep2.classList.remove('opacity-0', 'pointer-events-none');
                pricingStep2.classList.add('opacity-100');
            }, 10); // Small delay to allow display block to apply
            
            // Hide Step 1
            pricingStep1.classList.remove('opacity-100');
            pricingStep1.classList.add('opacity-0', 'pointer-events-none', 'absolute', 'top-0', 'left-0', 'w-full');
            setTimeout(() => {
                pricingStep1.classList.add('hidden');
            }, 300);
        });
    }

});
