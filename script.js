// Bank Management System - Fully Operational
class BankManager {
    constructor() {
        this.bankData = {
            balance: 12450.75,
            deposits: 0,
            withdrawals: 0,
            transfers: 0,
            transactionCount: 0,
            transactions: JSON.parse(localStorage.getItem('bankTransactions')) || []
        };
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateDisplay();
        this.animateCounters();
        this.loadTransactions();
    }

    bindEvents() {
        // Quick action buttons
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.openModal(action);
            });
        });

        // Form submissions
        document.getElementById('depositForm').addEventListener('submit', (e) => this.handleDeposit(e));
        document.getElementById('withdrawForm').addEventListener('submit', (e) => this.handleWithdraw(e));
        document.getElementById('transferForm').addEventListener('submit', (e) => this.handleTransfer(e));
        document.getElementById('payForm').addEventListener('submit', (e) => this.handlePayment(e));

        // Close modals on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeAllModals();
        });
    }

    // Update all displays
    updateDisplay() {
        document.getElementById('totalBalance').textContent = 
            `$${this.bankData.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('totalDeposits').textContent = `$${this.bankData.deposits.toLocaleString()}`;
        document.getElementById('totalWithdrawals').textContent = `$${this.bankData.withdrawals.toLocaleString()}`;
        document.getElementById('totalTransfers').textContent = `$${this.bankData.transfers.toLocaleString()}`;
        document.getElementById('transactionCount').textContent = this.bankData.transactionCount.toLocaleString();
        
        this.saveData();
    }

    // Animate counters
    animateCounters() {
        const counters = document.querySelectorAll('.stat-value');
        counters.forEach(counter => {
            const target = parseFloat(counter.dataset.target || counter.textContent.replace(/[$,]/g, ''));
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;

            const updateCounter = () => {
                if (current < target) {
                    current += step;
                    if (current > target) current = target;
                    const isDollar = counter.textContent.includes('$');
                    counter.textContent = isDollar ? 
                        `$${Math.floor(current).toLocaleString()}` : 
                        Math.floor(current).toLocaleString();
                    requestAnimationFrame(updateCounter);
                }
            };
            updateCounter();
        });
    }

    // Modal management
    openModal(type) {
        this.closeAllModals();
        document.getElementById(`${type}Modal`).style.display = 'flex';
        document.getElementById(`${type}Amount`)?.focus();
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
        // Reset forms
        document.querySelectorAll('form').forEach(form => form.reset());
    }

    // Transaction processing
    async processTransaction(type, amount, details) {
        const btn = document.querySelector('button[type="submit"]');
        const btnText = btn.querySelector('.btn-text');
        const spinner = btn.querySelector('.loading-spinner');
        
        // Show loading
        btn.disabled = true;
        btnText.style.opacity = '0';
        spinner.style.display = 'block';

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        amount = parseFloat(amount);
        
        // Process transaction
        let success = true;
        let message = '';

        switch(type) {
            case 'deposit':
                this.bankData.balance += amount;
                this.bankData.deposits += amount;
                message = `Successfully deposited $${amount.toFixed(2)}`;
                break;
                
            case 'withdraw':
                if (this.bankData.balance < amount) {
                    success = false;
                    message = 'Insufficient funds!';
                } else {
                    this.bankData.balance -= amount;
                    this.bankData.withdrawals += amount;
                    message = `Successfully withdrew $${amount.toFixed(2)}`;
                }
                break;
                
            case 'transfer':
                if (this.bankData.balance < amount) {
                    success = false;
                    message = 'Insufficient funds!';
                } else {
                    this.bankData.balance -= amount;
                    this.bankData.transfers += amount;
                    message = `Transfer of $${amount.toFixed(2)} completed`;
                }
                break;
                
            case 'pay':
                if (this.bankData.balance < amount) {
                    success = false;
                    message = 'Insufficient funds!';
                } else {
                    this.bankData.balance -= amount;
                    this.bankData.withdrawals += amount;
                    message = `Payment of $${amount.toFixed(2)} completed`;
                }
                break;
        }

        if (success) {
            // Add transaction
            const transaction = {
                id: Date.now(),
                type: type,
                amount: amount,
                date: new Date().toLocaleString(),
                details: details
            };
            this.bankData.transactions.unshift(transaction);
            this.bankData.transactionCount++;
            
            this.updateDisplay();
            this.loadTransactions();
            this.showNotification(message, 'success');
        } else {
            this.showNotification(message, 'error');
        }

        // Reset button
        btn.disabled = false;
        btnText.style.opacity = '1';
        spinner.style.display = 'none';
        
        this.closeAllModals();
    }

    // Form handlers
    async handleDeposit(e) {
        e.preventDefault();
        const amount = document.getElementById('depositAmount').value;
        if (amount && amount > 0) {
            await this.processTransaction('deposit', amount, 'Cash deposit');
        }
    }

    async handleWithdraw(e) {
        e.preventDefault();
        const amount = document.getElementById('withdrawAmount').value;
        if (amount && amount > 0) {
            await this.processTransaction('withdraw', amount, 'ATM withdrawal');
        }
    }

    async handleTransfer(e) {
        e.preventDefault();
        const amount = document.getElementById('transferAmount').value;
        const account = document.getElementById('recipientAccount').value;
        if (amount && account) {
            const details = `Transfer to ****${account.slice(-4)}`;
            await this.processTransaction('transfer', amount, details);
        }
    }

    async handlePayment(e) {
        e.preventDefault();
        const amount = document.getElementById('payAmount').value;
        const merchant = document.getElementById('merchant').value;
        if (amount && merchant) {
            const details = `${merchant.charAt(0).toUpperCase() + merchant.slice(1)} Bill`;
            await this.processTransaction('pay', amount, details);
        }
    }

    // Transactions
    loadTransactions() {
        const container = document.getElementById('transactionsList');
        const noTransactions = container.querySelector('.no-transactions');
        
        if (this.bankData.transactions.length === 0) {
            container.innerHTML = `
                <div class="no-transactions">
                    <i class="fas fa-inbox"></i>
                    <p>No transactions yet. Make your first transaction!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        noTransactions?.remove();

        this.bankData.transactions.slice(0, 10).forEach((transaction, index) => {
            const item = document.createElement('div');
            item.className = 'transaction-item';
            item.style.animationDelay = `${index * 0.1}s`;
            
            const iconClass = transaction.type === 'deposit' ? 'deposit' : 
                            transaction.type === 'withdraw' ? 'withdraw' : 
                            transaction.type === 'transfer' ? 'transfer' : 'pay';
            
            const amountSign = transaction.type === 'deposit' ? '+' : '-';
            const amountClass = transaction.type === 'deposit' ? 'amount-positive' : 'amount-negative';
            
            item.innerHTML = `
                <div class="transaction-info">
                    <div class="transaction-icon ${iconClass}">
                        <i class="fas ${this.getTransactionIcon(transaction.type)}"></i>
                    </div>
                    <div class="transaction-details">
                        <h4>${transaction.details}</h4>
                        <p>${transaction.date}</p>
                    </div>
                </div>
                <div class="transaction-amount ${amountClass}">
                    ${amountSign}$${transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
            `;
            container.appendChild(item);
        });
    }

    getTransactionIcon(type) {
        const icons = {
            deposit: 'fa-arrow-down',
            withdraw: 'fa-arrow-up',
            transfer: 'fa-exchange-alt',
            pay: 'fa-credit-card'
        };
        return icons[type] || 'fa-exchange-alt';
    }

    // Notifications
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const text = document.getElementById('notificationText');
        const icon = notification.querySelector('i');
        
        text.textContent = message;
        notification.className = `notification ${type}`;
        icon.className = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';
        
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 4000);
    }

    // Local Storage
    saveData() {
        localStorage.setItem('bankTransactions', JSON.stringify(this.bankData.transactions.slice(0, 50)));
    }
}

// Initialize Bank Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.bankManager = new BankManager();
});

// Global functions for HTML onclick handlers
function closeAllModals() {
    bankManager.closeAllModals();
}

function loadTransactions() {
    bankManager.loadTransactions();
}