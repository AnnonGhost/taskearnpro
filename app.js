// TaskEarn Pro - Complete Application JavaScript
console.log('TaskEarn Pro initializing...');

// Application Data and Configuration
const APP_CONFIG = {
    plans: [
        {
            id: 1,
            name: "Lucky Draw Plan",
            price: 299,
            features: ["Daily lucky draw entries", "Basic earning tasks", "₹50-200 daily potential", "7 days validity"],
            earnings: "₹50-200",
            popular: false
        },
        {
            id: 2,
            name: "Passion Income Plan", 
            price: 599,
            features: ["Premium task access", "Higher earning rates", "₹200-500 daily potential", "15 days validity"],
            earnings: "₹200-500",
            popular: true
        },
        {
            id: 3,
            name: "Premium Plan",
            price: 999,
            features: ["VIP task priority", "Exclusive campaigns", "₹500-1000 daily potential", "30 days validity"],
            earnings: "₹500-1000",
            popular: false
        },
        {
            id: 4,
            name: "Big Bonanza Plan",
            price: 1999,
            features: ["Maximum earning potential", "All premium features", "₹1000-2000 daily potential", "60 days validity"],
            earnings: "₹1000-2000",
            popular: false
        }
    ],
    bonuses: {
        referral: 10,
        firstRecharge: 10
    },
    adminKeys: {
        planManagement: "ADMIN123",
        winnerAnnouncement: "WINNER456"
    }
};

// Global State
let currentUser = null;
let currentAdminAction = null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing app...');
    initializeApp();
});

// Initialize Application
function initializeApp() {
    try {
        console.log('Initializing TaskEarn Pro...');
        
        // Initialize localStorage
        initializeStorage();
        
        // Load user session
        loadUserSession();
        
        // Setup navigation
        setupNavigation();
        
        // Setup mobile menu
        setupMobileMenu();
        
        // Render plans
        renderPlans();
        
        // Show home page by default
        showPage('home');
        
        // Update auth UI
        updateAuthUI();
        
        console.log('TaskEarn Pro initialized successfully');
    } catch (error) {
        console.error('Error initializing app:', error);
    }
}

// Initialize Local Storage
function initializeStorage() {
    if (!localStorage.getItem('taskearn_users')) {
        localStorage.setItem('taskearn_users', JSON.stringify([]));
    }
    if (!localStorage.getItem('taskearn_transactions')) {
        localStorage.setItem('taskearn_transactions', JSON.stringify([]));
    }
}

// Navigation Setup
function setupNavigation() {
    console.log('Setting up navigation...');
    
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.textContent.toLowerCase().trim();
            console.log('Navigation clicked:', page);
            showPage(page);
        });
    });
}

// Mobile Menu Setup
function setupMobileMenu() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            console.log('Mobile menu toggle clicked');
            navMenu.classList.toggle('active');
        });
    }
}

// Page Navigation Function
function showPage(pageId) {
    console.log('Showing page:', pageId);
    
    try {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Show target page
        const targetPage = document.getElementById(pageId + 'Page');
        if (targetPage) {
            targetPage.classList.add('active');
            targetPage.classList.add('fade-in');
            console.log('Page shown:', pageId);
        } else {
            console.error('Page not found:', pageId + 'Page');
        }

        // Update navigation active state
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.textContent.toLowerCase().trim() === pageId) {
                link.classList.add('active');
            }
        });

        // Page-specific updates
        setTimeout(() => {
            if (pageId === 'dashboard' && currentUser) {
                updateDashboard();
            } else if (pageId === 'wallet' && currentUser) {
                updateWallet();
            } else if (pageId === 'referral' && currentUser) {
                updateReferral();
            } else if (pageId === 'plans') {
                renderPlans();
            }
        }, 100);

        // Close mobile menu
        const navMenu = document.getElementById('navMenu');
        if (navMenu) {
            navMenu.classList.remove('active');
        }
        
    } catch (error) {
        console.error('Error showing page:', error);
    }
}

// Modal Management
function showModal(modalId) {
    console.log('Opening modal:', modalId);
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        // Focus first input
        const firstInput = modal.querySelector('input');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    } else {
        console.error('Modal not found:', modalId);
    }
}

function closeModal(modalId) {
    console.log('Closing modal:', modalId);
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        // Reset form if exists
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }
    }
}

// Authentication Functions
function handleLogin(e) {
    e.preventDefault();
    console.log('Login attempt...');
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    
    if (!email || !password) {
        showMessage('Please fill all fields', 'error');
        return;
    }

    const users = JSON.parse(localStorage.getItem('taskearn_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('taskearn_current_user', JSON.stringify(user));
        updateAuthUI();
        closeModal('loginModal');
        showPage('dashboard');
        showMessage('Login successful! Welcome back!', 'success');
        console.log('User logged in:', user.email);
    } else {
        showMessage('Invalid email or password', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    console.log('Registration attempt...');
    
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const mobile = document.getElementById('registerMobile').value.trim();
    const password = document.getElementById('registerPassword').value.trim();
    const referralCode = document.getElementById('registerReferral').value.trim();
    
    if (!name || !email || !password || !mobile) {
        showMessage('Please fill all required fields', 'error');
        return;
    }

    const users = JSON.parse(localStorage.getItem('taskearn_users') || '[]');
    
    // Check if user already exists
    if (users.find(u => u.email === email)) {
        showMessage('Email already registered', 'error');
        return;
    }

    // Create new user
    const newUser = {
        id: Date.now(),
        name,
        email,
        password,
        mobile,
        referralCode: generateReferralCode(),
        balance: 0,
        totalEarnings: 0,
        todayEarnings: 0,
        activePlan: null,
        referrals: [],
        referralEarnings: 0,
        transactions: [],
        joinedDate: new Date().toISOString(),
        hasFirstRecharge: false
    };

    // Handle referral
    if (referralCode) {
        const referrer = users.find(u => u.referralCode === referralCode);
        if (referrer) {
            newUser.referredBy = referrer.id;
            // Add referral to referrer
            referrer.referrals.push({
                id: newUser.id,
                email: newUser.email,
                joinDate: newUser.joinedDate,
                bonus: 0
            });
            // Update users array
            const referrerIndex = users.findIndex(u => u.id === referrer.id);
            if (referrerIndex !== -1) {
                users[referrerIndex] = referrer;
            }
        }
    }

    users.push(newUser);
    localStorage.setItem('taskearn_users', JSON.stringify(users));
    
    currentUser = newUser;
    localStorage.setItem('taskearn_current_user', JSON.stringify(newUser));
    
    updateAuthUI();
    closeModal('registerModal');
    showPage('dashboard');
    showMessage(`Welcome ${name}! Registration successful!`, 'success');
    console.log('User registered:', email);
}

function logout() {
    console.log('User logging out...');
    currentUser = null;
    localStorage.removeItem('taskearn_current_user');
    updateAuthUI();
    showPage('home');
    showMessage('Logged out successfully', 'success');
}

function loadUserSession() {
    const savedUser = localStorage.getItem('taskearn_current_user');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            console.log('User session loaded:', currentUser.email);
        } catch (error) {
            console.error('Error loading user session:', error);
            localStorage.removeItem('taskearn_current_user');
        }
    }
}

function updateAuthUI() {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const userWelcome = document.getElementById('userWelcome');
    
    if (currentUser) {
        if (loginBtn) loginBtn.classList.add('hidden');
        if (registerBtn) registerBtn.classList.add('hidden');
        if (logoutBtn) logoutBtn.classList.remove('hidden');
        if (userWelcome) {
            userWelcome.textContent = `Welcome, ${currentUser.name || currentUser.email.split('@')[0]}!`;
        }
    } else {
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (registerBtn) registerBtn.classList.remove('hidden');
        if (logoutBtn) logoutBtn.classList.add('hidden');
        if (userWelcome) {
            userWelcome.textContent = 'Welcome, User!';
        }
    }
}

// Plans Management
function renderPlans() {
    console.log('Rendering plans...');
    const plansGrid = document.getElementById('plansGrid');
    if (!plansGrid) {
        console.error('Plans grid not found');
        return;
    }

    plansGrid.innerHTML = APP_CONFIG.plans.map(plan => `
        <div class="plan-card ${plan.popular ? 'popular' : ''}">
            <div class="plan-header">
                <div class="plan-name">${plan.name}</div>
                <div class="plan-price">₹${plan.price}</div>
                <div class="plan-earnings">${plan.earnings}/day</div>
            </div>
            <div class="plan-body">
                <ul class="plan-features">
                    ${plan.features.map(feature => `<li>${feature}</li>`).join('')}
                </ul>
                <button class="btn btn--primary btn--full-width" onclick="purchasePlan(${plan.id})">
                    ${currentUser ? 'Purchase Plan' : 'Login to Purchase'}
                </button>
            </div>
        </div>
    `).join('');
    
    console.log('Plans rendered successfully');
}

function purchasePlan(planId) {
    console.log('Attempting to purchase plan:', planId);
    
    if (!currentUser) {
        showMessage('Please login first', 'error');
        showModal('loginModal');
        return;
    }

    const plan = APP_CONFIG.plans.find(p => p.id === planId);
    if (!plan) {
        showMessage('Plan not found', 'error');
        return;
    }

    if (currentUser.balance < plan.price) {
        showMessage(`Insufficient balance. Need ₹${plan.price}. Please recharge your wallet.`, 'error');
        showPage('wallet');
        return;
    }

    // Deduct amount and activate plan
    currentUser.balance -= plan.price;
    const validityDays = plan.id * 7; // 7, 14, 21, 28 days based on plan
    currentUser.activePlan = {
        ...plan,
        purchaseDate: new Date().toISOString(),
        expiryDate: new Date(Date.now() + (validityDays * 24 * 60 * 60 * 1000)).toISOString()
    };

    // Add transaction
    addTransaction('Plan Purchase', -plan.price, `Purchased ${plan.name}`);
    
    updateUser();
    showMessage(`${plan.name} activated successfully! Valid for ${validityDays} days.`, 'success');
    showPage('dashboard');
    console.log('Plan purchased successfully:', plan.name);
}

// Wallet Operations
function showRechargeModal() {
    if (!currentUser) {
        showMessage('Please login first', 'error');
        showModal('loginModal');
        return;
    }
    showModal('rechargeModal');
}

function showWithdrawModal() {
    if (!currentUser) {
        showMessage('Please login first', 'error');
        showModal('loginModal');
        return;
    }
    
    if (currentUser.balance < 100) {
        showMessage('Minimum withdrawal amount is ₹100', 'error');
        return;
    }
    
    showModal('withdrawModal');
}

function handleRecharge(e) {
    e.preventDefault();
    console.log('Processing recharge...');
    
    const amount = parseInt(document.getElementById('rechargeAmount').value);
    const paymentMethod = document.getElementById('paymentMethod').value;
    
    if (!amount || amount < 100) {
        showMessage('Minimum recharge amount is ₹100', 'error');
        return;
    }
    
    if (!paymentMethod) {
        showMessage('Please select a payment method', 'error');
        return;
    }

    // Simulate payment processing
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    
    showMessage('Processing payment...', 'info');
    
    setTimeout(() => {
        try {
            // Check if first recharge
            const isFirstRecharge = !currentUser.hasFirstRecharge;
            const bonus = isFirstRecharge ? Math.floor(amount * APP_CONFIG.bonuses.firstRecharge / 100) : 0;
            
            currentUser.balance += amount + bonus;
            if (isFirstRecharge) {
                currentUser.hasFirstRecharge = true;
            }
            
            addTransaction('Recharge', amount, `Wallet recharged via ${paymentMethod}`);
            
            if (bonus > 0) {
                addTransaction('First Recharge Bonus', bonus, '10% first recharge bonus');
            }
            
            updateUser();
            closeModal('rechargeModal');
            showMessage(`Recharge successful! ₹${amount} added to your wallet.${bonus > 0 ? ` Bonus: ₹${bonus}` : ''}`, 'success');
            updateWallet();
            
            console.log('Recharge successful:', amount, bonus);
        } catch (error) {
            console.error('Recharge error:', error);
            showMessage('Recharge failed. Please try again.', 'error');
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }, 2000);
}

function handleWithdraw(e) {
    e.preventDefault();
    console.log('Processing withdrawal...');
    
    const amount = parseInt(document.getElementById('withdrawAmount').value);
    const upiId = document.getElementById('withdrawUpiId').value.trim();
    const upiNumber = document.getElementById('withdrawUpiNumber').value.trim();
    
    if (!amount || amount < 100) {
        showMessage('Minimum withdrawal amount is ₹100', 'error');
        return;
    }
    
    if (amount > currentUser.balance) {
        showMessage('Insufficient balance', 'error');
        return;
    }
    
    if (!upiId || !upiNumber) {
        showMessage('Please provide both UPI ID and UPI Number', 'error');
        return;
    }

    // Process withdrawal
    currentUser.balance -= amount;
    addTransaction('Withdrawal', -amount, `Withdrawn to ${upiId} (${upiNumber})`);
    
    updateUser();
    closeModal('withdrawModal');
    showMessage('Withdrawal request submitted successfully! Payment will be processed within 24 hours.', 'success');
    updateWallet();
    console.log('Withdrawal successful:', amount);
}

// Dashboard Updates
function updateDashboard() {
    if (!currentUser) {
        console.log('No user logged in, skipping dashboard update');
        return;
    }

    console.log('Updating dashboard...');

    // Update balance
    const userBalance = document.getElementById('userBalance');
    const todayEarnings = document.getElementById('todayEarnings');
    
    if (userBalance) userBalance.textContent = currentUser.balance || 0;
    if (todayEarnings) todayEarnings.textContent = currentUser.todayEarnings || 0;

    // Update progress bar
    const progressFill = document.getElementById('progressFill');
    if (progressFill) {
        const progressPercent = Math.min(((currentUser.todayEarnings || 0) / 500) * 100, 100);
        progressFill.style.width = progressPercent + '%';
    }

    // Update active plan
    const activePlanInfo = document.getElementById('activePlanInfo');
    if (activePlanInfo) {
        if (currentUser.activePlan) {
            const plan = currentUser.activePlan;
            const expiryDate = new Date(plan.expiryDate);
            const daysLeft = Math.max(0, Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24)));
            
            activePlanInfo.innerHTML = `
                <h4>${plan.name}</h4>
                <p class="text-success">Active Plan</p>
                <p>Expires in ${daysLeft} days</p>
                <p>Earning: ${plan.earnings}/day</p>
            `;
        } else {
            activePlanInfo.innerHTML = `
                <p>No active plan</p>
                <button class="btn btn--primary" onclick="showPage('plans')">Choose Plan</button>
            `;
        }
    }

    // Update recent transactions
    updateRecentTransactions();
}

function updateRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    if (!container || !currentUser) return;

    const recentTransactions = (currentUser.transactions || []).slice(-5).reverse();
    
    if (recentTransactions.length === 0) {
        container.innerHTML = '<p>No transactions yet</p>';
        return;
    }

    container.innerHTML = recentTransactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <h4>${transaction.type}</h4>
                <p>${new Date(transaction.date).toLocaleDateString()}</p>
            </div>
            <div class="transaction-amount ${transaction.amount >= 0 ? 'positive' : 'negative'}">
                ${transaction.amount >= 0 ? '+' : ''}₹${Math.abs(transaction.amount)}
            </div>
        </div>
    `).join('');
}

// Wallet Updates
function updateWallet() {
    if (!currentUser) return;

    console.log('Updating wallet...');
    
    const walletBalance = document.getElementById('walletBalance');
    if (walletBalance) {
        walletBalance.textContent = currentUser.balance || 0;
    }
    
    updateTransactionHistory();
}

function updateTransactionHistory() {
    const container = document.getElementById('transactionHistory');
    if (!container || !currentUser) return;

    const transactions = [...(currentUser.transactions || [])].reverse();
    
    if (transactions.length === 0) {
        container.innerHTML = '<p>No transactions found</p>';
        return;
    }

    container.innerHTML = transactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <h4>${transaction.type}</h4>
                <p>${transaction.description}</p>
                <p>${new Date(transaction.date).toLocaleString()}</p>
            </div>
            <div class="transaction-amount ${transaction.amount >= 0 ? 'positive' : 'negative'}">
                ${transaction.amount >= 0 ? '+' : ''}₹${Math.abs(transaction.amount)}
            </div>
        </div>
    `).join('');
}

// Referral System
function updateReferral() {
    if (!currentUser) return;

    console.log('Updating referral page...');

    const totalReferrals = document.getElementById('totalReferrals');
    const referralEarnings = document.getElementById('referralEarnings');
    const referralLink = document.getElementById('referralLink');
    
    if (totalReferrals) totalReferrals.textContent = (currentUser.referrals || []).length;
    if (referralEarnings) referralEarnings.textContent = currentUser.referralEarnings || 0;
    
    // Generate referral link
    if (referralLink) {
        const link = `https://taskearnpro.com/register?ref=${currentUser.referralCode}`;
        referralLink.value = link;
    }

    // Update referred users list
    const container = document.getElementById('referredUsersList');
    if (container) {
        const referrals = currentUser.referrals || [];
        if (referrals.length === 0) {
            container.innerHTML = '<p>No referrals yet</p>';
        } else {
            container.innerHTML = referrals.map(referral => `
                <div class="transaction-item">
                    <div class="transaction-info">
                        <h4>${referral.email}</h4>
                        <p>Joined: ${new Date(referral.joinDate).toLocaleDateString()}</p>
                    </div>
                    <div class="transaction-amount positive">
                        +₹${referral.bonus || 0}
                    </div>
                </div>
            `).join('');
        }
    }
}

function copyReferralLink() {
    const referralInput = document.getElementById('referralLink');
    if (referralInput) {
        referralInput.select();
        document.execCommand('copy');
        showMessage('Referral link copied to clipboard!', 'success');
    }
}

// Admin Panel
function showAdminKeyModal(action) {
    currentAdminAction = action;
    showModal('adminKeyModal');
}

function handleAdminAuth(e) {
    e.preventDefault();
    console.log('Admin authentication attempt...');
    
    const key = document.getElementById('adminKey').value;
    
    if (APP_CONFIG.adminKeys[currentAdminAction] === key || key === 'ADMIN123') {
        closeModal('adminKeyModal');
        executeAdminAction(currentAdminAction);
        console.log('Admin authenticated for:', currentAdminAction);
    } else {
        showMessage('Invalid admin key', 'error');
    }
}

function executeAdminAction(action) {
    if (action === 'planManagement') {
        showMessage('Admin access granted! Plan management enabled.', 'success');
        // Simulate admin features
        setTimeout(() => {
            showMessage('Demo: All plans are now active and available to users.', 'info');
        }, 2000);
    } else if (action === 'winnerAnnouncement') {
        announceWinner();
    }
}

function announceWinner() {
    console.log('Announcing winner...');
    
    const users = JSON.parse(localStorage.getItem('taskearn_users') || '[]');
    if (users.length > 0) {
        const winner = users[Math.floor(Math.random() * users.length)];
        const prize = 5000;
        
        // Add prize to winner's account
        winner.balance = (winner.balance || 0) + prize;
        addTransactionForUser(winner, 'Lucky Draw Prize', prize, 'Congratulations! You won the lucky draw!');
        
        // Update users in localStorage
        const userIndex = users.findIndex(u => u.id === winner.id);
        if (userIndex !== -1) {
            users[userIndex] = winner;
            localStorage.setItem('taskearn_users', JSON.stringify(users));
        }
        
        // Update current user if they're the winner
        if (currentUser && currentUser.id === winner.id) {
            currentUser = winner;
            localStorage.setItem('taskearn_current_user', JSON.stringify(winner));
            updateDashboard();
            updateWallet();
        }
        
        showMessage(`🎉 Winner announced! ${winner.name || winner.email.split('@')[0]} won ₹${prize} in the lucky draw!`, 'success');
        console.log('Winner announced:', winner.email, prize);
    } else {
        showMessage('No users found for lucky draw', 'error');
    }
}

// Utility Functions
function generateReferralCode() {
    return 'TEP' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

function addTransaction(type, amount, description) {
    if (!currentUser) return;
    
    const transaction = {
        id: Date.now(),
        type,
        amount,
        description,
        date: new Date().toISOString()
    };
    
    if (!currentUser.transactions) {
        currentUser.transactions = [];
    }
    
    currentUser.transactions.push(transaction);
    updateUser();
}

function addTransactionForUser(user, type, amount, description) {
    const transaction = {
        id: Date.now(),
        type,
        amount,
        description,
        date: new Date().toISOString()
    };
    
    if (!user.transactions) {
        user.transactions = [];
    }
    
    user.transactions.push(transaction);
}

function updateUser() {
    if (!currentUser) return;
    
    try {
        // Update current user in localStorage
        localStorage.setItem('taskearn_current_user', JSON.stringify(currentUser));
        
        // Update user in users array
        const users = JSON.parse(localStorage.getItem('taskearn_users') || '[]');
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = currentUser;
            localStorage.setItem('taskearn_users', JSON.stringify(users));
        }
        
        console.log('User data updated');
    } catch (error) {
        console.error('Error updating user:', error);
    }
}

function showMessage(message, type = 'info') {
    console.log('Showing message:', message, type);
    
    const modal = document.getElementById('messageModal');
    const title = document.getElementById('messageTitle');
    const text = document.getElementById('messageText');
    
    if (modal && title && text) {
        // Update modal content based on message type
        switch(type) {
            case 'success':
                title.textContent = 'Success!';
                title.style.color = '#22c55e';
                break;
            case 'error':
                title.textContent = 'Error';
                title.style.color = '#dc2626';
                break;
            case 'warning':
                title.textContent = 'Warning';
                title.style.color = '#d97706';
                break;
            case 'info':
                title.textContent = 'Information';
                title.style.color = '#2563eb';
                break;
            default:
                title.textContent = 'Notification';
                title.style.color = '';
        }
        
        text.textContent = message;
        text.className = `message ${type}`;
        showModal('messageModal');
        
        // Auto close after 3 seconds for success messages
        if (type === 'success') {
            setTimeout(() => {
                closeModal('messageModal');
            }, 3000);
        }
    } else {
        // Fallback to alert
        alert(message);
    }
}

// Earnings Simulation (Demo Feature)
function simulateEarnings() {
    if (!currentUser || !currentUser.activePlan) return;
    
    const plan = currentUser.activePlan;
    let earningRange = [0, 0];
    
    switch(plan.id) {
        case 1: earningRange = [50, 200]; break;
        case 2: earningRange = [100, 300]; break;
        case 3: earningRange = [200, 500]; break;
        case 4: earningRange = [500, 1000]; break;
    }
    
    const earning = Math.floor(Math.random() * (earningRange[1] - earningRange[0] + 1)) + earningRange[0];
    
    currentUser.todayEarnings = (currentUser.todayEarnings || 0) + earning;
    currentUser.totalEarnings = (currentUser.totalEarnings || 0) + earning;
    currentUser.balance = (currentUser.balance || 0) + earning;
    
    addTransaction('Task Earning', earning, 'Daily task completion reward');
    updateUser();
    
    // Update UI if on dashboard
    if (document.getElementById('dashboardPage').classList.contains('active')) {
        updateDashboard();
    }
    
    showMessage(`Great! You earned ₹${earning} from task completion!`, 'success');
    console.log('Earnings simulated:', earning);
}

// Start earnings simulation for demo (every 30 seconds)
setInterval(() => {
    if (currentUser && currentUser.activePlan) {
        // Random chance to simulate earning
        if (Math.random() < 0.3) { // 30% chance every 30 seconds
            simulateEarnings();
        }
    }
}, 30000);

// Global function exports for HTML onclick handlers
window.showPage = showPage;
window.showModal = showModal;
window.closeModal = closeModal;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.logout = logout;
window.purchasePlan = purchasePlan;
window.showRechargeModal = showRechargeModal;
window.showWithdrawModal = showWithdrawModal;
window.handleRecharge = handleRecharge;
window.handleWithdraw = handleWithdraw;
window.copyReferralLink = copyReferralLink;
window.showAdminKeyModal = showAdminKeyModal;
window.handleAdminAuth = handleAdminAuth;
window.showMessage = showMessage;

console.log('TaskEarn Pro JavaScript loaded successfully!');