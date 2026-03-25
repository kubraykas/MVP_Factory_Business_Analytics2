// Tüm input alanlarını seç
const inputs = document.querySelectorAll('input[type="number"]');

// Grafik referansları
let revenueExpenseChart = null;
let packageDistributionChart = null;
let projectionChart = null;

// Her input değiştiğinde otomatik hesapla
inputs.forEach(input => {
    input.addEventListener('input', calculateAll);
});

// Hesapla butonuna tıklandığında
document.getElementById('calculateBtn').addEventListener('click', calculateAll);

// Sıfırla butonuna tıklandığında
document.getElementById('resetBtn').addEventListener('click', resetAll);

// Metrikler bilgi butonu
document.getElementById('metricsInfoBtn').addEventListener('click', function() {
    document.getElementById('metricsModal').classList.add('active');
});

// Modal kapatma butonu
document.getElementById('closeModal').addEventListener('click', function() {
    document.getElementById('metricsModal').classList.remove('active');
});

// Modal dışına tıklayınca kapat
document.getElementById('metricsModal').addEventListener('click', function(e) {
    if (e.target === this) {
        this.classList.remove('active');
    }
});

// ESC tuşu ile modal kapat
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.getElementById('metricsModal').classList.remove('active');
    }
});

// Sayfa yüklendiğinde ilk hesaplama
window.addEventListener('load', calculateAll);

function calculateAll() {
    // Döviz kuru
    const usdRate = parseFloat(document.getElementById('usdRate').value) || 34.50;
    
    // Paket bazlı gelir hesaplamaları
    const package1Users = parseFloat(document.getElementById('package1Users').value) || 0;
    const package1Price = parseFloat(document.getElementById('package1Price').value) || 0;
    const package2Users = parseFloat(document.getElementById('package2Users').value) || 0;
    const package2Price = parseFloat(document.getElementById('package2Price').value) || 0;
    const package3Users = parseFloat(document.getElementById('package3Users').value) || 0;
    const package3Price = parseFloat(document.getElementById('package3Price').value) || 0;
    const onPremiseUsers = parseFloat(document.getElementById('onPremiseUsers').value) || 0;
    const onPremisePrice = parseFloat(document.getElementById('onPremisePrice').value) || 0;
    
    const newUsers = parseFloat(document.getElementById('newUsers').value) || 0;
    const churnedUsers = parseFloat(document.getElementById('churnedUsers').value) || 0;
    const setupFees = parseFloat(document.getElementById('setupFees').value) || 0;
    const additionalRevenue = parseFloat(document.getElementById('additionalRevenue').value) || 0;

    // MRR (Monthly Recurring Revenue) - Her paketten gelen gelir
    const mrr = (package1Users * package1Price) + (package2Users * package2Price) + (package3Users * package3Price) + (onPremiseUsers * onPremisePrice);
    
    // Toplam müşteri sayısı
    const totalCustomers = package1Users + package2Users + package3Users + onPremiseUsers;
    
    // Toplam aylık gelir
    const totalMonthlyRevenue = mrr + setupFees + additionalRevenue;
    
    // Yıllık gelir tahmini (ARR)
    const arr = mrr * 12;
    const totalAnnualRevenue = totalMonthlyRevenue * 12;

    // Gider hesaplamaları
    const salaries = parseFloat(document.getElementById('salaries').value) || 0;
    const serverCosts = parseFloat(document.getElementById('serverCosts').value) || 0;
    const marketing = parseFloat(document.getElementById('marketing').value) || 0;
    const salesCost = parseFloat(document.getElementById('salesCost').value) || 0;
    const software = parseFloat(document.getElementById('software').value) || 0;
    const office = parseFloat(document.getElementById('office').value) || 0;
    const support = parseFloat(document.getElementById('support').value) || 0;
    const otherExpenses = parseFloat(document.getElementById('otherExpenses').value) || 0;

    const totalMonthlyExpenses = salaries + serverCosts + marketing + salesCost + software + office + support + otherExpenses;
    const totalAnnualExpenses = totalMonthlyExpenses * 12;

    // Kar/Zarar hesaplamaları
    const monthlyProfit = totalMonthlyRevenue - totalMonthlyExpenses;
    const annualProfit = totalAnnualRevenue - totalAnnualExpenses;

    // Kâr marjı
    const profitMargin = totalMonthlyRevenue > 0 ? (monthlyProfit / totalMonthlyRevenue * 100) : 0;

    // SaaS Metrikleri
    // ARPU (Average Revenue Per User)
    const arpu = totalCustomers > 0 ? mrr / totalCustomers : 0;
    
    // Churn Rate (Müşteri Kayıp Oranı)
    const churnRate = totalCustomers > 0 ? (churnedUsers / totalCustomers * 100) : 0;
    
    // Retention Rate (Müşteri Elde Tutma Oranı)
    const retentionRate = 100 - churnRate;
    
    // CAC (Customer Acquisition Cost - Müşteri Edinme Maliyeti)
    const cac = newUsers > 0 ? (marketing + salesCost) / newUsers : 0;
    
    // LTV (Lifetime Value - Müşteri Yaşam Boyu Değeri)
    // LTV = ARPU / Churn Rate (aylık bazda) veya ARPU * Ortalama Müşteri Ömrü
    const avgCustomerLifetimeMonths = churnRate > 0 ? 100 / churnRate : 0;
    const ltv = arpu * avgCustomerLifetimeMonths;
    
    // LTV/CAC Oranı (3'ten büyük olması iyi kabul edilir)
    const ltvCacRatio = cac > 0 ? ltv / cac : 0;
    
    // Payback Period (Geri Ödeme Süresi - CAC'ı ne kadar sürede geri kazanırsınız)
    const paybackPeriod = arpu > 0 ? cac / arpu : 0;

    // Başa baş noktası (Break-even point)
    let breakeven = 0;
    if (monthlyProfit > 0) {
        breakeven = 0; // Zaten kârdaysa
    } else if (monthlyProfit < 0 && newUsers > 0 && totalCustomers > 0) {
        // Ortalama müşteri geliri
        const avgCustomerRevenue = totalCustomers > 0 ? mrr / totalCustomers : 0;
        const monthlyNewRevenue = newUsers * avgCustomerRevenue;
        if (monthlyNewRevenue > 0) {
            breakeven = Math.ceil(Math.abs(monthlyProfit) / monthlyNewRevenue);
        } else {
            breakeven = "∞";
        }
    } else {
        breakeven = "∞";
    }

    // Sonuçları göster
    document.getElementById('totalRevenue').textContent = formatCurrency(totalMonthlyRevenue);
    document.getElementById('totalRevenueUSD').textContent = '$' + (totalMonthlyRevenue / usdRate).toFixed(2);
    document.getElementById('annualRevenue').textContent = formatCurrency(totalAnnualRevenue);
    document.getElementById('annualRevenueUSD').textContent = '($' + (totalAnnualRevenue / usdRate).toFixed(2) + ')';
    
    document.getElementById('totalExpenses').textContent = formatCurrency(totalMonthlyExpenses);
    document.getElementById('totalExpensesUSD').textContent = '$' + (totalMonthlyExpenses / usdRate).toFixed(2);
    document.getElementById('annualExpenses').textContent = formatCurrency(totalAnnualExpenses);
    document.getElementById('annualExpensesUSD').textContent = '($' + (totalAnnualExpenses / usdRate).toFixed(2) + ')';
    
    // Net kar/zarar
    const monthlyProfitElement = document.getElementById('monthlyProfit');
    monthlyProfitElement.textContent = formatCurrency(monthlyProfit);
    monthlyProfitElement.className = 'big-number ' + (monthlyProfit >= 0 ? 'positive' : 'negative');
    document.getElementById('monthlyProfitUSD').textContent = '$' + (monthlyProfit / usdRate).toFixed(2);
    
    const annualProfitElement = document.getElementById('annualProfit');
    annualProfitElement.textContent = formatCurrency(annualProfit);
    annualProfitElement.className = 'big-number ' + (annualProfit >= 0 ? 'positive' : 'negative');
    document.getElementById('annualProfitUSD').textContent = '$' + (annualProfit / usdRate).toFixed(2);
    
    // Kâr marjı
    const profitMarginElement = document.getElementById('profitMargin');
    profitMarginElement.textContent = profitMargin.toFixed(1) + '%';
    profitMarginElement.className = 'big-number ' + (profitMargin >= 0 ? 'positive' : 'negative');
    
    // MRR ve ARR
    document.getElementById('mrr').textContent = formatCurrency(mrr);
    document.getElementById('mrrUSD').textContent = '$' + (mrr / usdRate).toFixed(2);
    document.getElementById('arr').textContent = formatCurrency(arr);
    document.getElementById('arrUSD').textContent = '$' + (arr / usdRate).toFixed(2);
    
    // ARPU
    document.getElementById('arpu').textContent = formatCurrency(arpu);
    
    // Churn Rate
    const churnRateElement = document.getElementById('churnRate');
    churnRateElement.textContent = churnRate.toFixed(1) + '%';
    churnRateElement.className = 'big-number ' + (churnRate < 5 ? 'positive' : churnRate < 10 ? '' : 'negative');
    
    // Retention Rate
    const retentionRateElement = document.getElementById('retentionRate');
    retentionRateElement.textContent = retentionRate.toFixed(1) + '%';
    retentionRateElement.className = 'big-number ' + (retentionRate > 95 ? 'positive' : retentionRate > 90 ? '' : 'negative');
    
    // CAC
    document.getElementById('cac').textContent = formatCurrency(cac);
    
    // LTV
    const ltvElement = document.getElementById('ltv');
    ltvElement.textContent = formatCurrency(ltv);
    ltvElement.className = 'big-number ' + (ltv > cac * 3 ? 'positive' : '');
    
    // LTV/CAC Oranı
    const ltvCacElement = document.getElementById('ltvCacRatio');
    ltvCacElement.textContent = ltvCacRatio.toFixed(1) + 'x';
    ltvCacElement.className = 'big-number ' + (ltvCacRatio >= 3 ? 'positive' : ltvCacRatio >= 1 ? '' : 'negative');
    
    // Payback Period
    const paybackElement = document.getElementById('paybackPeriod');
    paybackElement.textContent = paybackPeriod === 0 || !isFinite(paybackPeriod) ? 'N/A' : paybackPeriod.toFixed(1) + ' ay';
    paybackElement.className = 'big-number ' + (paybackPeriod > 0 && paybackPeriod <= 12 ? 'positive' : '');
    
    // Başa baş noktası
    document.getElementById('breakeven').textContent = breakeven === "∞" ? "Belirsiz" : breakeven + " ay";

    // Grafikleri güncelle
    updateCharts({
        totalMonthlyRevenue,
        totalMonthlyExpenses,
        package1Revenue: package1Users * package1Price,
        package2Revenue: package2Users * package2Price,
        package3Revenue: package3Users * package3Price,
        onPremiseRevenue: onPremiseUsers * onPremisePrice,
        mrr,
        monthlyProfit,
        newUsers,
        churnedUsers
    });
    
    // Hedef izlemeyi güncelle
    updateGoalTracking();
}

function updateCharts(data) {
    // 1. Gelir vs Gider Grafiği
    updateRevenueExpenseChart(data.totalMonthlyRevenue, data.totalMonthlyExpenses);
    
    // 2. Paket Dağılım Grafiği
    updatePackageDistributionChart(data.package1Revenue, data.package2Revenue, data.package3Revenue, data.onPremiseRevenue);
    
    // 3. 12 Aylık Projeksiyon Grafiği
    updateProjectionChart(data.mrr, data.monthlyProfit, data.newUsers, data.churnedUsers);
}

function updateRevenueExpenseChart(revenue, expenses) {
    const ctx = document.getElementById('revenueExpenseChart').getContext('2d');
    
    if (revenueExpenseChart) {
        revenueExpenseChart.destroy();
    }
    
    revenueExpenseChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Gelir', 'Gider', 'Net Kar/Zarar'],
            datasets: [{
                label: 'Tutar (₺)',
                data: [revenue, expenses, revenue - expenses],
                backgroundColor: [
                    'rgba(38, 166, 154, 0.8)',
                    'rgba(239, 83, 80, 0.8)',
                    revenue - expenses >= 0 ? 'rgba(0, 137, 123, 0.8)' : 'rgba(239, 83, 80, 0.8)'
                ],
                borderColor: [
                    'rgba(38, 166, 154, 1)',
                    'rgba(239, 83, 80, 1)',
                    revenue - expenses >= 0 ? 'rgba(0, 137, 123, 1)' : 'rgba(239, 83, 80, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#FFFFFF',
                    titleColor: '#00695C',
                    bodyColor: '#546E7A',
                    borderColor: '#B2DFDB',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            return '₺' + context.parsed.y.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#E0F2F1'
                    },
                    ticks: {
                        color: '#546E7A',
                        callback: function(value) {
                            return '₺' + value;
                        }
                    }
                },
                x: {
                    grid: {
                        color: '#E0F2F1'
                    },
                    ticks: {
                        color: '#546E7A'
                    }
                }
            }
        }
    });
}

function updatePackageDistributionChart(pkg1, pkg2, pkg3, onPremise) {
    const ctx = document.getElementById('packageDistributionChart').getContext('2d');
    
    if (packageDistributionChart) {
        packageDistributionChart.destroy();
    }
    
    const total = pkg1 + pkg2 + pkg3 + onPremise;
    
    if (total === 0) {
        packageDistributionChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Veri Yok'],
                datasets: [{
                    data: [1],
                    backgroundColor: ['rgba(178, 223, 219, 0.8)']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#546E7A'
                        }
                    }
                }
            }
        });
        return;
    }
    
    packageDistributionChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Paket 1', 'Paket 2', 'Paket 3', 'On-Premise'],
            datasets: [{
                label: 'Gelir Dağılımı',
                data: [pkg1, pkg2, pkg3, onPremise],
                backgroundColor: [
                    'rgba(38, 166, 154, 0.8)',
                    'rgba(0, 137, 123, 0.8)',
                    'rgba(77, 182, 172, 0.8)',
                    'rgba(0, 105, 92, 0.8)'
                ],
                borderColor: [
                    'rgba(38, 166, 154, 1)',
                    'rgba(0, 137, 123, 1)',
                    'rgba(77, 182, 172, 1)',
                    'rgba(0, 105, 92, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#546E7A',
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: '#FFFFFF',
                    titleColor: '#00695C',
                    bodyColor: '#546E7A',
                    borderColor: '#B2DFDB',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed;
                            const percentage = ((value / total) * 100).toFixed(1);
                            return context.label + ': ₺' + value.toFixed(2) + ' (' + percentage + '%)';
                        }
                    }
                }
            }
        }
    });
}

function updateProjectionChart(mrr, monthlyProfit, newUsers, churnedUsers) {
    const ctx = document.getElementById('projectionChart').getContext('2d');
    
    if (projectionChart) {
        projectionChart.destroy();
    }
    
    // 12 aylık projeksiyon hesapla
    const months = ['Ay 1', 'Ay 2', 'Ay 3', 'Ay 4', 'Ay 5', 'Ay 6', 'Ay 7', 'Ay 8', 'Ay 9', 'Ay 10', 'Ay 11', 'Ay 12'];
    const projectedRevenue = [];
    const projectedProfit = [];
    
    let currentMRR = mrr;
    let currentProfit = monthlyProfit;
    
    for (let i = 0; i < 12; i++) {
        projectedRevenue.push(currentMRR);
        projectedProfit.push(currentProfit);
        
        // Her ay yeni ve ayrılan müşterilere göre MRR'ı güncelle
        // Basit yaklaşım: ortalama müşteri değeri ile yeni müşteri geliri ekle
        const avgCustomerValue = mrr > 0 ? mrr / (newUsers + 1) : 0;
        currentMRR = currentMRR + (newUsers * avgCustomerValue) - (churnedUsers * avgCustomerValue);
        currentProfit = currentMRR - (monthlyProfit < 0 ? Math.abs(monthlyProfit) : 0);
    }
    
    projectionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Tahmini Gelir (MRR)',
                    data: projectedRevenue,
                    borderColor: 'rgba(38, 166, 154, 1)',
                    backgroundColor: 'rgba(38, 166, 154, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: 'rgba(38, 166, 154, 1)',
                    pointBorderColor: '#FFFFFF',
                    pointHoverBackgroundColor: '#26A69A',
                    pointHoverBorderColor: '#00695C'
                },
                {
                    label: 'Tahmini Net Kar',
                    data: projectedProfit,
                    borderColor: 'rgba(0, 137, 123, 1)',
                    backgroundColor: 'rgba(0, 137, 123, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: 'rgba(0, 137, 123, 1)',
                    pointBorderColor: '#FFFFFF',
                    pointHoverBackgroundColor: '#00897B',
                    pointHoverBorderColor: '#00695C'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#546E7A',
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: '#FFFFFF',
                    titleColor: '#00695C',
                    bodyColor: '#546E7A',
                    borderColor: '#B2DFDB',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ₺' + context.parsed.y.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#E0F2F1'
                    },
                    ticks: {
                        color: '#546E7A',
                        callback: function(value) {
                            return '₺' + value;
                        }
                    }
                },
                x: {
                    grid: {
                        color: '#E0F2F1'
                    },
                    ticks: {
                        color: '#546E7A'
                    }
                }
            }
        }
    });
}

function formatCurrency(amount) {
    return '₺' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

function resetAll() {
    // Ay seçimi - Bu ayı varsayılan olarak seç
    const today = new Date();
    const currentMonth = today.toISOString().substring(0, 7); // "2026-03" formatında
    document.getElementById('recordMonth').value = currentMonth;
    
    // Döviz kuru
    document.getElementById('usdRate').value = 34.50;
    
    // Gelir bölümü - Varsayılan değerleri ayarla
    document.getElementById('package1Users').value = 10;
    document.getElementById('package1Price').value = 7;
    document.getElementById('package2Users').value = 7;
    document.getElementById('package2Price').value = 12;
    document.getElementById('package3Users').value = 6;
    document.getElementById('package3Price').value = 25;
    document.getElementById('onPremiseUsers').value = 0;
    document.getElementById('onPremisePrice').value = 0;
    document.getElementById('newUsers').value = 5;
    document.getElementById('churnedUsers').value = 1;
    document.getElementById('setupFees').value = 0;
    document.getElementById('additionalRevenue').value = 0;
    
    // Gider bölümü - Tümünü sıfırla
    document.getElementById('salaries').value = 0;
    document.getElementById('serverCosts').value = 0;
    document.getElementById('marketing').value = 0;
    document.getElementById('salesCost').value = 0;
    document.getElementById('software').value = 0;
    document.getElementById('office').value = 0;
    document.getElementById('support').value = 0;
    document.getElementById('otherExpenses').value = 0;
    
    // Gider detaylarını sıfırla
    expenseDetails = {
        salaries: [],
        serverCosts: [],
        marketing: [],
        salesCost: [],
        software: [],
        office: [],
        support: [],
        otherExpenses: []
    };
    
    // Hesapla
    calculateAll();
}

// Gider Detay Sistemi
let expenseDetails = {
    salaries: [],
    serverCosts: [],
    marketing: [],
    salesCost: [],
    software: [],
    office: [],
    support: [],
    otherExpenses: []
};

let currentExpenseId = '';

const expenseLabels = {
    salaries: 'Maaşlar ve Personel Giderleri',
    serverCosts: 'Sunucu ve Hosting Maliyetleri',
    marketing: 'Pazarlama ve Reklam',
    salesCost: 'Satış Giderleri',
    software: 'Yazılım ve Lisans Giderleri',
    office: 'Ofis ve İşletme Giderleri',
    support: 'Müşteri Desteği',
    otherExpenses: 'Diğer Giderler'
};

function openExpenseDetail(expenseId) {
    currentExpenseId = expenseId;
    document.getElementById('expenseModalTitle').textContent = expenseLabels[expenseId];
    
    // Mevcut detayları yükle
    renderExpenseItems();
    
    // Modal'ı aç
    document.getElementById('expenseDetailModal').classList.add('active');
}

function closeExpenseDetailModal() {
    document.getElementById('expenseDetailModal').classList.remove('active');
}

// Modal kapatma butonları
document.getElementById('closeExpenseModal').addEventListener('click', closeExpenseDetailModal);

document.getElementById('expenseDetailModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeExpenseDetailModal();
    }
});

function renderExpenseItems() {
    const container = document.getElementById('expenseDetailList');
    container.innerHTML = '';
    
    const items = expenseDetails[currentExpenseId];
    
    if (items.length === 0) {
        // İlk satırı otomatik ekle
        addExpenseItem();
        return;
    }
    
    items.forEach((item, index) => {
        const row = document.createElement('div');
        row.className = 'expense-item-row';
        row.innerHTML = `
            <input type="text" placeholder="Açıklama" value="${item.description}" 
                   onchange="updateExpenseItem(${index}, 'description', this.value)">
            <input type="number" placeholder="Tutar" value="${item.amount}" min="0" step="0.01"
                   onchange="updateExpenseItem(${index}, 'amount', this.value)">
            <button class="remove-item-btn" onclick="removeExpenseItem(${index})">×</button>
        `;
        container.appendChild(row);
    });
    
    calculateExpenseTotal();
}

function addExpenseItem() {
    expenseDetails[currentExpenseId].push({
        description: '',
        amount: 0
    });
    renderExpenseItems();
}

function removeExpenseItem(index) {
    expenseDetails[currentExpenseId].splice(index, 1);
    renderExpenseItems();
}

function updateExpenseItem(index, field, value) {
    expenseDetails[currentExpenseId][index][field] = value;
    calculateExpenseTotal();
}

function calculateExpenseTotal() {
    const items = expenseDetails[currentExpenseId];
    const total = items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    document.getElementById('expenseDetailTotal').textContent = '₺' + total.toFixed(2);
}

function saveExpenseDetail() {
    const items = expenseDetails[currentExpenseId];
    const total = items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    
    // Ana input'a toplamı yaz
    document.getElementById(currentExpenseId).value = total.toFixed(2);
    
    // Hesaplamaları güncelle
    calculateAll();
    
    // Modal'ı kapat
    closeExpenseDetailModal();
}

// ========== AI ANALİZ SİSTEMİ ==========

// AI Modal kontrolleri
document.getElementById('aiAnalysisBtn').addEventListener('click', function() {
    document.getElementById('aiAnalysisModal').classList.add('active');
});

document.getElementById('closeAiModal').addEventListener('click', function() {
    document.getElementById('aiAnalysisModal').classList.remove('active');
});

document.getElementById('aiAnalysisModal').addEventListener('click', function(e) {
    if (e.target === this) {
        this.classList.remove('active');
    }
});

document.getElementById('startAnalysisBtn').addEventListener('click', performAIAnalysis);

// Tüm finansal verileri toplayan fonksiyon
function collectFinancialData() {
    const usdRate = parseFloat(document.getElementById('usdRate').value) || 34.50;
    
    // Gelir verileri
    const package1Users = parseFloat(document.getElementById('package1Users').value) || 0;
    const package1Price = parseFloat(document.getElementById('package1Price').value) || 0;
    const package2Users = parseFloat(document.getElementById('package2Users').value) || 0;
    const package2Price = parseFloat(document.getElementById('package2Price').value) || 0;
    const package3Users = parseFloat(document.getElementById('package3Users').value) || 0;
    const package3Price = parseFloat(document.getElementById('package3Price').value) || 0;
    const onPremiseUsers = parseFloat(document.getElementById('onPremiseUsers').value) || 0;
    const onPremisePrice = parseFloat(document.getElementById('onPremisePrice').value) || 0;
    
    const mrr = (package1Users * package1Price) + (package2Users * package2Price) + 
                (package3Users * package3Price) + (onPremiseUsers * onPremisePrice);
    const totalCustomers = package1Users + package2Users + package3Users + onPremiseUsers;
    const arr = mrr * 12;
    
    // Gider verileri
    const salaries = parseFloat(document.getElementById('salaries').value) || 0;
    const serverCosts = parseFloat(document.getElementById('serverCosts').value) || 0;
    const marketing = parseFloat(document.getElementById('marketing').value) || 0;
    const salesCost = parseFloat(document.getElementById('salesCost').value) || 0;
    const software = parseFloat(document.getElementById('software').value) || 0;
    const office = parseFloat(document.getElementById('office').value) || 0;
    const support = parseFloat(document.getElementById('support').value) || 0;
    const otherExpenses = parseFloat(document.getElementById('otherExpenses').value) || 0;
    
    const totalExpenses = salaries + serverCosts + marketing + salesCost + software + office + support + otherExpenses;
    const monthlyProfit = mrr - totalExpenses;
    
    // Metrikler
    const arpu = totalCustomers > 0 ? mrr / totalCustomers : 0;
    const churnedUsers = parseFloat(document.getElementById('churnedUsers').value) || 0;
    const newUsers = parseFloat(document.getElementById('newUsers').value) || 0;
    const churnRate = totalCustomers > 0 ? (churnedUsers / totalCustomers * 100) : 0;
    const cac = newUsers > 0 ? (marketing + salesCost) / newUsers : 0;
    const avgCustomerLifetimeMonths = churnRate > 0 ? 100 / churnRate : 0;
    const ltv = arpu * avgCustomerLifetimeMonths;
    const ltvCacRatio = cac > 0 ? ltv / cac : 0;
    const profitMargin = mrr > 0 ? (monthlyProfit / mrr * 100) : 0;
    
    return {
        usdRate,
        revenue: {
            mrr: mrr,
            mrrUSD: mrr / usdRate,
            arr: arr,
            arrUSD: arr / usdRate,
            totalCustomers,
            packages: {
                package1: { users: package1Users, price: package1Price, revenue: package1Users * package1Price },
                package2: { users: package2Users, price: package2Price, revenue: package2Users * package2Price },
                package3: { users: package3Users, price: package3Price, revenue: package3Users * package3Price },
                onPremise: { users: onPremiseUsers, price: onPremisePrice, revenue: onPremiseUsers * onPremisePrice }
            }
        },
        expenses: {
            total: totalExpenses,
            totalUSD: totalExpenses / usdRate,
            breakdown: {
                salaries, serverCosts, marketing, salesCost, software, office, support, otherExpenses
            }
        },
        profitability: {
            monthlyProfit,
            monthlyProfitUSD: monthlyProfit / usdRate,
            annualProfit: monthlyProfit * 12,
            profitMargin
        },
        metrics: {
            arpu,
            arpuUSD: arpu / usdRate,
            churnRate,
            newUsers,
            churnedUsers,
            cac,
            cacUSD: cac / usdRate,
            ltv,
            ltvUSD: ltv / usdRate,
            ltvCacRatio,
            avgCustomerLifetimeMonths
        }
    };
}

// AI Analiz fonksiyonu
async function performAIAnalysis() {
    const provider = document.getElementById('aiProvider').value;
    const apiKey = provider === 'gemini' 
        ? document.getElementById('geminiApiKey').value.trim()
        : document.getElementById('qwenApiKey').value.trim();
    
    if (!apiKey) {
        alert('Lütfen API key girin.');
        return;
    }
    
    // Gemini API key format kontrolü
    if (provider === 'gemini' && !apiKey.startsWith('AIza')) {
        alert('Gemini API key formatı hatalı. API key "AIza" ile başlamalıdır.');
        return;
    }
    
    // Loading göster
    document.getElementById('loadingSpinner').style.display = 'flex';
    document.getElementById('aiResponse').innerHTML = '';
    document.getElementById('startAnalysisBtn').disabled = true;
    
    try {
        const financialData = collectFinancialData();
        
        // Prompt hazırla
        const prompt = `Sen bir SaaS işletmesi finansal danışmanısın. Aşağıdaki finansal verileri analiz et ve detaylı öneriler sun:

GELIRLER:
- Aylık Tekrarlayan Gelir (MRR): ₺${financialData.revenue.mrr.toFixed(2)} ($${financialData.revenue.mrrUSD.toFixed(2)})
- Yıllık Tekrarlayan Gelir (ARR): ₺${financialData.revenue.arr.toFixed(2)} ($${financialData.revenue.arrUSD.toFixed(2)})
- Toplam Müşteri: ${financialData.revenue.totalCustomers}
- Paket 1: ${financialData.revenue.packages.package1.users} müşteri × ₺${financialData.revenue.packages.package1.price}
- Paket 2: ${financialData.revenue.packages.package2.users} müşteri × ₺${financialData.revenue.packages.package2.price}
- Paket 3: ${financialData.revenue.packages.package3.users} müşteri × ₺${financialData.revenue.packages.package3.price}
- On-Premise: ${financialData.revenue.packages.onPremise.users} müşteri × ₺${financialData.revenue.packages.onPremise.price}

GİDERLER:
- Toplam Aylık Gider: ₺${financialData.expenses.total.toFixed(2)} ($${financialData.expenses.totalUSD.toFixed(2)})
- Maaşlar: ₺${financialData.expenses.breakdown.salaries}
- Sunucu: ₺${financialData.expenses.breakdown.serverCosts}
- Pazarlama: ₺${financialData.expenses.breakdown.marketing}
- Satış: ₺${financialData.expenses.breakdown.salesCost}

KARLILIK:
- Aylık Net Kar: ₺${financialData.profitability.monthlyProfit.toFixed(2)} ($${financialData.profitability.monthlyProfitUSD.toFixed(2)})
- Yıllık Net Kar: ₺${financialData.profitability.annualProfit.toFixed(2)}
- Kâr Marjı: %${financialData.profitability.profitMargin.toFixed(1)}

METRIKLER:
- ARPU: ₺${financialData.metrics.arpu.toFixed(2)} ($${financialData.metrics.arpuUSD.toFixed(2)})
- Churn Rate: %${financialData.metrics.churnRate.toFixed(1)}
- CAC: ₺${financialData.metrics.cac.toFixed(2)} ($${financialData.metrics.cacUSD.toFixed(2)})
- LTV: ₺${financialData.metrics.ltv.toFixed(2)} ($${financialData.metrics.ltvUSD.toFixed(2)})
- LTV/CAC Oranı: ${financialData.metrics.ltvCacRatio.toFixed(2)}x
- Ortalama Müşteri Ömrü: ${financialData.metrics.avgCustomerLifetimeMonths.toFixed(1)} ay

Lütfen şu konularda detaylı analiz yap:
1. Genel Durum Değerlendirmesi
2. Güçlü Yönler
3. Risk Alanları ve Sorunlar
4. Kısa Vadeli Öneriler (1-3 ay)
5. Uzun Vadeli Stratejiler (6-12 ay)
6. Finansal Hedefler

Analizi Türkçe yap ve işletme sahibine özel, uygulama yapılabilir önerilerde bulun.`;

        let aiAnalysis;
        
        if (provider === 'gemini') {
            // Google Gemini API çağrısı
            const geminiEndpoint = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
            
            const response = await fetch(geminiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 2048
                    }
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMsg = errorData.error?.message || response.statusText;
                const errorDetails = errorData.error?.details || [];
                
                let detailedError = `Gemini API Hatası (${response.status}): ${errorMsg}`;
                if (errorDetails.length > 0) {
                    detailedError += '\n' + errorDetails.map(d => d.reason || d.message).join(', ');
                }
                throw new Error(detailedError);
            }

            const data = await response.json();
            aiAnalysis = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Analiz alınamadı.';
            
        } else {
            // Qwen API çağrısı
            const endpoint = document.getElementById('qwenEndpoint').value.trim();
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: "qwen-turbo",
                    input: {
                        messages: [
                            {
                                role: "system",
                                content: "Sen uzman bir SaaS finansal danışmanısın. Detaylı, yapıcı ve uygulama yapılabilir öneriler sunuyorsun."
                            },
                            {
                                role: "user",
                                content: prompt
                            }
                        ]
                    },
                    parameters: {
                        result_format: "message"
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`Qwen API Hatası: ${response.status} - ${response.statusText}`);
            }

            const data = await response.json();
            aiAnalysis = data.output?.choices?.[0]?.message?.content || data.output?.text || 'Analiz alınamadı.';
        }
        
        // Sonucu göster
        displayAIAnalysis(aiAnalysis);
        
    } catch (error) {
        console.error('AI Analiz Hatası:', error);
        const provider = document.getElementById('aiProvider').value;
        
        let troubleshootingTips = '';
        if (provider === 'gemini') {
            troubleshootingTips = `
                <strong>Gemini API Sorun Giderme:</strong><br>
                • <strong>Model güncellendi:</strong> Artık Gemini 1.5 Flash kullanılıyor<br>
                • API key formatını kontrol edin (AIza ile başlamalı)<br>
                • <a href="https://makersuite.google.com/app/apikey" target="_blank">Google AI Studio</a>'dan yeni key alın<br>
                • <strong>ÖNEMLİ:</strong> API key'de "API restrictions" bölümünde hiçbir kısıtlama olmamalı<br>
                • "Generative Language API" servisinin aktif olduğundan emin olun<br>
                • Tarayıcı konsolunu (F12) kontrol edin - CORS hatası varsa key kısıtlamalarını kaldırın<br>
                • Ücretsiz kota: 15 istek/dakika, 1 milyon token/gün
            `;
        } else {
            troubleshootingTips = `
                <strong>Qwen API Sorun Giderme:</strong><br>
                • API key doğru kopyalandığından emin olun<br>
                • Endpoint adresi doğru mu kontrol edin<br>
                • Ücretsiz deneme kredileriniz bitti mi?<br>
                • Dashboard'dan API erişimi aktif mi kontrol edin
            `;
        }
        
        document.getElementById('aiResponse').innerHTML = `
            <div style="color: #F44336; padding: 20px; background: #FFEBEE; border-radius: 8px;">
                <h4>❌ Hata Oluştu</h4>
                <p style="font-weight: bold; margin: 10px 0;">${error.message}</p>
                <p style="font-size: 0.9em; margin-top: 15px; line-height: 1.6;">
                    ${troubleshootingTips}
                </p>
            </div>
        `;
    } finally {
        document.getElementById('loadingSpinner').style.display = 'none';
        document.getElementById('startAnalysisBtn').disabled = false;
    }
}

function displayAIAnalysis(analysisText) {
    const responseDiv = document.getElementById('aiResponse');
    
    // Markdown-like formatting
    let formattedText = analysisText
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/##\s+(.*?)$/gm, '<h4>$1</h4>')
        .replace(/###\s+(.*?)$/gm, '<h4>$1</h4>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/(\d+\.\s.*?)(?=\n|$)/g, '<li>$1</li>')
        .replace(/•\s*(.*?)(?=\n|$)/g, '<li>$1</li>')
        .replace(/<\/p><li>/g, '<ul><li>')
        .replace(/<\/li><p>/g, '</li></ul><p>');
    
    // Metrikleri highlight et
    formattedText = formattedText
        .replace(/(₺[\d,]+\.?\d*)/g, '<span class="metric-highlight">$1</span>')
        .replace(/(\$[\d,]+\.?\d*)/g, '<span class="metric-highlight">$1</span>')
        .replace(/(%[\d]+\.?\d*)/g, '<span class="metric-highlight">$1</span>');
    
    responseDiv.innerHTML = `<p>${formattedText}</p>`;
}

// AI Provider alan geçişi
function toggleApiFields() {
    const provider = document.getElementById('aiProvider').value;
    const geminiFields = document.getElementById('geminiFields');
    const qwenFields = document.getElementById('qwenFields');
    
    if (provider === 'gemini') {
        geminiFields.style.display = 'block';
        qwenFields.style.display = 'none';
    } else {
        geminiFields.style.display = 'none';
        qwenFields.style.display = 'block';
    }
}

// API Bağlantı Testi
async function testApiConnection(provider) {
    const resultDiv = document.getElementById(provider + 'TestResult');
    const testBtn = event.target;
    
    // API key al
    const apiKey = provider === 'gemini' 
        ? document.getElementById('geminiApiKey').value.trim()
        : document.getElementById('qwenApiKey').value.trim();
    
    if (!apiKey) {
        resultDiv.className = 'error';
        resultDiv.innerHTML = '❌ API key girin';
        resultDiv.style.display = 'block';
        return;
    }
    
    // Format kontrolü (Gemini için)
    if (provider === 'gemini' && !apiKey.startsWith('AIza')) {
        resultDiv.className = 'error';
        resultDiv.innerHTML = '❌ Gemini API key formatı hatalı. "AIza" ile başlamalı.';
        resultDiv.style.display = 'block';
        return;
    }
    
    // Test başladı
    testBtn.disabled = true;
    testBtn.textContent = 'Test ediliyor...';
    resultDiv.style.display = 'none';
    
    try {
        if (provider === 'gemini') {
            // Gemini test
            const endpoint = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: 'Merhaba, bağlantı testi.'
                        }]
                    }]
                })
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            if (data.candidates && data.candidates.length > 0) {
                resultDiv.className = 'success';
                resultDiv.innerHTML = '✅ API bağlantısı başarılı! Key geçerli.';
            } else {
                throw new Error('Beklenmeyen yanıt formatı');
            }
            
        } else {
            // Qwen test
            const endpoint = document.getElementById('qwenEndpoint').value.trim();
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: "qwen-turbo",
                    input: {
                        messages: [{
                            role: "user",
                            content: "Test"
                        }]
                    },
                    parameters: {
                        result_format: "message"
                    }
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            if (data.output) {
                resultDiv.className = 'success';
                resultDiv.innerHTML = '✅ API bağlantısı başarılı! Key geçerli.';
            } else {
                throw new Error('Beklenmeyen yanıt formatı');
            }
        }
        
        resultDiv.style.display = 'block';
        
    } catch (error) {
        resultDiv.className = 'error';
        resultDiv.innerHTML = `❌ Bağlantı başarısız: ${error.message}`;
        resultDiv.style.display = 'block';
    } finally {
        testBtn.disabled = false;
        testBtn.textContent = 'Test';
    }
}

// API key'leri localStorage'a kaydet
document.getElementById('geminiApiKey').addEventListener('input', function() {
    if (this.value.trim()) {
        localStorage.setItem('geminiApiKey', this.value.trim());
    }
});

document.getElementById('qwenApiKey').addEventListener('input', function() {
    if (this.value.trim()) {
        localStorage.setItem('qwenApiKey', this.value.trim());
    }
});

// Sayfa yüklendiğinde kaydedilmiş API key'leri yükle ve field'ları ayarla
window.addEventListener('load', function() {
    // Bu ayı varsayılan olarak seç
    const today = new Date();
    const currentMonth = today.toISOString().substring(0, 7);
    document.getElementById('recordMonth').value = currentMonth;
    
    const savedGeminiKey = localStorage.getItem('geminiApiKey');
    if (savedGeminiKey) {
        document.getElementById('geminiApiKey').value = savedGeminiKey;
    }
    
    const savedQwenKey = localStorage.getItem('qwenApiKey');
    if (savedQwenKey) {
        document.getElementById('qwenApiKey').value = savedQwenKey;
    }
    
    // İlk yüklemede doğru field'ları göster
    toggleApiFields();
    
    // Geçmiş performans ve hedefleri yükle
    updateSavedRecordsCount();
    calculateHistoricalPerformance();
    loadGoals();
    updateGoalTracking();
});

// ==================== AYLIK KAYIT YÖNETİMİ ====================

function saveMonthlyRecord() {
    const monthInput = document.getElementById('recordMonth');
    const month = monthInput.value;
    
    if (!month) {
        alert('Lütfen bir ay seçin!');
        return;
    }
    
    // Mevcut tüm verileri al
    const record = {
        month: month,
        timestamp: Date.now(),
        usdRate: parseFloat(document.getElementById('usdRate').value) || 34.50,
        
        // Paket verileri
        package1: {
            users: parseInt(document.getElementById('package1Users').value) || 0,
            price: parseFloat(document.getElementById('package1Price').value) || 0
        },
        package2: {
            users: parseInt(document.getElementById('package2Users').value) || 0,
            price: parseFloat(document.getElementById('package2Price').value) || 0
        },
        package3: {
            users: parseInt(document.getElementById('package3Users').value) || 0,
            price: parseFloat(document.getElementById('package3Price').value) || 0
        },
        onPremise: {
            users: parseInt(document.getElementById('onPremiseUsers').value) || 0,
            price: parseFloat(document.getElementById('onPremisePrice').value) || 0
        },
        
        // Müşteri metrikleri
        newCustomers: parseInt(document.getElementById('newCustomers').value) || 0,
        churnedCustomers: parseInt(document.getElementById('churnedCustomers').value) || 0,
        
        // Giderler
        expenses: {
            salaries: parseFloat(document.getElementById('salaries').value) || 0,
            serverCosts: parseFloat(document.getElementById('serverCosts').value) || 0,
            marketing: parseFloat(document.getElementById('marketing').value) || 0,
            salesCost: parseFloat(document.getElementById('salesCost').value) || 0,
            software: parseFloat(document.getElementById('software').value) || 0,
            office: parseFloat(document.getElementById('office').value) || 0,
            support: parseFloat(document.getElementById('support').value) || 0,
            otherExpenses: parseFloat(document.getElementById('otherExpenses').value) || 0
        },
        
        // Gider detayları
        expenseDetails: JSON.parse(JSON.stringify(expenseDetails)),
        
        // Hesaplanmış metrikler (calculateAll'dan)
        metrics: collectCalculatedMetrics()
    };
    
    // LocalStorage'a kaydet
    let records = JSON.parse(localStorage.getItem('monthlyRecords')) || {};
    records[month] = record;
    localStorage.setItem('monthlyRecords', JSON.stringify(records));
    
    alert(`✅ ${formatMonthName(month)} ayı başarıyla kaydedildi!`);
    updateSavedRecordsCount();
    calculateHistoricalPerformance();
    updateGoalTracking();
}

function collectCalculatedMetrics() {
    // calculateAll fonksiyonundan hesaplanan metrikleri topla
    const package1Revenue = (parseInt(document.getElementById('package1Users').value) || 0) * 
                           (parseFloat(document.getElementById('package1Price').value) || 0);
    const package2Revenue = (parseInt(document.getElementById('package2Users').value) || 0) * 
                           (parseFloat(document.getElementById('package2Price').value) || 0);
    const package3Revenue = (parseInt(document.getElementById('package3Users').value) || 0) * 
                           (parseFloat(document.getElementById('package3Price').value) || 0);
    const onPremiseRevenue = (parseInt(document.getElementById('onPremiseUsers').value) || 0) * 
                            (parseFloat(document.getElementById('onPremisePrice').value) || 0);
    
    const totalCustomers = (parseInt(document.getElementById('package1Users').value) || 0) +
                          (parseInt(document.getElementById('package2Users').value) || 0) +
                          (parseInt(document.getElementById('package3Users').value) || 0) +
                          (parseInt(document.getElementById('onPremiseUsers').value) || 0);
    
    const mrr = package1Revenue + package2Revenue + package3Revenue + onPremiseRevenue;
    
    const totalExpenses = (parseFloat(document.getElementById('salaries').value) || 0) +
                         (parseFloat(document.getElementById('serverCosts').value) || 0) +
                         (parseFloat(document.getElementById('marketing').value) || 0) +
                         (parseFloat(document.getElementById('salesCost').value) || 0) +
                         (parseFloat(document.getElementById('officeRent').value) || 0) +
                         (parseFloat(document.getElementById('legalAccounting').value) || 0) +
                         (parseFloat(document.getElementById('software').value) || 0) +
                         (parseFloat(document.getElementById('otherExpenses').value) || 0);
    
    const profit = mrr - totalExpenses;
    
    return {
        mrr: mrr,
        arr: mrr * 12,
        totalCustomers: totalCustomers,
        totalExpenses: totalExpenses,
        profit: profit,
        profitMargin: mrr > 0 ? (profit / mrr) * 100 : 0
    };
}

function loadMonthlyRecord() {
    const monthInput = document.getElementById('recordMonth');
    const month = monthInput.value;
    
    if (!month) {
        alert('Lütfen yüklemek istediğiniz ayı seçin!');
        return;
    }
    
    const records = JSON.parse(localStorage.getItem('monthlyRecords')) || {};
    const record = records[month];
    
    if (!record) {
        alert('Bu ay için kayıtlı veri bulunamadı!');
        return;
    }
    
    // Verileri forma yükle
    document.getElementById('usdRate').value = record.usdRate;
    
    document.getElementById('package1Users').value = record.package1.users;
    document.getElementById('package1Price').value = record.package1.price;
    document.getElementById('package2Users').value = record.package2.users;
    document.getElementById('package2Price').value = record.package2.price;
    document.getElementById('package3Users').value = record.package3.users;
    document.getElementById('package3Price').value = record.package3.price;
    document.getElementById('onPremiseUsers').value = record.onPremise.users;
    document.getElementById('onPremisePrice').value = record.onPremise.price;
    
    document.getElementById('newCustomers').value = record.newCustomers;
    document.getElementById('churnedCustomers').value = record.churnedCustomers;
    
    document.getElementById('salaries').value = record.expenses.salaries;
    document.getElementById('serverCosts').value = record.expenses.serverCosts;
    document.getElementById('marketing').value = record.expenses.marketing;
    document.getElementById('salesCost').value = record.expenses.salesCost;
    document.getElementById('software').value = record.expenses.software;
    document.getElementById('office').value = record.expenses.office;
    document.getElementById('support').value = record.expenses.support;
    document.getElementById('otherExpenses').value = record.expenses.otherExpenses;
    
    // Gider detaylarını yükle
    if (record.expenseDetails) {
        expenseDetails = JSON.parse(JSON.stringify(record.expenseDetails));
    }
    
    // Hesaplamaları güncelle
    calculateAll();
    
    alert(`✅ ${formatMonthName(month)} ayının verileri yüklendi!`);
}

function updateSavedRecordsCount() {
    const records = JSON.parse(localStorage.getItem('monthlyRecords')) || {};
    const count = Object.keys(records).length;
    document.getElementById('savedRecordsCount').textContent = `Kayıtlı ay sayısı: ${count}`;
}

function viewAllRecords() {
    const records = JSON.parse(localStorage.getItem('monthlyRecords')) || {};
    const tbody = document.getElementById('recordsTableBody');
    tbody.innerHTML = '';
    
    if (Object.keys(records).length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px; color: #78909C;">Henüz kayıtlı ay bulunmuyor.</td></tr>';
    } else {
        // Ayları tarih sırasına göre sırala (en yeni en üstte)
        const sortedMonths = Object.keys(records).sort((a, b) => new Date(b) - new Date(a));
        
        sortedMonths.forEach(month => {
            const record = records[month];
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${formatMonthName(month)}</td>
                <td>₺${record.metrics.mrr.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0})}</td>
                <td>${record.metrics.totalCustomers}</td>
                <td>₺${record.metrics.totalExpenses.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0})}</td>
                <td style="color: ${record.metrics.profit >= 0 ? '#2E7D32' : '#C62828'}; font-weight: 600;">
                    ₺${record.metrics.profit.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0})}
                </td>
                <td>
                    <button class="load-btn" onclick="loadRecordFromModal('${month}')">Yükle</button>
                    <button class="delete-btn" onclick="deleteRecord('${month}')">Sil</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }
    
    document.getElementById('recordsModal').classList.add('active');
}

function closeRecordsModal() {
    document.getElementById('recordsModal').classList.remove('active');
}

function loadRecordFromModal(month) {
    document.getElementById('recordMonth').value = month;
    closeRecordsModal();
    loadMonthlyRecord();
}

function deleteRecord(month) {
    if (!confirm(`${formatMonthName(month)} ayının kaydını silmek istediğinizden emin misiniz?`)) {
        return;
    }
    
    const records = JSON.parse(localStorage.getItem('monthlyRecords')) || {};
    delete records[month];
    localStorage.setItem('monthlyRecords', JSON.stringify(records));
    
    updateSavedRecordsCount();
    calculateHistoricalPerformance();
    viewAllRecords(); // Tabloyu güncelle
}

function formatMonthName(monthStr) {
    // "2025-06" formatını "Haziran 2025" formatına çevir
    const [year, month] = monthStr.split('-');
    const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 
                    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    return `${months[parseInt(month) - 1]} ${year}`;
}

// ==================== GEÇMİŞ PERFORMANS ANALİZİ ====================

function calculateHistoricalPerformance() {
    const records = JSON.parse(localStorage.getItem('monthlyRecords')) || {};
    const recordsArray = Object.values(records);
    
    if (recordsArray.length === 0) {
        // Kayıt yoksa sıfır göster
        document.getElementById('totalRevenue').textContent = '₺0';
        document.getElementById('totalRevenueUSD').textContent = '$0';
        document.getElementById('revenuePeriod').textContent = '';
        document.getElementById('totalExpense').textContent = '₺0';
        document.getElementById('totalExpenseUSD').textContent = '$0';
        document.getElementById('expensePeriod').textContent = '';
        document.getElementById('totalProfit').textContent = '₺0';
        document.getElementById('totalProfitUSD').textContent = '$0';
        document.getElementById('profitPeriod').textContent = '';
        document.getElementById('avgMRR').textContent = '₺0';
        document.getElementById('avgMRRUSD').textContent = '$0';
        document.getElementById('mrrGrowth').textContent = '';
        document.getElementById('avgCustomers').textContent = '0';
        document.getElementById('customerGrowth').textContent = '';
        document.getElementById('avgGrowthRate').textContent = '0%';
        return;
    }
    
    // Toplam hesaplamaları
    let totalRevenue = 0;
    let totalExpense = 0;
    let totalProfit = 0;
    let totalCustomers = 0;
    let avgUsdRate = 0;
    
    recordsArray.forEach(record => {
        totalRevenue += record.metrics.mrr;
        totalExpense += record.metrics.totalExpenses;
        totalProfit += record.metrics.profit;
        totalCustomers += record.metrics.totalCustomers;
        avgUsdRate += record.usdRate;
    });
    
    avgUsdRate = avgUsdRate / recordsArray.length;
    const avgMRR = totalRevenue / recordsArray.length;
    const avgCustomersPerMonth = totalCustomers / recordsArray.length;
    
    // UI güncelleme
    document.getElementById('totalRevenue').textContent = `₺${totalRevenue.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
    document.getElementById('totalRevenueUSD').textContent = `$${(totalRevenue / avgUsdRate).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
    document.getElementById('revenuePeriod').textContent = `${recordsArray.length} ay toplamı`;
    
    document.getElementById('totalExpense').textContent = `₺${totalExpense.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
    document.getElementById('totalExpenseUSD').textContent = `$${(totalExpense / avgUsdRate).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
    document.getElementById('expensePeriod').textContent = `${recordsArray.length} ay toplamı`;
    
    document.getElementById('totalProfit').textContent = `₺${totalProfit.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
    document.getElementById('totalProfitUSD').textContent = `$${(totalProfit / avgUsdRate).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
    document.getElementById('profitPeriod').textContent = `${recordsArray.length} ay toplamı`;
    
    document.getElementById('avgMRR').textContent = `₺${avgMRR.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
    document.getElementById('avgMRRUSD').textContent = `$${(avgMRR / avgUsdRate).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
    
    document.getElementById('avgCustomers').textContent = Math.round(avgCustomersPerMonth);
    
    // Büyüme oranı hesaplama (MoM - Month over Month)
    if (recordsArray.length >= 2) {
        const sortedRecords = recordsArray.sort((a, b) => new Date(a.month) - new Date(b.month));
        
        // MRR büyümesi
        const firstMRR = sortedRecords[0].metrics.mrr;
        const lastMRR = sortedRecords[sortedRecords.length - 1].metrics.mrr;
        const mrrGrowth = firstMRR > 0 ? ((lastMRR - firstMRR) / firstMRR) * 100 : 0;
        
        const mrrGrowthEl = document.getElementById('mrrGrowth');
        mrrGrowthEl.textContent = `${mrrGrowth >= 0 ? '↗' : '↘'} %${Math.abs(mrrGrowth).toFixed(1)} büyüme`;
        mrrGrowthEl.className = `perf-growth ${mrrGrowth >= 0 ? 'positive' : 'negative'}`;
        
        // Müşteri büyümesi
        const firstCustomers = sortedRecords[0].metrics.totalCustomers;
        const lastCustomers = sortedRecords[sortedRecords.length - 1].metrics.totalCustomers;
        const customerGrowth = firstCustomers > 0 ? ((lastCustomers - firstCustomers) / firstCustomers) * 100 : 0;
        
        const customerGrowthEl = document.getElementById('customerGrowth');
        customerGrowthEl.textContent = `${customerGrowth >= 0 ? '↗' : '↘'} %${Math.abs(customerGrowth).toFixed(1)} büyüme`;
        customerGrowthEl.className = `perf-growth ${customerGrowth >= 0 ? 'positive' : 'negative'}`;
        
        // Ortalama aylık büyüme oranı
        const avgGrowthRate = mrrGrowth / (recordsArray.length - 1);
        document.getElementById('avgGrowthRate').textContent = `${avgGrowthRate >= 0 ? '+' : ''}${avgGrowthRate.toFixed(1)}%`;
    } else {
        document.getElementById('mrrGrowth').textContent = '';
        document.getElementById('customerGrowth').textContent = '';
        document.getElementById('avgGrowthRate').textContent = 'Yetersiz veri';
    }
    
    // Trend grafiklerini güncelle
    updateTrendCharts(recordsArray);
}

// ==================== HEDEF YÖNETİMİ ====================

function saveGoals() {
    const goals = {
        mrr: parseFloat(document.getElementById('goalMRR').value) || 0,
        customers: parseInt(document.getElementById('goalCustomers').value) || 0,
        profit: parseFloat(document.getElementById('goalProfit').value) || 0,
        date: document.getElementById('goalDate').value || ''
    };
    
    if (goals.mrr === 0 && goals.customers === 0 && goals.profit === 0) {
        alert('Lütfen en az bir hedef belirleyin!');
        return;
    }
    
    localStorage.setItem('businessGoals', JSON.stringify(goals));
    alert('✅ Hedefler kaydedildi!');
    updateGoalTracking();
}

function loadGoals() {
    const goals = JSON.parse(localStorage.getItem('businessGoals'));
    if (goals) {
        document.getElementById('goalMRR').value = goals.mrr;
        document.getElementById('goalCustomers').value = goals.customers;
        document.getElementById('goalProfit').value = goals.profit;
        document.getElementById('goalDate').value = goals.date;
    }
}

function updateGoalTracking() {
    const goals = JSON.parse(localStorage.getItem('businessGoals'));
    if (!goals || (goals.mrr === 0 && goals.customers === 0 && goals.profit === 0)) {
        document.getElementById('goalTracking').style.display = 'none';
        return;
    }
    
    document.getElementById('goalTracking').style.display = 'block';
    
    // Mevcut değerleri al (en son kaydedilen aydan veya mevcut formdan)
    const records = JSON.parse(localStorage.getItem('monthlyRecords')) || {};
    const recordsArray = Object.values(records);
    
    let currentMRR, currentCustomers, currentProfit;
    
    if (recordsArray.length > 0) {
        // En son ayın verilerini kullan
        const sortedRecords = recordsArray.sort((a, b) => new Date(b.month) - new Date(a.month));
        const latestRecord = sortedRecords[0];
        currentMRR = latestRecord.metrics.mrr;
        currentCustomers = latestRecord.metrics.totalCustomers;
        currentProfit = latestRecord.metrics.profit;
    } else {
        // Kayıt yoksa mevcut form verilerini kullan
        const metrics = collectCalculatedMetrics();
        currentMRR = metrics.mrr;
        currentCustomers = metrics.totalCustomers;
        currentProfit = metrics.profit;
    }
    
    // MRR Hedefi
    if (goals.mrr > 0) {
        updateGoalProgress('mrr', currentMRR, goals.mrr, '₺', recordsArray, goals.date);
    }
    
    // Müşteri Hedefi
    if (goals.customers > 0) {
        updateGoalProgress('customers', currentCustomers, goals.customers, '', recordsArray, goals.date);
    }
    
    // Kar Hedefi
    if (goals.profit > 0) {
        updateGoalProgress('profit', currentProfit, goals.profit, '₺', recordsArray, goals.date);
    }
}

function updateGoalProgress(type, current, target, currency, records, targetDate) {
    const percentage = Math.min((current / target) * 100, 100);
    
    // Display güncelleme
    document.getElementById(`current${type.charAt(0).toUpperCase() + type.slice(1)}Display`).textContent = 
        `${currency}${currency ? current.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0}) : current}`;
    document.getElementById(`target${type.charAt(0).toUpperCase() + type.slice(1)}Display`).textContent = 
        `${currency}${currency ? target.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0}) : target}`;
    
    // Progress bar
    const progressBar = document.getElementById(`${type}Progress`);
    progressBar.style.width = `${percentage}%`;
    
    // Yüzde
    document.getElementById(`${type}Percentage`).textContent = `${percentage.toFixed(1)}%`;
    
    // Projeksiyon hesaplama
    if (records.length >= 2 && targetDate) {
        const projection = calculateProjection(records, type, current, target, targetDate);
        document.getElementById(`${type}Projection`).textContent = projection;
    } else {
        document.getElementById(`${type}Projection`).textContent = '';
    }
}

function calculateProjection(records, metricType, current, target, targetDate) {
    // Son 3 ayın büyüme oranını hesapla
    const sortedRecords = records.sort((a, b) => new Date(a.month) - new Date(b.month));
    
    if (sortedRecords.length < 2) {
        return 'Projeksiyon için yetersiz veri';
    }
    
    // Ortalama aylık büyüme
    let totalGrowth = 0;
    let growthCount = 0;
    
    for (let i = 1; i < sortedRecords.length; i++) {
        const prev = sortedRecords[i - 1].metrics[metricType === 'customers' ? 'totalCustomers' : metricType];
        const curr = sortedRecords[i].metrics[metricType === 'customers' ? 'totalCustomers' : metricType];
        
        if (prev > 0) {
            const growth = ((curr - prev) / prev) * 100;
            totalGrowth += growth;
            growthCount++;
        }
    }
    
    const avgMonthlyGrowth = growthCount > 0 ? totalGrowth / growthCount : 0;
    
    // Hedefe kaç ay kaldı
    const today = new Date();
    const goalDate = new Date(targetDate);
    const monthsRemaining = Math.max(0, (goalDate.getFullYear() - today.getFullYear()) * 12 + (goalDate.getMonth() - today.getMonth()));
    
    if (monthsRemaining === 0) {
        return 'Hedef tarihi geçti';
    }
    
    // Bu büyüme oranıyla hedefe ulaşır mıyız?
    let projected = current;
    for (let i = 0; i < monthsRemaining; i++) {
        projected = projected * (1 + avgMonthlyGrowth / 100);
    }
    
    if (projected >= target) {
        return `✅ ${monthsRemaining} ayda hedefe ulaşabilirsiniz`;
    } else {
        const neededGrowth = Math.pow(target / current, 1 / monthsRemaining) - 1;
        return `⚠️ Aylık %${(neededGrowth * 100).toFixed(1)} büyüme gerekiyor`;
    }
}

// ==================== TREND GRAFİKLERİ ====================

let revenueTrendChart, customerTrendChart, profitTrendChart;

function updateTrendCharts(recordsArray) {
    if (recordsArray.length === 0) {
        return;
    }
    
    // Tarihe göre sırala
    const sorted = recordsArray.sort((a, b) => new Date(a.month) - new Date(b.month));
    
    const labels = sorted.map(r => formatMonthName(r.month));
    const revenueData = sorted.map(r => r.metrics.mrr);
    const customerData = sorted.map(r => r.metrics.totalCustomers);
    const expenseData = sorted.map(r => r.metrics.totalExpenses);
    const profitData = sorted.map(r => r.metrics.profit);
    
    // Gelir Trendi
    const revenueCtx = document.getElementById('revenueTrendChart');
    if (revenueCtx) {
        if (revenueTrendChart) revenueTrendChart.destroy();
        revenueTrendChart = new Chart(revenueCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'MRR',
                    data: revenueData,
                    borderColor: '#26A69A',
                    backgroundColor: 'rgba(38, 166, 154, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => `₺${context.parsed.y.toLocaleString('tr-TR')}`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: (value) => `₺${value.toLocaleString('tr-TR')}`
                        }
                    }
                }
            }
        });
    }
    
    // Müşteri Trendi
    const customerCtx = document.getElementById('customerTrendChart');
    if (customerCtx) {
        if (customerTrendChart) customerTrendChart.destroy();
        customerTrendChart = new Chart(customerCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Müşteri Sayısı',
                    data: customerData,
                    borderColor: '#7C4DFF',
                    backgroundColor: 'rgba(124, 77, 255, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }
    
    // Gelir vs Gider vs Kar Trendi
    const profitCtx = document.getElementById('profitTrendChart');
    if (profitCtx) {
        if (profitTrendChart) profitTrendChart.destroy();
        profitTrendChart = new Chart(profitCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Gelir',
                        data: revenueData,
                        borderColor: '#26A69A',
                        backgroundColor: 'rgba(38, 166, 154, 0.1)',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'Gider',
                        data: expenseData,
                        borderColor: '#EF5350',
                        backgroundColor: 'rgba(239, 83, 80, 0.1)',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'Kar',
                        data: profitData,
                        borderColor: '#FFC107',
                        backgroundColor: 'rgba(255, 193, 7, 0.1)',
                        tension: 0.4,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => `${context.dataset.label}: ₺${context.parsed.y.toLocaleString('tr-TR')}`
                        }
                    }
                },
                scales: {
                    y: {
                        ticks: {
                            callback: (value) => `₺${value.toLocaleString('tr-TR')}`
                        }
                    }
                }
            }
        });
    }
}
