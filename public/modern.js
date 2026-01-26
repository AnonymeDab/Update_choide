// ============================================
// CHOUAIDE - Modern JavaScript Effects
// ============================================

document.addEventListener('DOMContentLoaded', function() {
  
  // ===== Smooth Scrolling & Fade Animations =====
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-slide-up');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all cards and service items
  document.querySelectorAll('.card, .service-card, [href*="/profils"]').forEach(el => {
    observer.observe(el);
  });

  // ===== Dark Mode Toggle =====
  const darkModeToggle = document.getElementById('darkModeToggle');
  if (darkModeToggle) {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
      darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    darkModeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      const isDark = document.body.classList.contains('dark-mode');
      localStorage.setItem('darkMode', isDark);
      darkModeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });
  }

  // ===== Form Validation =====
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      const inputs = this.querySelectorAll('input[required]');
      let isValid = true;

      inputs.forEach(input => {
        if (!input.value.trim()) {
          isValid = false;
          input.classList.add('border-red-500');
          input.classList.remove('border-gray-200');
        } else {
          input.classList.remove('border-red-500');
          input.classList.add('border-gray-200');
        }
      });

      if (!isValid) {
        e.preventDefault();
      }
    });
  });

  // ===== Password Toggle =====
  const passwordToggles = document.querySelectorAll('[data-password-toggle]');
  passwordToggles.forEach(toggle => {
    toggle.addEventListener('click', function() {
      const input = this.parentElement.querySelector('input');
      if (input.type === 'password') {
        input.type = 'text';
        this.classList.remove('fa-eye');
        this.classList.add('fa-eye-slash');
      } else {
        input.type = 'password';
        this.classList.remove('fa-eye-slash');
        this.classList.add('fa-eye');
      }
    });
  });

  // ===== Search Functionality =====
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      const query = this.value.toLowerCase();
      const cards = document.querySelectorAll('[data-service-name]');
      
      cards.forEach(card => {
        const name = card.getAttribute('data-service-name').toLowerCase();
        if (name.includes(query)) {
          card.style.display = 'block';
          card.classList.add('animate-slide-up');
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // ===== Mobile Menu Toggle =====
  const burgerMenu = document.getElementById('burger-menu');
  const mobileNav = document.getElementById('mobile-nav');
  
  if (burgerMenu && mobileNav) {
    burgerMenu.addEventListener('click', function() {
      mobileNav.classList.toggle('hidden');
      this.classList.toggle('active');
    });

    // Close menu when link is clicked
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', function() {
        mobileNav.classList.add('hidden');
        burgerMenu.classList.remove('active');
      });
    });
  }

  // ===== User Popup Menu =====
  const userIcon = document.getElementById('userIcon');
  const userPopup = document.getElementById('userPopup');
  
  if (userIcon && userPopup) {
    userIcon.addEventListener('click', function(e) {
      userPopup.classList.toggle('hidden');
      e.stopPropagation();
    });

    document.addEventListener('click', function() {
      userPopup.classList.add('hidden');
    });

    userPopup.addEventListener('click', function(e) {
      e.stopPropagation();
    });
  }

  // ===== Button Ripple Effect =====
  const buttons = document.querySelectorAll('.btn, button');
  buttons.forEach(button => {
    button.addEventListener('mousedown', function(e) {
      const ripple = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      ripple.classList.add('ripple');

      this.appendChild(ripple);

      setTimeout(() => ripple.remove(), 600);
    });
  });

  // ===== Input Focus Effects =====
  const inputs = document.querySelectorAll('input, textarea, select');
  inputs.forEach(input => {
    input.addEventListener('focus', function() {
      this.parentElement.classList.add('ring-2', 'ring-sky-500');
    });

    input.addEventListener('blur', function() {
      this.parentElement.classList.remove('ring-2', 'ring-sky-500');
    });
  });

  // ===== Smooth Page Transitions =====
  if (window.location.pathname === '/') {
    document.body.classList.add('animate-fade-in');
  }

  // ===== Toast Notifications =====
  window.showToast = function(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `fixed bottom-4 right-4 px-6 py-3 rounded-lg text-white font-medium shadow-lg animate-slide-up z-50`;
    
    const bgColor = {
      'success': 'bg-green-500',
      'error': 'bg-red-500',
      'warning': 'bg-yellow-500',
      'info': 'bg-sky-500'
    }[type] || 'bg-sky-500';
    
    toast.classList.add(bgColor);
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.remove('animate-slide-up');
      toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  };

  // ===== Utility: Add class with delay =====
  window.addClassWithDelay = function(element, className, delay) {
    setTimeout(() => {
      element.classList.add(className);
    }, delay);
  };

  console.log('🎉 ChouAide Modern Effects Loaded!');
});

// ===== Prevent multiple form submissions =====
document.addEventListener('submit', function(e) {
  const form = e.target;
  if (form.hasAttribute('data-submitting')) {
    e.preventDefault();
    return;
  }
  
  form.setAttribute('data-submitting', 'true');
  const button = form.querySelector('button[type="submit"]');
  if (button) {
    button.disabled = true;
    button.classList.add('opacity-50', 'cursor-not-allowed');
  }
}, true);
