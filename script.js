// ===== Global Variables =====
let loggedIn = false;
let currentSection = 'home';
let lastScroll = 0;

// Sample data for demonstration
const riceClasses = [
    { name: "Freshly Harvested", description: "Rice is fresh with high moisture content and optimal quality." },
    { name: "Stored 1-3 Months", description: "Rice shows initial signs of aging but maintains good quality." },
    { name: "Stored 4-6 Months", description: "Noticeable changes in texture and aroma, but still acceptable quality." },
    { name: "Stored 7-12 Months", description: "Significant quality degradation, not recommended for premium use." },
    { name: "Over 1 Year", description: "Severely degraded quality, not suitable for consumption." }
];

const parameters = [
    { name: "Moisture Content", value: "12.5%", contribution: "High - suggests newer rice" },
    { name: "Color Uniformity", value: "0.87", contribution: "Medium - slight ageing" },
    { name: "NIR Band 1100-1300nm", value: "0.42", contribution: "Low - indicates longer storage" },
    { name: "Starch Crystallinity", value: "0.68", contribution: "Medium - moderate retrogradation" },
    { name: "Aroma Compounds", value: "0.35", contribution: "Low - reduced volatile compounds" }
];

// ===== DOM Elements =====
const navLinks = document.querySelectorAll('.nav-link');
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const loginBtn = document.getElementById('login-btn');
const loginModal = document.getElementById('login-modal');
const signupModal = document.getElementById('signup-modal');
const closeLoginModal = document.getElementById('close-login');
const closeSignupModal = document.getElementById('close-signup');
const showSignupLink = document.getElementById('show-signup');
const showLoginLink = document.getElementById('show-login');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const fileUpload = document.getElementById('file-upload');
const dropArea = document.getElementById('drop-area');
const preview = document.getElementById('preview');
const previewPlaceholder = document.getElementById('preview-placeholder');
const imagePreview = document.getElementById('image-preview');
const classifyBtn = document.getElementById('classify-btn');
const changeImageBtn = document.getElementById('change-image');
const resultPanel = document.getElementById('result-panel');
const riceTypeResult = document.getElementById('rice-type-result');
const predictedClassEl = document.getElementById('predicted-class');
const confidenceEl = document.getElementById('confidence');
const explanationText = document.getElementById('explanation-text');
const parameterTable = document.getElementById('parameter-table');
const contactForm = document.getElementById('contact-form');
const dashboardSection = document.getElementById('dashboard');
const mainContent = document.querySelector('main');

// ===== Event Listeners =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize
    updateNav();
    setupEventListeners();
    
    // For demo purposes, pre-populate the parameter table
    populateParameterTable();
    
    // Add scroll event for navbar
    window.addEventListener('scroll', handleScroll);
    
    // Initial check for navbar
    handleScroll();
});

function setupEventListeners() {
    // Mobile menu toggle
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
    }

    // Close mobile menu when clicking a nav link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Login button click
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (loggedIn) {
                // Go to dashboard
                showDashboard();
            } else {
                // Show login modal
                loginModal.style.display = 'flex';
                setTimeout(() => {
                    loginModal.classList.add('active');
                }, 10);
            }
        });
    }

    // Close login modal
    if (closeLoginModal) {
        closeLoginModal.addEventListener('click', () => {
            closeModal(loginModal);
        });
    }

    // Close signup modal
    if (closeSignupModal) {
        closeSignupModal.addEventListener('click', () => {
            closeModal(signupModal);
        });
    }

    // Show signup modal from login
    if (showSignupLink) {
        showSignupLink.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal(loginModal);
            setTimeout(() => {
                openModal(signupModal);
            }, 300);
        });
    }

    // Show login modal from signup
    if (showLoginLink) {
        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal(signupModal);
            setTimeout(() => {
                openModal(loginModal);
            }, 300);
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            closeModal(loginModal);
        }
        if (e.target === signupModal) {
            closeModal(signupModal);
        }
    });

    // Login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Dummy login - just toggle the state
            loggedIn = true;
            updateNav();
            closeModal(loginModal);
            showDashboard();
        });
    }

    // Sign up form submission
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get form values
            const password = document.getElementById('signup-password').value;
            const confirmPassword = document.getElementById('signup-confirm-password').value;
            
            // Validate passwords match
            if (password !== confirmPassword) {
                alert('Passwords do not match. Please try again.');
                return;
            }
            
            // Validate password strength (basic)
            if (password.length < 8) {
                alert('Password must be at least 8 characters long.');
                return;
            }
            
            // Dummy signup - just toggle the state
            loggedIn = true;
            updateNav();
            closeModal(signupModal);
            
            // Show success message
            alert('Account created successfully! Welcome to SpectralQ.');
            showDashboard();
        });
    }

    // File upload handling
    if (fileUpload) {
        fileUpload.addEventListener('change', handleFileSelect);
    }

    // Drag and drop handling
    if (dropArea) {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, preventDefaults, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            dropArea.addEventListener(eventName, highlight, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, unhighlight, false);
        });

        dropArea.addEventListener('drop', handleDrop, false);
        dropArea.addEventListener('click', () => fileUpload.click());
    }

    // Classify button click
    if (classifyBtn) {
        classifyBtn.addEventListener('click', classifyRice);
    }

    // Change image button
    if (changeImageBtn) {
        changeImageBtn.addEventListener('click', resetClassifier);
    }

    // Contact form submission
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            // Don't prevent default for login button
            if (this.id === 'login-btn' && !loggedIn) {
                return;
            }
            
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#' || targetId === '#!') return;
            
            if (targetId === '#dashboard') {
                showDashboard();
                return;
            } else if (targetId !== '#home') {
                // Hide dashboard if showing
                if (dashboardSection && dashboardSection.style.display === 'block') {
                    dashboardSection.style.display = 'none';
                    if (mainContent) mainContent.style.display = 'block';
                }
            }
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                if (navMenu && navMenu.classList.contains('active')) {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
    });
}

// ===== Functions =====
function openModal(modal) {
    if (modal) {
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
    }
}

function closeModal(modal) {
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

function updateNav() {
    if (loggedIn) {
        loginBtn.innerHTML = '<i class="fa-regular fa-user"></i><span>Dashboard</span>';
    } else {
        loginBtn.innerHTML = '<i class="fa-regular fa-user"></i><span>Login / Sign Up</span>';
    }
}

function showDashboard() {
    // Hide all sections
    document.querySelectorAll('section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show dashboard
    if (dashboardSection) {
        dashboardSection.style.display = 'block';
    }
    
    // Scroll to top
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function highlight() {
    dropArea.classList.add('highlight');
}

function unhighlight() {
    dropArea.classList.remove('highlight');
}

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles(files);
}

function handleFileSelect(e) {
    const files = e.target.files;
    handleFiles(files);
}

function handleFiles(files) {
    if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.src = e.target.result;
                preview.style.display = 'block';
                previewPlaceholder.style.display = 'none';
                dropArea.style.display = 'none';
                imagePreview.style.display = 'block';
                resultPanel.style.display = 'none';
            };
            reader.readAsDataURL(file);
        } else {
            alert('Please select a valid image file.');
        }
    }
}

function resetClassifier() {
    fileUpload.value = '';
    preview.src = '#';
    preview.style.display = 'none';
    previewPlaceholder.style.display = 'flex';
    imagePreview.style.display = 'none';
    dropArea.style.display = 'flex';
    resultPanel.style.display = 'none';
}

function classifyRice() {
    if (!preview.src || preview.src === window.location.href) {
        alert('Please select an image first.');
        return;
    }

    // Show loading state
    classifyBtn.disabled = true;
    classifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Classifying...';

    // Simulate API call delay
    setTimeout(() => {
        // Rice types for random prediction
        const riceTypes = [
            'Basmati Rice',
            'Jasmine Rice',
            'Arborio Rice',
            'Brown Rice',
            'Sushi Rice',
            'Wild Rice'
        ];
        
        // Get random rice type and storage class for demo
        const randomRiceType = riceTypes[Math.floor(Math.random() * riceTypes.length)];
        const randomClass = riceClasses[Math.floor(Math.random() * riceClasses.length)];
        const randomConfidence = (Math.random() * 30 + 70).toFixed(1); // Random between 70-100
        
        // Update UI with results
        riceTypeResult.textContent = randomRiceType;
        predictedClassEl.textContent = randomClass.name;
        confidenceEl.textContent = `${randomConfidence}%`;
        explanationText.textContent = `Detected ${randomRiceType} - ${randomClass.description}`;
        
        // Show result panel
        resultPanel.style.display = 'block';
        
        // Reset button
        classifyBtn.disabled = false;
        classifyBtn.innerHTML = '<i class="fa-solid fa-microchip"></i> Classify Rice';
        
        // Scroll to results
        resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 1500);
}

function populateParameterTable() {
    if (!parameterTable) return;
    
    // Clear existing rows
    parameterTable.innerHTML = '';
    
    // Add parameter rows
    parameters.forEach(param => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${param.name}</td>
            <td>${param.value}</td>
            <td>${param.contribution}</td>
        `;
        parameterTable.appendChild(row);
    });
}

function handleContactSubmit(e) {
    e.preventDefault();
    
    // Basic validation
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('message').value.trim();
    
    if (!name || !email || !message) {
        alert('Please fill in all fields.');
        return;
    }
    
    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Please enter a valid email address.');
        return;
    }
    
    // In a real app, you would send the form data to a server here
    console.log('Form submitted:', { name, email, message });
    
    // Show success message
    alert('Thank you for your message! We will get back to you soon.');
    
    // Reset form
    contactForm.reset();
}

function updateActiveNavLink() {
    let fromTop = window.scrollY + 100; // Add offset for fixed header
    
    // Find all sections
    const sections = document.querySelectorAll('section[id]');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (fromTop >= sectionTop && fromTop < sectionTop + sectionHeight) {
            // Update active nav link
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
            
            // Update current section
            currentSection = sectionId;
        }
    });
}

// Initialize active nav link on page load
document.addEventListener('DOMContentLoaded', updateActiveNavLink);

// Dummy function to simulate API call (for future implementation)
async function classifyRiceImage(formData) {
    // In a real implementation, this would make a fetch request to your backend
    /*
    try {
        const response = await fetch('/api/classify-rice', {
            method: 'POST',
            body: formData
        });
        return await response.json();
    } catch (error) {
        console.error('Error classifying rice image:', error);
        throw error;
    }
    */
    
    // For demo purposes, return a mock response
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                prediction: {
                    class: riceClasses[Math.floor(Math.random() * riceClasses.length)].name,
                    confidence: (Math.random() * 30 + 70).toFixed(1),
                    parameters: parameters
                }
            });
        }, 1500);
    });
}