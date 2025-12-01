// Service Pricing Configuration
const servicePricing = {
    'graphic-design': {
        name: 'Graphic Design',
        description: 'Professional graphic design services including YouTube thumbnails, Instagram posts, and advertisement designs. High-quality visuals that capture attention and drive engagement.',
        options: {
            'youtube-thumbnail': { 
                name: 'YouTube Thumbnail', 
                single: 15, 
                package: 100, 
                packageCount: 15 
            },
            'logo-design': { 
                name: 'Logo Design', 
                single: 45, 
                package: 200, 
                packageCount: 6 
            },
            'ads-design': { 
                name: 'Ads Design', 
                single: 15, 
                package: 100, 
                packageCount: 15 
            }
        }
    },
    'video-editing': {
        name: 'Video Editing',
        description: 'Expert video editing for both short-form and long-form content. Perfect for social media, YouTube, commercials, and corporate videos with professional quality.',
        options: {
            'short-form': { 
                name: 'Short Form Video', 
                single: 25, 
                package: 300, 
                packageCount: 15,
                description: 'Videos under 3 minutes (Reels, TikTok, Shorts)'
            },
            'long-form': { 
                name: 'Long Form Video', 
                single: 40, 
                package: 500, 
                packageCount: 15,
                description: 'Videos over 3 minutes (YouTube, Tutorials, Documentaries)'
            }
        }
    },
    'tech-development': {
        name: 'Tech Development',
        description: 'Comprehensive technology development services including websites, mobile apps, AI solutions, and security systems. Built with modern technologies and best practices.',
        options: {
            'web-development': {
                name: 'Web Development',
                tiers: [
                    { name: '6 Pages Website', price: 300, description: 'Up to 6 pages with basic functionality' },
                    { name: '6+ Pages Website', price: 450, description: '6+ pages with advanced features (up to $800)' }
                ]
            },
            'mobile-app': {
                name: 'Mobile App Development',
                tiers: [
                    { name: 'Simple App', price: 500, description: 'Basic functionality and UI' },
                    { name: 'Advanced App', price: 1000, description: 'Complex features and premium design' }
                ]
            },
            'ai-development': {
                name: 'AI Development',
                tiers: [
                    { name: 'Simple AI', price: 1000, description: 'Basic AI integration and functionality' },
                    { name: 'Advanced AI', price: 2000, description: 'Complex AI systems and machine learning' }
                ]
            }
        }
    }
};

// Global Variables
let currentService = '';
let currentSelections = {};
let currentTotal = 0;

// Google Apps Script Web App URL - REPLACE WITH YOUR ACTUAL URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwGOHmvpKhCRZvNOc8NmeSbgM1_S4gXo7qun_h6ZBKGNZtYVEZn5VMROAD5HTdLWsE4/exec';

// DOM Elements
const halfPageModal = document.getElementById('halfPageModal');
const modalOverlay = document.createElement('div');
modalOverlay.className = 'modal-overlay';
document.body.appendChild(modalOverlay);

const modalIcon = document.getElementById('modalIcon');
const modalTitle = document.getElementById('modalTitle');
const modalDescription = document.getElementById('modalDescription');
const serviceSelection = document.getElementById('serviceSelection');
const summaryItems = document.getElementById('summaryItems');
const totalAmount = document.getElementById('totalAmount');
const orderForm = document.getElementById('orderForm');

// Notification Modals
const successModal = document.getElementById('successModal');
const errorModal = document.getElementById('errorModal');
const orderIdDisplay = document.getElementById('orderIdDisplay');
const errorMessage = document.getElementById('errorMessage');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initializeTypedJS();
});

function initializeEventListeners() {
    // Order buttons
    const orderButtons = document.querySelectorAll('.order-btn');
    orderButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            openOrderModal(button);
        });
    });

    // Home order button
    const homeOrderBtn = document.getElementById('homeOrderBtn');
    if (homeOrderBtn) {
        homeOrderBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showServiceSelectionModal();
        });
    }

    // Modal close buttons
    document.getElementById('closeModal').addEventListener('click', closeOrderModal);
    modalOverlay.addEventListener('click', closeOrderModal);
    document.getElementById('closeSuccessModal').addEventListener('click', closeSuccessModal);
    document.getElementById('closeErrorModal').addEventListener('click', closeErrorModal);

    // Escape key to close modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (halfPageModal.classList.contains('active')) closeOrderModal();
            if (successModal.classList.contains('active')) closeSuccessModal();
            if (errorModal.classList.contains('active')) closeErrorModal();
        }
    });

    // Form submission
    orderForm.addEventListener('submit', handleOrderSubmission);
}

function initializeTypedJS() {
    const typed = new Typed('.multiple-text', {
        strings: ["Graphic Design", "Video Editing", "Tech Dev"],
        typeSpeed: 70,
        backSpeed: 30,
        backDelay: 1000,
        loop: true
    });
}

function openOrderModal(button) {
    currentService = button.getAttribute('data-service');
    const iconClass = button.getAttribute('data-icon');
    
    // Reset selections
    currentSelections = {};
    currentTotal = 0;
    
    // Set modal content
    modalIcon.className = iconClass;
    modalTitle.textContent = servicePricing[currentService].name;
    modalDescription.textContent = servicePricing[currentService].description;
    
    // Generate service options
    generateServiceOptions(currentService);
    
    // Update order summary
    updateOrderSummary();
    
    // Show modal
    halfPageModal.classList.add('active');
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeOrderModal() {
    halfPageModal.classList.remove('active');
    modalOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
    orderForm.reset();
}

function generateServiceOptions(service) {
    let html = '';
    
    if (service === 'graphic-design' || service === 'video-editing') {
        const serviceType = service === 'graphic-design' ? 'designType' : 'videoType';
        const options = servicePricing[service].options;
        
        html = `
            <div class="service-option-group">
                <h5><i class='bx bx-category'></i> Select ${service === 'graphic-design' ? 'Design' : 'Video'} Type</h5>
                <div class="option-buttons" id="typeButtons">
                    ${Object.entries(options).map(([key, option]) => `
                        <button class="option-btn" data-type="${key}">
                            ${option.name}
                            ${option.description ? `<br><small>${option.description}</small>` : ''}
                        </button>
                    `).join('')}
                </div>
            </div>
            <div class="service-option-group" id="packageSelection" style="display: none;">
                <h5><i class='bx bx-package'></i> Choose Package</h5>
                <div class="package-options">
                    <div class="package-option" data-package="single">
                        <h6>Single ${service === 'graphic-design' ? 'Design' : 'Video'}</h6>
                        <div class="price">$<span id="singlePrice">0</span></div>
                        <small>Per ${service === 'graphic-design' ? 'design' : 'video'}</small>
                    </div>
                    <div class="package-option" data-package="bundle">
                        <h6>Bundle Package</h6>
                        <div class="price">$<span id="bundlePrice">0</span></div>
                        <div class="savings" id="savingsText"></div>
                        <small><span id="bundleCount">0</span> ${service === 'graphic-design' ? 'designs' : 'videos'}</small>
                    </div>
                </div>
                <div class="quantity-selector" id="quantitySelector" style="display: none;">
                    <label for="quantity">Quantity:</label>
                    <input type="number" id="quantity" class="quantity-input" min="1" value="1" max="50">
                </div>
            </div>
        `;
    } else if (service === 'tech-development') {
        html = `
            <div class="service-option-group">
                <h5><i class='bx bx-category'></i> Select Development Type</h5>
                <div class="option-buttons" id="devTypeButtons">
                    ${Object.entries(servicePricing[service].options).map(([key, option]) => `
                        <button class="option-btn" data-type="${key}">
                            ${option.name}
                        </button>
                    `).join('')}
                </div>
            </div>
            <div class="service-option-group" id="tierSelection" style="display: none;">
                <h5><i class='bx bx-stats'></i> Select Tier</h5>
                <div class="package-options" id="tierOptions">
                    <!-- Tier options will be dynamically generated -->
                </div>
            </div>
        `;
    }
    
    serviceSelection.innerHTML = html;
    setupOptionHandlers(service);
}

function setupOptionHandlers(service) {
    if (service === 'graphic-design' || service === 'video-editing') {
        const serviceType = service === 'graphic-design' ? 'designType' : 'videoType';
        
        // Type selection
        document.querySelectorAll('#typeButtons .option-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('#typeButtons .option-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                const type = this.getAttribute('data-type');
                currentSelections[serviceType] = type;
                currentSelections.packageType = null;
                
                // Show package selection
                document.getElementById('packageSelection').style.display = 'block';
                
                // Update prices
                const option = servicePricing[service].options[type];
                document.getElementById('singlePrice').textContent = option.single;
                document.getElementById('bundlePrice').textContent = option.package;
                document.getElementById('bundleCount').textContent = option.packageCount;
                document.getElementById('savingsText').textContent = `Save $${(option.single * option.packageCount) - option.package}`;
                
                // Reset package selection
                document.querySelectorAll('.package-option').forEach(p => p.classList.remove('active'));
                document.getElementById('quantitySelector').style.display = 'none';
                
                updateOrderSummary();
            });
        });
        
        // Package selection
        document.querySelectorAll('.package-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.package-option').forEach(o => o.classList.remove('active'));
                this.classList.add('active');
                
                currentSelections.packageType = this.getAttribute('data-package');
                
                // Show quantity selector for single items
                if (currentSelections.packageType === 'single') {
                    document.getElementById('quantitySelector').style.display = 'flex';
                } else {
                    document.getElementById('quantitySelector').style.display = 'none';
                }
                
                updateOrderSummary();
            });
        });
        
        // Quantity change
        const quantityInput = document.getElementById('quantity');
        if (quantityInput) {
            quantityInput.addEventListener('input', updateOrderSummary);
        }
        
    } else if (service === 'tech-development') {
        // Development type selection
        document.querySelectorAll('#devTypeButtons .option-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('#devTypeButtons .option-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                const type = this.getAttribute('data-type');
                currentSelections.devType = type;
                currentSelections.tier = null;
                
                // Show tier selection
                document.getElementById('tierSelection').style.display = 'block';
                
                // Generate tier options
                const tiers = servicePricing[service].options[type].tiers;
                const tierOptions = document.getElementById('tierOptions');
                tierOptions.innerHTML = tiers.map(tier => `
                    <div class="package-option" data-tier-price="${tier.price}">
                        <h6>${tier.name}</h6>
                        <div class="price">$${tier.price}</div>
                        <small>${tier.description}</small>
                    </div>
                `).join('');
                
                // Tier selection
                document.querySelectorAll('#tierSelection .package-option').forEach(tierOption => {
                    tierOption.addEventListener('click', function() {
                        document.querySelectorAll('#tierSelection .package-option').forEach(t => t.classList.remove('active'));
                        this.classList.add('active');
                        
                        currentSelections.tier = {
                            name: this.querySelector('h6').textContent,
                            price: parseInt(this.getAttribute('data-tier-price'))
                        };
                        
                        updateOrderSummary();
                    });
                });
                
                updateOrderSummary();
            });
        });
    }
}

function updateOrderSummary() {
    summaryItems.innerHTML = '';
    currentTotal = 0;
    
    if (currentService === 'graphic-design' || currentService === 'video-editing') {
        const serviceType = currentService === 'graphic-design' ? 'designType' : 'videoType';
        
        if (currentSelections[serviceType] && currentSelections.packageType) {
            const option = servicePricing[currentService].options[currentSelections[serviceType]];
            
            if (currentSelections.packageType === 'single') {
                const quantity = parseInt(document.getElementById('quantity')?.value) || 1;
                const itemTotal = option.single * quantity;
                currentTotal = itemTotal;
                
                summaryItems.innerHTML = `
                    <div class="summary-item">
                        <div class="item-details">
                            ${option.name} (Single) × ${quantity}
                        </div>
                        <div class="item-price">$${itemTotal}</div>
                    </div>
                `;
            } else {
                currentTotal = option.package;
                
                summaryItems.innerHTML = `
                    <div class="summary-item">
                        <div class="item-details">
                            ${option.name} Bundle (${option.packageCount} ${currentService === 'graphic-design' ? 'designs' : 'videos'})
                        </div>
                        <div class="item-price">$${option.package}</div>
                    </div>
                    <div class="summary-item">
                        <div class="item-details" style="color: #4CAF50; font-style: italic;">
                            You save $${(option.single * option.packageCount) - option.package}
                        </div>
                        <div class="item-price" style="color: #4CAF50;">-$${(option.single * option.packageCount) - option.package}</div>
                    </div>
                `;
            }
        }
    } else if (currentService === 'tech-development') {
        if (currentSelections.devType && currentSelections.tier) {
            currentTotal = currentSelections.tier.price;
            
            summaryItems.innerHTML = `
                <div class="summary-item">
                    <div class="item-details">
                        ${servicePricing[currentService].options[currentSelections.devType].name} - ${currentSelections.tier.name}
                    </div>
                    <div class="item-price">$${currentSelections.tier.price}</div>
                </div>
            `;
        }
    }
    
    totalAmount.textContent = currentTotal;
}

function showServiceSelectionModal() {
    const serviceSelectionHTML = `
        <div class="service-selection-modal" id="serviceSelectionModal">
            <div class="service-selection-content">
                <div class="service-selection-header">
                    <h3>Choose a Service</h3>
                    <span class="close-service-modal">&times;</span>
                </div>
                <div class="service-options">
                    <div class="service-option" data-service="graphic-design">
                        <div class="service-icon">
                            <i class='bx bx-pencil'></i>
                        </div>
                        <h4>Graphic Design</h4>
                        <p>From $15/design</p>
                    </div>
                    <div class="service-option" data-service="video-editing">
                        <div class="service-icon">
                            <i class='bx bx-video'></i>
                        </div>
                        <h4>Video Editing</h4>
                        <p>From $25/video</p>
                    </div>
                    <div class="service-option" data-service="tech-development">
                        <div class="service-icon">
                            <i class='bx bx-code-alt'></i>
                        </div>
                        <h4>Tech Development</h4>
                        <p>From $300/project</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if present
    const existingModal = document.getElementById('serviceSelectionModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', serviceSelectionHTML);
    
    const modal = document.getElementById('serviceSelectionModal');
    modal.classList.add('active');
    
    // Event listeners for service selection modal
    const closeBtn = modal.querySelector('.close-service-modal');
    const serviceOptions = modal.querySelectorAll('.service-option');
    
    closeBtn.addEventListener('click', function() {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    });
    
    serviceOptions.forEach(option => {
        option.addEventListener('click', function() {
            const service = this.getAttribute('data-service');
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
            
            // Find and click the corresponding order button
            const targetButton = document.querySelector(`.order-btn[data-service="${service}"]`);
            if (targetButton) {
                targetButton.click();
            }
        });
    });
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        }
    });
}

async function handleOrderSubmission(e) {
    e.preventDefault();
    
    // Validate service selection
    if (!isServiceSelectionValid()) {
        showError('Please select service options before submitting your order.');
        return;
    }

    // Get form data
    const customerInfo = {
        name: document.getElementById('customerName').value.trim(),
        email: document.getElementById('customerEmail').value.trim(),
        phone: document.getElementById('customerPhone').value.trim(),
        requirements: document.getElementById('projectRequirements').value.trim()
    };

    // Validate required fields
    if (!customerInfo.name || !customerInfo.email) {
        showError('Please fill in all required fields (Name and Email).');
        return;
    }

    // Prepare order data
    const orderData = prepareOrderData(customerInfo);
    
    // Show loading state
    const submitBtn = orderForm.querySelector('.submit-order-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';
    submitBtn.disabled = true;

    try {
        // Submit order to Google Sheets
        const result = await submitOrderToGoogleSheets(orderData);
        
        if (result.success) {
            showSuccess(orderData.orderId);
            closeOrderModal();
            orderForm.reset();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Order submission error:', error);
        showError('There was an error processing your order. Please try again or contact us directly.');
    } finally {
        // Reset button state
        btnText.style.display = 'block';
        btnLoading.style.display = 'none';
        submitBtn.disabled = false;
    }
}

function prepareOrderData(customerInfo) {
    const orderId = 'AFR' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    
    const orderData = {
        orderId: orderId,
        serviceName: modalTitle.textContent,
        total: currentTotal,
        customerInfo: customerInfo,
        serviceDetails: '',
        quantity: 1
    };

    // Add service-specific details
    if (currentSelections.designType) {
        const option = servicePricing[currentService].options[currentSelections.designType];
        orderData.serviceDetails = `${option.name} - ${currentSelections.packageType === 'single' ? 'Single Design' : 'Bundle Package'}`;
        orderData.quantity = currentSelections.packageType === 'single' ? 
            (parseInt(document.getElementById('quantity')?.value) || 1) : 
            option.packageCount;
    } else if (currentSelections.videoType) {
        const option = servicePricing[currentService].options[currentSelections.videoType];
        orderData.serviceDetails = `${option.name} - ${currentSelections.packageType === 'single' ? 'Single Video' : 'Bundle Package'}`;
        orderData.quantity = currentSelections.packageType === 'single' ? 
            (parseInt(document.getElementById('quantity')?.value) || 1) : 
            option.packageCount;
    } else if (currentSelections.devType) {
        orderData.serviceDetails = `${servicePricing[currentService].options[currentSelections.devType].name} - ${currentSelections.tier.name}`;
    }

    return orderData;
}

async function submitOrderToGoogleSheets(orderData) {
    try {
        console.log('📤 Sending order to Google Sheets:', orderData);
        
        // Use a more compatible approach
        const formData = new URLSearchParams();
        formData.append('data', JSON.stringify(orderData));
        
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('✅ Google Sheets response:', result);
        
        return result;

    } catch (error) {
        console.error('❌ Error submitting to Google Sheets:', error);
        
        // Fallback: Store order locally
        storeOrderLocally(orderData);
        return { 
            success: true, 
            message: 'Order stored locally: ' + error.message 
        };
    }
}

function storeOrderLocally(orderData) {
    // Store order in localStorage as fallback
    const orders = JSON.parse(localStorage.getItem('afrirobotOrders') || '[]');
    orders.push({
        ...orderData,
        timestamp: new Date().toISOString(),
        status: 'stored_locally'
    });
    localStorage.setItem('afrirobotOrders', JSON.stringify(orders));
    
    console.log('Order stored locally:', orderData);
}

function isServiceSelectionValid() {
    if (currentService === 'graphic-design') {
        return currentSelections.designType && currentSelections.packageType;
    } else if (currentService === 'video-editing') {
        return currentSelections.videoType && currentSelections.packageType;
    } else if (currentService === 'tech-development') {
        return currentSelections.devType && currentSelections.tier;
    }
    return false;
}

function showSuccess(orderId) {
    orderIdDisplay.textContent = orderId;
    successModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeSuccessModal() {
    successModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

function showError(message) {
    errorMessage.textContent = message;
    errorModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeErrorModal() {
    errorModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Mobile menu functionality
const menuIcon = document.querySelector('#menu-icon');
const navbar = document.querySelector('.navbar');

if (menuIcon && navbar) {
    menuIcon.onclick = () => {
        menuIcon.classList.toggle('bx-x');
        navbar.classList.toggle('active');
    }
}

// Scroll sections active link
window.onscroll = () => {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('header nav a');
    
    sections.forEach(sec => {
        const top = window.scrollY;
        const offset = sec.offsetTop - 150;
        const height = sec.offsetHeight;
        const id = sec.getAttribute('id');

        if (top >= offset && top < offset + height) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                document.querySelector(`header nav a[href*=${id}]`).classList.add('active');
            });
        }
    });

    // Sticky navbar
    const header = document.querySelector('header');
    header.classList.toggle('sticky', window.scrollY > 100);

    // Remove toggle icon and navbar when click navbar link (scroll)
    if (menuIcon && navbar) {
        menuIcon.classList.remove('bx-x');
        navbar.classList.remove('active');
    }
};

// Scroll reveal
ScrollReveal({
    reset: true,
    distance: '80px',
    duration: 2000,
    delay: 200
});

ScrollReveal().reveal('.home-content, .heading', { origin: 'top' });
ScrollReveal().reveal('.home-img, .services-container', { origin: 'bottom' });
ScrollReveal().reveal('.home-content h1', { origin: 'left' });
ScrollReveal().reveal('.home-content p', { origin: 'left' });
/*=================== typed js ====================*/
const typed = new Typed('.multiple-text', {
    strings: ["Graphic Design","Video Editing","Tech Dev"],
    typeSpeed:70,
    backSpeed:30,
    backDelay:1000,
    loop: true   
});

const readMoreBtn = document.querySelector(".read-more-btn");
const text = document.querySelector(".text");

if (readMoreBtn && text) {
    readMoreBtn.addEventListener("click", (e) => {
        text.classList.toggle("show-more");
        if (readMoreBtn.innerText === "Read More") {
            readMoreBtn.innerText = "Read Less";
        } else {
            readMoreBtn.innerText = "Read More";
        }
    });
}

// Skills Animation
function initSkillsAnimation() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startIndividualSkillLoading();
            }
        });
    }, { threshold: 0.3 });
    
    const skillsSection = document.getElementById('skills');
    if (skillsSection) {
        observer.observe(skillsSection);
    }
}

function startIndividualSkillLoading() {
    const skillBars = document.querySelectorAll('.skill-progress');
    const skillPercentages = document.querySelectorAll('.skill-percentage');
    
    // Reset all progress bars to 0
    skillBars.forEach(bar => {
        bar.style.width = '0%';
        bar.classList.remove('animating');
    });
    
    // Reset all percentages to 0
    skillPercentages.forEach(percentage => {
        percentage.textContent = '0%';
        percentage.classList.remove('counting');
    });
    
    // Animate each skill individually with delays
    skillBars.forEach((bar, index) => {
        const targetWidth = bar.getAttribute('data-width');
        const percentageElement = skillPercentages[index];
        
        // Start animation after delay
        setTimeout(() => {
            // Set the CSS custom property
            bar.style.setProperty('--target-width', targetWidth + '%');
            
            // Add animating class to trigger CSS animation
            bar.classList.add('animating');
            
            // Animate the percentage number
            animatePercentage(percentageElement, 0, parseInt(targetWidth), 1500);
            
        }, index * 400); // Stagger the animations
    });
}

function animatePercentage(element, start, end, duration) {
    const startTime = performance.now();
    
    const updatePercentage = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.floor(start + (end - start) * easeOutQuart);
        
        element.textContent = currentValue + '%';
        
        if (progress < 1) {
            requestAnimationFrame(updatePercentage);
        } else {
            element.textContent = end + '%';
            element.classList.add('counting');
        }
    };
    
    requestAnimationFrame(updatePercentage);
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initSkillsAnimation();
    initializePortfolioShowcase();
    console.log('Portfolio showcase initialized');
});

// Also initialize when page loads
window.addEventListener('load', function() {
    initSkillsAnimation();
});










/*=================== Portfolio Showcase Modal Functionality ====================*/
function initializePortfolioShowcase() {
    const portfolioButtons = document.querySelectorAll('.view-portfolio-btn');
    const portfolioShowcaseModal = document.getElementById('portfolioShowcaseModal');
    const closeShowcaseModal = document.getElementById('closeShowcaseModal');
    
    if (!portfolioShowcaseModal || !closeShowcaseModal) {
        console.log('Portfolio modal elements not found');
        return;
    }

    // Open portfolio showcase modal
    portfolioButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Portfolio button clicked');
            
            // Close any other open modals
            if (halfPageModal.classList.contains('active')) {
                halfPageModal.classList.remove('active');
            }
            
            // Show portfolio modal
            portfolioShowcaseModal.classList.add('active');
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    // Close portfolio showcase modal
    closeShowcaseModal.addEventListener('click', () => {
        portfolioShowcaseModal.classList.remove('active');
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    // Category switching
    const categoryButtons = document.querySelectorAll('.category-btn');
    const showcaseCategories = document.querySelectorAll('.showcase-category');
    
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            
            // Update active category button
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding category content
            showcaseCategories.forEach(cat => {
                cat.classList.remove('active');
                if (cat.id === `${category}-showcase`) {
                    cat.classList.add('active');
                }
            });
        });
    });

    // View full size image functionality
    document.addEventListener('click', function(e) {
        if (e.target.closest('.view-btn') && e.target.closest('.view-btn').getAttribute('data-type') === 'image') {
            e.preventDefault();
            const previewItem = e.target.closest('.showcase-item');
            const img = previewItem.querySelector('img');
            const imgSrc = img.src;
            const imgAlt = img.alt;
            
            // Open image in new tab
            window.open(imgSrc, '_blank');
        }
        
        // Play video functionality
        if (e.target.closest('.play-btn') && e.target.closest('.play-btn').getAttribute('data-type') === 'video') {
            e.preventDefault();
            const previewItem = e.target.closest('.showcase-item');
            const videoContainer = previewItem.querySelector('.video-container');
            
            // Replace image with YouTube embed
            if (videoContainer && !videoContainer.classList.contains('video-loaded')) {
                const youtubeUrl = "https://www.youtube.com/embed/TWNZ6SPmuOw"; // Your YouTube video ID
                videoContainer.innerHTML = `
                    <iframe 
                        width="100%" 
                        height="200" 
                        src="${youtubeUrl}?autoplay=1" 
                        frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowfullscreen>
                    </iframe>
                `;
                videoContainer.classList.add('video-loaded');
            }
        }
    });

    // Escape key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && portfolioShowcaseModal.classList.contains('active')) {
            portfolioShowcaseModal.classList.remove('active');
            modalOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
}

// Update your existing DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    initSkillsAnimation();
    initializePortfolioShowcase();
    console.log('Portfolio showcase initialized');
});










/*=================== Enhanced Video Player Functionality ====================*/
function initializeVideoPlayer() {
    let currentVideoPlayer = null;
    
    
        
        // Play video functionality
        if (e.target.closest('.play-btn') && e.target.closest('.play-btn').getAttribute('data-type') === 'video') {
            e.preventDefault();
            const previewItem = e.target.closest('.showcase-item');
            const videoContainer = previewItem.querySelector('.video-container');
            const playBtn = e.target.closest('.play-btn');
            const videoId = playBtn.getAttribute('data-video-id');
            
            // Close any existing video player
            if (currentVideoPlayer && currentVideoPlayer !== videoContainer) {
                resetVideoPlayer(currentVideoPlayer);
            }
            
            // Replace image with enhanced YouTube embed
            if (videoContainer && !videoContainer.classList.contains('video-loaded')) {
                videoContainer.innerHTML = `
                    <div class="video-player">
                        <div class="video-wrapper">
                            <iframe 
                                id="yt-player-${videoId}"
                                width="100%" 
                                height="100%" 
                                src="https://www.youtube.com/embed/${videoId}?enablejsapi=1&modestbranding=1&rel=0" 
                                frameborder="0" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                allowfullscreen>
                            </iframe>
                        </div>
                        <div class="video-controls">
                            <button class="control-btn pause-btn" title="Pause">
                                <i class='bx bx-pause'></i>
                            </button>
                            <button class="control-btn play-btn-control" title="Play" style="display: none;">
                                <i class='bx bx-play'></i>
                            </button>
                            <button class="control-btn fullscreen-btn" title="Fullscreen">
                                <i class='bx bx-fullscreen'></i>
                            </button>
                            <button class="control-btn pip-btn" title="Picture in Picture">
                                <i class='bx bx-collapse'></i>
                            </button>
                        </div>
                    </div>
                `;
                videoContainer.classList.add('video-loaded');
                currentVideoPlayer = videoContainer;
                
                // Initialize YouTube API
                initializeYouTubePlayer(videoId);
            }
        }
        
        // Video controls
        if (e.target.closest('.pause-btn')) {
            e.preventDefault();
            pauseCurrentVideo();
        }
        
        if (e.target.closest('.play-btn-control')) {
            e.preventDefault();
            playCurrentVideo();
        }
        
        if (e.target.closest('.fullscreen-btn')) {
            e.preventDefault();
            toggleFullscreen(e.target.closest('.video-player'));
        }
        
        if (e.target.closest('.pip-btn')) {
            e.preventDefault();
            togglePictureInPicture(e.target.closest('.video-player'));
        }
    };
    
    // YouTube Player API
    let youtubePlayers = {};
    
    function initializeYouTubePlayer(videoId) {
        // The YouTube IFrame API will call this function when ready
        window.onYouTubeIframeAPIReady = function() {
            youtubePlayers[videoId] = new YT.Player(`yt-player-${videoId}`, {
                events: {
                    'onReady': onPlayerReady,
                    'onStateChange': onPlayerStateChange
                }
            });
        };
        
        // Load YouTube IFrame API if not already loaded
        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        } else {
            window.onYouTubeIframeAPIReady();
        }
    }
    
    function onPlayerReady(event) {
        // Player is ready
        console.log('YouTube player ready');
    }
    
    function onPlayerStateChange(event) {
        // Update control buttons based on player state
        const videoContainer = event.target.getIframe().closest('.video-container');
        if (videoContainer) {
            const pauseBtn = videoContainer.querySelector('.pause-btn');
            const playBtn = videoContainer.querySelector('.play-btn-control');
            
            if (event.data === YT.PlayerState.PLAYING) {
                pauseBtn.style.display = 'flex';
                playBtn.style.display = 'none';
            } else if (event.data === YT.PlayerState.PAUSED) {
                pauseBtn.style.display = 'none';
                playBtn.style.display = 'flex';
            }
        }
    }
    
    function pauseCurrentVideo() {
        const activeVideo = document.querySelector('.video-loaded iframe');
        if (activeVideo) {
            const videoId = activeVideo.id.replace('yt-player-', '');
            if (youtubePlayers[videoId]) {
                youtubePlayers[videoId].pauseVideo();
            }
        }
    }
    
    function playCurrentVideo() {
        const activeVideo = document.querySelector('.video-loaded iframe');
        if (activeVideo) {
            const videoId = activeVideo.id.replace('yt-player-', '');
            if (youtubePlayers[videoId]) {
                youtubePlayers[videoId].playVideo();
            }
        }
    }
    
    function toggleFullscreen(videoPlayer) {
        if (!document.fullscreenElement) {
            if (videoPlayer.requestFullscreen) {
                videoPlayer.requestFullscreen();
            } else if (videoPlayer.webkitRequestFullscreen) {
                videoPlayer.webkitRequestFullscreen();
            } else if (videoPlayer.msRequestFullscreen) {
                videoPlayer.msRequestFullscreen();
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
    
    function togglePictureInPicture(videoPlayer) {
        const iframe = videoPlayer.querySelector('iframe');
        if (iframe && iframe.requestPictureInPicture) {
            iframe.requestPictureInPicture();
        }
    }
    
    function resetVideoPlayer(videoContainer) {
        videoContainer.classList.remove('video-loaded');
        videoContainer.innerHTML = `
            <img src="${videoContainer.querySelector('img')?.src || 'shortform-preview.jpg'}" 
                 alt="Video Preview" 
                 onerror="this.src='https://via.placeholder.com/300x200/ff4d6d/000?text=Click+to+Play+Video'">
        `;
    }
    
    // Fullscreen change event listener
    document.addEventListener('fullscreenchange', function() {
        const fullscreenBtn = document.querySelector('.fullscreen-btn');
        if (fullscreenBtn) {
            if (document.fullscreenElement) {
                fullscreenBtn.innerHTML = '<i class=\'bx bx-exit-fullscreen\'></i>';
                fullscreenBtn.setAttribute('title', 'Exit Fullscreen');
            } else {
                fullscreenBtn.innerHTML = '<i class=\'bx bx-fullscreen\'></i>';
                fullscreenBtn.setAttribute('title', 'Fullscreen');
            }
        }
    });


// Update your existing DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    initSkillsAnimation();
    initializePortfolioShowcase();
    initializeVideoPlayer();
    console.log('Enhanced video player initialized');
});






/*=================== Enhanced Video Controls for Portfolio ====================*/
function initializeVideoControls() {
    // Video play/pause functionality
    document.addEventListener('click', function(e) {
        if (e.target.closest('.play-btn')) {
            e.preventDefault();
            const videoContainer = e.target.closest('.video-preview');
            const video = videoContainer?.querySelector('.portfolio-video');
            const playBtn = e.target.closest('.play-btn');
            
            if (video) {
                togglePlayPause(video, playBtn);
            }
        }
        
        if (e.target.closest('.fullscreen-btn')) {
            e.preventDefault();
            const videoContainer = e.target.closest('.video-preview');
            const video = videoContainer?.querySelector('.portfolio-video');
            
            if (video) {
                toggleFullscreen(videoContainer);
            }
        }
    });
    
    // Volume controls
    document.addEventListener('input', function(e) {
        if (e.target.classList.contains('volume-slider')) {
            const videoContainer = e.target.closest('.showcase-item');
            const video = videoContainer?.querySelector('.portfolio-video');
            
            if (video) {
                video.volume = e.target.value;
                updateVolumeIcon(e.target, e.target.value);
            }
        }
    });
    
    // Fullscreen change event listener
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
}

function handleFullscreenChange() {
    const fullscreenElement = document.fullscreenElement || 
                             document.webkitFullscreenElement ||
                             document.mozFullScreenElement ||
                             document.msFullscreenElement;
    
    const fullscreenButtons = document.querySelectorAll('.fullscreen-btn i');
    
    fullscreenButtons.forEach(icon => {
        if (fullscreenElement) {
            icon.className = 'bx bx-exit-fullscreen';
        } else {
            icon.className = 'bx bx-fullscreen';
        }
    });
}

function togglePlayPause(video, button) {
    if (video.paused) {
        video.play();
        updatePlayButton(button, true);
    } else {
        video.pause();
        updatePlayButton(button, false);
    }
}

function updatePlayButton(button, isPlaying) {
    const icon = button.querySelector('i');
    if (isPlaying) {
        icon.className = 'bx bx-pause';
        button.setAttribute('title', 'Pause');
    } else {
        icon.className = 'bx bx-play';
        button.setAttribute('title', 'Play');
    }
}

function toggleFullscreen(element) {
    if (!document.fullscreenElement) {
        // Enter fullscreen
        if (element.requestFullscreen) {
            element.requestFullscreen();
        } else if (element.webkitRequestFullscreen) {
            element.webkitRequestFullscreen();
        } else if (element.mozRequestFullScreen) {
            element.mozRequestFullScreen();
        } else if (element.msRequestFullscreen) {
            element.msRequestFullscreen();
        }
    } else {
        // Exit fullscreen
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
}

function toggleMute(button) {
    const videoContainer = button.closest('.showcase-item');
    const video = videoContainer?.querySelector('.portfolio-video');
    const volumeSlider = videoContainer?.querySelector('.volume-slider');
    
    if (video) {
        video.muted = !video.muted;
        updateMuteButton(button, video.muted);
        
        if (volumeSlider) {
            volumeSlider.value = video.muted ? 0 : video.volume;
            updateVolumeIcon(volumeSlider, volumeSlider.value);
        }
    }
}

function updateMuteButton(button, isMuted) {
    const icon = button.querySelector('i');
    if (isMuted) {
        icon.className = 'bx bx-volume-mute';
        button.setAttribute('title', 'Unmute');
    } else {
        icon.className = 'bx bx-volume-full';
        button.setAttribute('title', 'Mute');
    }
}

function setVolume(value) {
    const videoContainer = event.target.closest('.showcase-item');
    const video = videoContainer?.querySelector('.portfolio-video');
    const muteButton = videoContainer?.querySelector('.control-btn[onclick*="toggleMute"]');
    
    if (video) {
        video.volume = value;
        video.muted = value == 0;
        
        if (muteButton) {
            updateMuteButton(muteButton, value == 0);
        }
        
        updateVolumeIcon(event.target, value);
    }
}

function updateVolumeIcon(slider, value) {
    const muteButton = slider.closest('.video-controls-enhanced')?.querySelector('.control-btn[onclick*="toggleMute"]');
    if (muteButton) {
        const icon = muteButton.querySelector('i');
        if (value == 0) {
            icon.className = 'bx bx-volume-mute';
        } else if (value < 0.5) {
            icon.className = 'bx bx-volume-low';
        } else {
            icon.className = 'bx bx-volume-full';
        }
    }
}

// Enhanced video event listeners
function setupVideoEvents() {
    document.querySelectorAll('.portfolio-video').forEach(video => {
        video.addEventListener('play', function() {
            const button = this.closest('.video-preview')?.querySelector('.play-btn');
            if (button) updatePlayButton(button, true);
        });
        
        video.addEventListener('pause', function() {
            const button = this.closest('.video-preview')?.querySelector('.play-btn');
            if (button) updatePlayButton(button, false);
        });
        
        video.addEventListener('volumechange', function() {
            const videoContainer = this.closest('.showcase-item');
            const volumeSlider = videoContainer?.querySelector('.volume-slider');
            const muteButton = videoContainer?.querySelector('.control-btn[onclick*="toggleMute"]');
            
            if (volumeSlider) {
                volumeSlider.value = this.volume;
                updateVolumeIcon(volumeSlider, this.volume);
            }
            
            if (muteButton) {
                updateMuteButton(muteButton, this.muted);
            }
        });
        
        video.addEventListener('loadedmetadata', function() {
            console.log('Video loaded:', this.duration);
        });
        
        // Progress tracking
        video.addEventListener('timeupdate', function() {
            const videoContainer = this.closest('.showcase-item');
            const progressBar = videoContainer?.querySelector('.video-progress-bar');
            if (progressBar) {
                const percent = (this.currentTime / this.duration) * 100;
                progressBar.style.width = percent + '%';
            }
        });
    });
}

// Update DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    initSkillsAnimation();
    initializePortfolioShowcase();
    initializeVideoControls();
    setupVideoEvents();
    console.log('Enhanced video controls initialized');
});





























/*=================== YouTube Video Functionality ====================*/
function initializeYouTubePortfolio() {
    // Create YouTube modal
    const youtubeModal = document.createElement('div');
    youtubeModal.className = 'youtube-modal';
    youtubeModal.innerHTML = `
        <div class="youtube-modal-content">
            <button class="close-youtube-modal">&times;</button>
            <div id="youtubePlayerContainer"></div>
        </div>
    `;
    document.body.appendChild(youtubeModal);

    // YouTube play functionality
    document.addEventListener('click', function(e) {
        // YouTube play button click
        if (e.target.closest('.youtube-play-btn') || e.target.closest('.youtube-play-button')) {
            e.preventDefault();
            const button = e.target.closest('.youtube-play-btn') || e.target.closest('.youtube-play-button');
            const videoId = button?.getAttribute('data-video-id') || 
                           button?.closest('.showcase-item')?.querySelector('.youtube-play-btn')?.getAttribute('data-video-id');
            
            if (videoId) {
                playYouTubeVideo(videoId);
            }
        }

        // Close YouTube modal
        if (e.target.closest('.close-youtube-modal') || e.target.classList.contains('youtube-modal')) {
            closeYouTubeModal();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && youtubeModal.classList.contains('active')) {
            closeYouTubeModal();
        }
    });
}

function playYouTubeVideo(videoId) {
    const youtubeModal = document.querySelector('.youtube-modal');
    const playerContainer = document.getElementById('youtubePlayerContainer');
    
    // Clear previous content
    playerContainer.innerHTML = '';
    
    // Create YouTube iframe
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.frameBorder = '0';
    
    playerContainer.appendChild(iframe);
    youtubeModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeYouTubeModal() {
    const youtubeModal = document.querySelector('.youtube-modal');
    const playerContainer = document.getElementById('youtubePlayerContainer');
    
    // Clear the iframe to stop video playback
    playerContainer.innerHTML = '';
    youtubeModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Update your existing DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    initSkillsAnimation();
    initializePortfolioShowcase();
    initializeYouTubePortfolio();
    console.log('YouTube portfolio initialized');
});














/*=================== Home Order Now Button ====================*/
document.addEventListener('DOMContentLoaded', function() {
    const homeOrderBtn = document.getElementById('homeOrderBtn');
    
    if (homeOrderBtn) {
        homeOrderBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Create a service selection modal for the home page
            showServiceSelectionModal();
        });
    }
});

function showServiceSelectionModal() {
    // Create a simple service selection modal
    const serviceSelectionHTML = `
        <div class="service-selection-modal" id="serviceSelectionModal">
            <div class="service-selection-content">
                <div class="service-selection-header">
                    <h3>Choose a Service</h3>
                    <span class="close-service-modal">&times;</span>
                </div>
                <div class="service-options">
                    <div class="service-option" data-service="graphic-design">
                        <div class="service-icon">
                            <i class='bx bx-pencil'></i>
                        </div>
                        <h4>Graphic Design</h4>
                        <p>From $15/design</p>
                    </div>
                    <div class="service-option" data-service="video-editing">
                        <div class="service-icon">
                            <i class='bx bx-video'></i>
                        </div>
                        <h4>Video Editing</h4>
                        <p>From $25/video</p>
                    </div>
                    <div class="service-option" data-service="tech-development">
                        <div class="service-icon">
                            <i class='bx bx-code-alt'></i>
                        </div>
                        <h4>Tech Development</h4>
                        <p>From $300/project</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if present
    const existingModal = document.getElementById('serviceSelectionModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', serviceSelectionHTML);
    
    // Show modal
    const modal = document.getElementById('serviceSelectionModal');
    modal.classList.add('active');
    
    // Add event listeners
    const closeBtn = modal.querySelector('.close-service-modal');
    const serviceOptions = modal.querySelectorAll('.service-option');
    
    closeBtn.addEventListener('click', function() {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    });
    
    serviceOptions.forEach(option => {
        option.addEventListener('click', function() {
            const service = this.getAttribute('data-service');
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
            
            // Open the main order modal for the selected service
            openOrderModalForService(service);
        });
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        }
    });
}
function openOrderModalForService(service) {
    // Find the corresponding order button for this service
    const orderButtons = document.querySelectorAll('.order-btn');
    const targetButton = Array.from(orderButtons).find(btn => 
        btn.getAttribute('data-service') === service
    );
    
    if (targetButton) {
        targetButton.click();
    }
}


























/*=================== Image Full Size Modal Functionality ====================*/
function initializeImageModal() {
    const imageModal = document.getElementById('imageModal');
    const fullSizeImage = document.getElementById('fullSizeImage');
    const imageTitle = document.getElementById('imageTitle');
    const imageDescription = document.getElementById('imageDescription');
    const closeImageModal = document.querySelector('.close-image-modal');

    // Create image modal if it doesn't exist
    if (!imageModal) {
        const imageModalHTML = `
            <div class="image-modal" id="imageModal">
                <div class="image-modal-content">
                    <span class="close-image-modal">&times;</span>
                    <img id="fullSizeImage" src="" alt="Full Size Image">
                    <div class="image-info">
                        <h4 id="imageTitle">Image Title</h4>
                        <p id="imageDescription">Image description will appear here</p>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', imageModalHTML);
    }

    // View full size image functionality
    document.addEventListener('click', function(e) {
        if (e.target.closest('.view-btn') && e.target.closest('.view-btn').getAttribute('data-type') === 'image') {
            e.preventDefault();
            const viewBtn = e.target.closest('.view-btn');
            const showcaseItem = viewBtn.closest('.showcase-item');
            const imgSrc = viewBtn.getAttribute('data-image') || showcaseItem.querySelector('img').src;
            const imgAlt = showcaseItem.querySelector('img').alt;
            const itemTitle = showcaseItem.querySelector('h5').textContent;
            const itemDescription = showcaseItem.querySelector('p').textContent;
            
            openImageModal(imgSrc, itemTitle, itemDescription);
        }
    });

    // Close image modal
    if (closeImageModal) {
        closeImageModal.addEventListener('click', closeImageModalFunction);
    }

    // Close modal when clicking outside image
    if (imageModal) {
        imageModal.addEventListener('click', function(e) {
            if (e.target === imageModal) {
                closeImageModalFunction();
            }
        });
    }

    // Escape key to close
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && imageModal.classList.contains('active')) {
            closeImageModalFunction();
        }
    });

    function openImageModal(src, title, description) {
        if (fullSizeImage) {
            fullSizeImage.src = src;
            fullSizeImage.alt = title;
        }
        if (imageTitle) imageTitle.textContent = title;
        if (imageDescription) imageDescription.textContent = description;
        
        imageModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeImageModalFunction() {
        imageModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

/*=================== Update Portfolio Showcase Modal ====================*/
function initializePortfolioShowcase() {
    const portfolioButtons = document.querySelectorAll('.view-portfolio-btn');
    const portfolioShowcaseModal = document.getElementById('portfolioShowcaseModal');
    const closeShowcaseModal = document.getElementById('closeShowcaseModal');
    
    if (!portfolioShowcaseModal || !closeShowcaseModal) {
        console.log('Portfolio modal elements not found');
        return;
    }

    // Open portfolio showcase modal
    portfolioButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Portfolio button clicked');
            
            // Close any other open modals
            if (halfPageModal.classList.contains('active')) {
                halfPageModal.classList.remove('active');
            }
            
            // Show portfolio modal
            portfolioShowcaseModal.classList.add('active');
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    // Close portfolio showcase modal
    closeShowcaseModal.addEventListener('click', () => {
        portfolioShowcaseModal.classList.remove('active');
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    // Category switching
    const categoryButtons = document.querySelectorAll('.category-btn');
    const showcaseCategories = document.querySelectorAll('.showcase-category');
    
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            
            // Update active category button
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding category content
            showcaseCategories.forEach(cat => {
                cat.classList.remove('active');
                if (cat.id === `${category}-showcase`) {
                    cat.classList.add('active');
                }
            });
        });
    });

    // Escape key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && portfolioShowcaseModal.classList.contains('active')) {
            portfolioShowcaseModal.classList.remove('active');
            modalOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
}

// Update your existing DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    initSkillsAnimation();
    initializePortfolioShowcase();
    initializeImageModal();
    initializeYouTubePortfolio();
    console.log('Image modal and portfolio showcase initialized');
});

































// Contact Form Enhancement
function initializeContactForm() {
    const contactForm = document.querySelector('.contact-form');
    const submitBtn = contactForm?.querySelector('.submit-btn');
    
    if (!contactForm || !submitBtn) return;
    
    // Add floating label functionality
    const inputs = contactForm.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
        
        // Check if input has value on page load
        if (input.value) {
            input.parentElement.classList.add('focused');
        }
    });
    
    // Form submission animation
    contactForm.addEventListener('submit', function(e) {
        const originalText = submitBtn.querySelector('span').textContent;
        const originalIcon = submitBtn.querySelector('i').className;
        
        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = 'Sending...';
        submitBtn.querySelector('i').className = 'bx bx-loader-alt bx-spin';
        
        // Revert after 3 seconds (for demo)
        setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.querySelector('span').textContent = originalText;
            submitBtn.querySelector('i').className = originalIcon;
        }, 3000);
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeContactForm();
});
















































/*=================== Portfolio Showcase Modal ====================*/
function initializePortfolioShowcase() {
    const portfolioButtons = document.querySelectorAll('.view-portfolio-btn');
    const portfolioShowcaseModal = document.getElementById('portfolioShowcaseModal');
    const closeShowcaseModal = document.getElementById('closeShowcaseModal');
    
    if (!portfolioShowcaseModal || !closeShowcaseModal) {
        console.log('Portfolio modal elements not found');
        return;
    }

    // Open portfolio showcase modal
    portfolioButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Close any other open modals
            if (halfPageModal.classList.contains('active')) {
                halfPageModal.classList.remove('active');
            }
            
            // Show portfolio modal
            portfolioShowcaseModal.classList.add('active');
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Reset to first category
            const firstCategoryBtn = portfolioShowcaseModal.querySelector('.category-btn');
            if (firstCategoryBtn) {
                firstCategoryBtn.click();
            }
        });
    });

    // Close portfolio showcase modal
    closeShowcaseModal.addEventListener('click', () => {
        portfolioShowcaseModal.classList.remove('active');
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    // Category switching
    const categoryButtons = document.querySelectorAll('.category-btn');
    const showcaseCategories = document.querySelectorAll('.showcase-category');
    
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            
            // Update active category button
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding category content
            showcaseCategories.forEach(cat => {
                cat.classList.remove('active');
                if (cat.id === `${category}-showcase`) {
                    cat.classList.add('active');
                }
            });
            
            // Scroll to top when switching categories
            const modalBody = portfolioShowcaseModal.querySelector('.modal-body');
            if (modalBody) {
                modalBody.scrollTop = 0;
            }
        });
    });

    // Escape key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && portfolioShowcaseModal.classList.contains('active')) {
            portfolioShowcaseModal.classList.remove('active');
            modalOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });

    // Close on overlay click
    modalOverlay.addEventListener('click', () => {
        if (portfolioShowcaseModal.classList.contains('active')) {
            portfolioShowcaseModal.classList.remove('active');
            modalOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
}



















/* Add this to your script.js file */

/*=================== Tools We Use Section ====================*/
function initializeToolsSection() {
    const toolsTrack = document.querySelector('.tools-track');
    
    // Array of tools with their names and logo paths
    const tools = [
        { name: 'Afrirobot', logo: 'logo.png' },
        { name: 'Adobe Premiere Pro', logo: 'logos/premiere-logo.png' },
        { name: 'Adobe After Effects', logo: 'logos/after-effects-logo.png' },
        { name: 'Figma', logo: 'logos/figma-logo.png' },
        { name: 'React', logo: 'logos/react-logo.png' },
        { name: 'Python', logo: 'logos/python-logo.png' },
        { name: 'Node.js', logo: 'logos/nodejs-logo.png' },
        { name: 'Git', logo: 'logos/git-logo.png' },
        { name: 'VS Code', logo: 'logos/vscode-logo.png' },
        { name: 'Blender', logo: 'logos/blender-logo.png' },
        { name: 'Unity', logo: 'logos/unity-logo.png' },
        { name: 'TensorFlow', logo: 'logos/tensorflow-logo.png' }
    ];

    // Function to create tool item
    function createToolItem(tool) {
        const toolItem = document.createElement('div');
        toolItem.className = 'tool-item';
        toolItem.setAttribute('data-tool', tool.name.toLowerCase());
        
        toolItem.innerHTML = `
            <img src="${tool.logo}" alt="${tool.name}" class="tool-logo" 
                 onerror="this.src='https://via.placeholder.com/100/0cf/000?text=${tool.name.split(' ')[0]}'">
        `;
        
        // Add tooltip on hover
        toolItem.addEventListener('mouseenter', function() {
            this.setAttribute('title', tool.name);
        });
        
        return toolItem;
    }

    // Clear existing content
    toolsTrack.innerHTML = '';

    // Add tools twice for seamless loop
    tools.forEach(tool => {
        toolsTrack.appendChild(createToolItem(tool));
    });
    
    // Duplicate for seamless infinite loop
    tools.forEach(tool => {
        toolsTrack.appendChild(createToolItem(tool));
    });
}

// Initialize tools section when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeToolsSection();
    
    // Re-initialize on window resize for better responsiveness
    window.addEventListener('resize', function() {
        initializeToolsSection();
    });
});


























// Initialize Order Manager
const orderManager = new OrderManager();

// Add notification styles to document
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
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
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .order-notification {
        font-family: 'Poppins', sans-serif;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .notification-content i:first-child {
        font-size: 2rem;
    }
    
    .notification-text {
        flex: 1;
        display: flex;
        flex-direction: column;
    }
    
    .notification-text strong {
        font-size: 1.4rem;
        margin-bottom: 0.2rem;
    }
    
    .notification-text span {
        font-size: 1.2rem;
        opacity: 0.9;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 1.4rem;
        padding: 0.2rem;
        border-radius: 50%;
        transition: background 0.3s ease;
    }
    
    .notification-close:hover {
        background: rgba(255, 255, 255, 0.2);
    }
    
    :root {
        --success-color: #2ed573;
    }
`;
document.head.appendChild(notificationStyles);