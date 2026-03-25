// ==================== GLOBAL STATE ====================
let currentPanel = 1;
let selectedMonth = null;
let monthlyRecords = {};
let goals = {};
let charts = {};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    loadAllData();
    updateProgressTracker();
    
    // Progress tracker click events
    const steps = document.querySelectorAll('.progress-step');
    steps.forEach((step, index) => {
        step.addEventListener('click', () => {
            goToPanel(index + 1);
        });
    });
    
    // Scroll spy - update progress tracker based on visible panel
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateActivePanel();
                ticking = false;
            });
            ticking = true;
        }
    });
});

function updateActivePanel() {
    const panels = document.querySelectorAll('.workflow-panel');
    const scrollPosition = window.scrollY + 200; // offset for header
    
    panels.forEach((panel, index) => {
        const panelTop = panel.offsetTop;
        const panelBottom = panelTop + panel.offsetHeight;
        
        if (scrollPosition >= panelTop && scrollPosition < panelBottom) {
            if (currentPanel !== index + 1) {
                currentPanel = index + 1;
                updateProgressTracker();
            }
        }
    });
}

// ==================== DATA PERSISTENCE ====================
function loadAllData() {
    const savedRecords = localStorage.getItem('monthlyRecords');
    if (savedRecords) {
        monthlyRecords = JSON.parse(savedRecords);
    }
    
    const savedGoals = localStorage.getItem('goals');
    if (savedGoals) {
        goals = JSON.parse(savedGoals);
        loadGoalsToForm();
    }
    
    const geminiKey = localStorage.getItem('geminiApiKey');
    if (geminiKey) {
        document.getElementById('geminiApiKey').value = geminiKey;
    }
    
    const qwenKey = localStorage.getItem('qwenApiKey');
    if (qwenKey) {
        document.getElementById('qwenApiKey').value = qwenKey;
    }
}

function saveAllData() {
    localStorage.setItem('monthlyRecords', JSON.stringify(monthlyRecords));
    localStorage.setItem('goals', JSON.stringify(goals));
}

// ==================== PANEL NAVIGATION ====================
function goToPanel(panelNumber) {
    if (panelNumber < 1 || panelNumber > 5) return;
    
    currentPanel = panelNumber;
    
    const panel = document.getElementById(`panel${panelNumber}`);
    if (panel) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    updateProgressTracker();
    
    // Panel'e geçtiğinde gerekli güncellemeleri yap
    if (panelNumber === 2) {
        populateMetricsMonthSelector();
    } else if (panelNumber === 3) {
        updateGoalTracking();
    } else if (panelNumber === 5) {
        generateInvestorSummary();
    }
}

function updateProgressTracker() {
    const steps = document.querySelectorAll('.progress-step');
    const lines = document.querySelectorAll('.progress-line');
    
    steps.forEach((step, index) => {
        const stepNumber = index + 1;
        step.className = 'progress-step';
        
        if (stepNumber < currentPanel) {
            step.classList.add('completed');
        } else if (stepNumber === currentPanel) {
            step.classList.add('active');
        }
    });
    
    lines.forEach((line, index) => {
        if (index + 1 < currentPanel) {
            line.classList.add('active');
        } else {
            line.classList.remove('active');
        }
    });
}

// ==================== PANEL 1: MONTHLY DATA GENERATION ====================
function generateMonthlyInputs() {
    const startMonth = document.getElementById('startMonth').value;
    const endMonth = document.getElementById('endMonth').value;
    
    if (!startMonth || !endMonth) {
        alert('Lütfen başlangıç ve bitiş aylarını seçin!');
        return;
    }
    
    if (startMonth > endMonth) {
        alert('Başlangıç ayı bitiş ayından önce olmalıdır!');
        return;
    }
    
    const months = getMonthsBetween(startMonth, endMonth);
    
    const tabsContainer = document.getElementById('monthTabs');
    const formsContainer = document.getElementById('monthFormContainer');
    
    tabsContainer.innerHTML = '';
    formsContainer.innerHTML = '';
    
    months.forEach((month, index) => {
        // Ay tabı oluştur
        const tab = document.createElement('div');
        tab.className = 'month-tab';
        tab.textContent = formatMonthDisplay(month);
        tab.dataset.month = month;
        
        // Eğer bu ay için kayıt varsa, işaretle
        if (monthlyRecords[month]) {
            tab.classList.add('saved');
        }
        
        if (index === 0) {
            tab.classList.add('active');
            selectedMonth = month;
        }
        
        tab.addEventListener('click', () => selectMonth(month));
        tabsContainer.appendChild(tab);
        
        // Ay formu oluştur
        const form = createMonthForm(month, index === 0);
        formsContainer.appendChild(form);
    });
    
    document.querySelector('.monthly-data-section').style.display = 'block';
}

function getMonthsBetween(start, end) {
    const months = [];
    let current = new Date(start + '-01');
    const endDate = new Date(end + '-01');
    
    while (current <= endDate) {
        const year = current.getFullYear();
        const month = String(current.getMonth() + 1).padStart(2, '0');
        months.push(`${year}-${month}`);
        current.setMonth(current.getMonth() + 1);
    }
    
    return months;
}

function formatMonthDisplay(monthStr) {
    const [year, month] = monthStr.split('-');
    const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    return `${months[parseInt(month) - 1]} ${year}`;
}

function selectMonth(month) {
    selectedMonth = month;
    
    // Tab'ları güncelle
    document.querySelectorAll('.month-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.month === month) {
            tab.classList.add('active');
        }
    });
    
    // Formları güncelle
    document.querySelectorAll('.month-form').forEach(form => {
        form.classList.remove('active');
        if (form.dataset.month === month) {
            form.classList.add('active');
        }
    });
}

function createMonthForm(month, isActive) {
    const form = document.createElement('div');
    form.className = `month-form ${isActive ? 'active' : ''}`;
    form.dataset.month = month;
    
    // Eğer bu ay için kayıt varsa, verileri yükle
    const savedData = monthlyRecords[month] || {};
    
    form.innerHTML = `
        <div class="form-section">
            <h4>Döviz Kuru</h4>
            <div class="form-grid">
                <div class="input-group">
                    <label>USD/TRY Kuru</label>
                    <input type="number" id="${month}-usdtry" value="${savedData.usdtry || 34.50}" step="0.01">
                </div>
            </div>
        </div>
        
        <div class="form-section">
            <h4>Gelir Kalemleri</h4>
            
            <h5 style="margin: 16px 0 12px 0; color: #546E7A;">Paket 1</h5>
            <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
                <div class="input-group">
                    <label>Müşteri Sayısı</label>
                    <input type="number" id="${month}-package1Users" value="${savedData.package1Users || 10}" min="0">
                </div>
                <div class="input-group">
                    <label>Fiyat (₺)</label>
                    <input type="number" id="${month}-package1Price" value="${savedData.package1Price || 7}" min="0" step="0.01">
                </div>
            </div>
            
            <h5 style="margin: 16px 0 12px 0; color: #546E7A;">Paket 2</h5>
            <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
                <div class="input-group">
                    <label>Müşteri Sayısı</label>
                    <input type="number" id="${month}-package2Users" value="${savedData.package2Users || 7}" min="0">
                </div>
                <div class="input-group">
                    <label>Fiyat (₺)</label>
                    <input type="number" id="${month}-package2Price" value="${savedData.package2Price || 12}" min="0" step="0.01">
                </div>
            </div>
            
            <h5 style="margin: 16px 0 12px 0; color: #546E7A;">Paket 3</h5>
            <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
                <div class="input-group">
                    <label>Müşteri Sayısı</label>
                    <input type="number" id="${month}-package3Users" value="${savedData.package3Users || 6}" min="0">
                </div>
                <div class="input-group">
                    <label>Fiyat (₺)</label>
                    <input type="number" id="${month}-package3Price" value="${savedData.package3Price || 25}" min="0" step="0.01">
                </div>
            </div>
            
            <h5 style="margin: 16px 0 12px 0; color: #546E7A;">On-Premise Satışlar</h5>
            <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
                <div class="input-group">
                    <label>Müşteri Sayısı</label>
                    <input type="number" id="${month}-onpremiseUsers" value="${savedData.onpremiseUsers || 0}" min="0">
                </div>
                <div class="input-group">
                    <label>Fiyat (₺)</label>
                    <input type="number" id="${month}-onpremisePrice" value="${savedData.onpremisePrice || 0}" min="0" step="0.01">
                </div>
            </div>
            
            <h5 style="margin: 16px 0 12px 0; color: #546E7A;">Diğer Gelir Kalemleri</h5>
            <div class="form-grid">
                <div class="input-group">
                    <label>Yeni Müşteri Sayısı (Aylık)</label>
                    <input type="number" id="${month}-newUsers" value="${savedData.newUsers || 5}" min="0">
                </div>
                <div class="input-group">
                    <label>Ayrılan Müşteri Sayısı (Aylık)</label>
                    <input type="number" id="${month}-churnedUsers" value="${savedData.churnedUsers || 1}" min="0">
                </div>
                <div class="input-group">
                    <label>İlk Kurulum Ücretleri (₺)</label>
                    <input type="number" id="${month}-setupFees" value="${savedData.setupFees || 0}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Diğer Gelirler (₺)</label>
                    <input type="number" id="${month}-additionalRevenue" value="${savedData.additionalRevenue || 0}" min="0" step="0.01">
                </div>
            </div>
        </div>
        
        <div class="form-section">
            <h4>Gider Kalemleri (₺)</h4>
            <div class="form-grid">
                <div class="input-group">
                    <label>Maaşlar ve Personel Giderleri</label>
                    <input type="number" id="${month}-salaries" value="${savedData.salaries || 0}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Sunucu ve Hosting Maliyetleri</label>
                    <input type="number" id="${month}-serverCosts" value="${savedData.serverCosts || 0}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Pazarlama ve Reklam</label>
                    <input type="number" id="${month}-marketing" value="${savedData.marketing || 0}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Satış Giderleri</label>
                    <input type="number" id="${month}-salesCost" value="${savedData.salesCost || 0}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Yazılım ve Lisans Giderleri</label>
                    <input type="number" id="${month}-software" value="${savedData.software || 0}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Ofis ve İşletme Giderleri</label>
                    <input type="number" id="${month}-office" value="${savedData.office || 0}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Müşteri Desteği</label>
                    <input type="number" id="${month}-support" value="${savedData.support || 0}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Diğer Giderler</label>
                    <input type="number" id="${month}-otherExpenses" value="${savedData.otherExpenses || 0}" min="0" step="0.01">
                </div>
            </div>
        </div>
        
        <button class="btn-primary" onclick="saveMonthData('${month}')">
            ${savedData.package1Users ? 'Güncelle' : 'Kaydet'} - ${formatMonthDisplay(month)}
        </button>
    `;
    
    return form;
}

function saveMonthData(month) {
    const data = {
        // Döviz kuru
        usdtry: parseFloat(document.getElementById(`${month}-usdtry`).value) || 34.50,
        
        // Paketler
        package1Users: parseInt(document.getElementById(`${month}-package1Users`).value) || 0,
        package1Price: parseFloat(document.getElementById(`${month}-package1Price`).value) || 0,
        package2Users: parseInt(document.getElementById(`${month}-package2Users`).value) || 0,
        package2Price: parseFloat(document.getElementById(`${month}-package2Price`).value) || 0,
        package3Users: parseInt(document.getElementById(`${month}-package3Users`).value) || 0,
        package3Price: parseFloat(document.getElementById(`${month}-package3Price`).value) || 0,
        
        // On-Premise
        onpremiseUsers: parseInt(document.getElementById(`${month}-onpremiseUsers`).value) || 0,
        onpremisePrice: parseFloat(document.getElementById(`${month}-onpremisePrice`).value) || 0,
        
        // Müşteri hareketleri
        newUsers: parseInt(document.getElementById(`${month}-newUsers`).value) || 0,
        churnedUsers: parseInt(document.getElementById(`${month}-churnedUsers`).value) || 0,
        
        // Diğer gelirler
        setupFees: parseFloat(document.getElementById(`${month}-setupFees`).value) || 0,
        additionalRevenue: parseFloat(document.getElementById(`${month}-additionalRevenue`).value) || 0,
        
        // Giderler
        salaries: parseFloat(document.getElementById(`${month}-salaries`).value) || 0,
        serverCosts: parseFloat(document.getElementById(`${month}-serverCosts`).value) || 0,
        marketing: parseFloat(document.getElementById(`${month}-marketing`).value) || 0,
        salesCost: parseFloat(document.getElementById(`${month}-salesCost`).value) || 0,
        software: parseFloat(document.getElementById(`${month}-software`).value) || 0,
        office: parseFloat(document.getElementById(`${month}-office`).value) || 0,
        support: parseFloat(document.getElementById(`${month}-support`).value) || 0,
        otherExpenses: parseFloat(document.getElementById(`${month}-otherExpenses`).value) || 0
    };
    
    // Metrikleri hesapla
    data.metrics = calculateMetrics(data);
    
    monthlyRecords[month] = data;
    saveAllData();
    
    // Tab'ı güncelle
    const tab = document.querySelector(`.month-tab[data-month="${month}"]`);
    if (tab && !tab.classList.contains('saved')) {
        tab.classList.add('saved');
    }
    
    alert(`${formatMonthDisplay(month)} verileri kaydedildi!`);
}

function saveAllMonthlyData() {
    const tabs = document.querySelectorAll('.month-tab');
    let savedCount = 0;
    
    tabs.forEach(tab => {
        const month = tab.dataset.month;
        if (document.getElementById(`${month}-saasYillik`)) {
            saveMonthData(month);
            savedCount++;
        }
    });
    
    alert(`Toplam ${savedCount} ay verisi kaydedildi!`);
}

// ==================== METRICS CALCULATION ====================
function calculateMetrics(data) {
    // MRR (Monthly Recurring Revenue) - Paketlerden gelen gelir
    const mrr = (data.package1Users * data.package1Price) + 
                (data.package2Users * data.package2Price) + 
                (data.package3Users * data.package3Price) + 
                (data.onpremiseUsers * data.onpremisePrice);
    
    // Toplam müşteri sayısı
    const totalCustomers = data.package1Users + data.package2Users + data.package3Users + data.onpremiseUsers;
    
    // Toplam aylık gelir (MRR + diğer gelirler)
    const totalRevenue = mrr + data.setupFees + data.additionalRevenue;
    
    // ARR (Annual Recurring Revenue)
    const arr = mrr * 12;
    
    // Toplam giderler
    const totalExpenses = data.salaries + data.serverCosts + data.marketing + 
                          data.salesCost + data.software + data.office + 
                          data.support + data.otherExpenses;
    
    // Net kâr
    const netProfit = totalRevenue - totalExpenses;
    
    // Kâr marjı
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    
    // ARPU (Average Revenue Per User)
    const arpu = totalCustomers > 0 ? mrr / totalCustomers : 0;
    
    // Churn Rate (Müşteri Kayıp Oranı)
    const churnRate = totalCustomers > 0 ? (data.churnedUsers / totalCustomers) * 100 : 0;
    
    // Retention Rate
    const retentionRate = 100 - churnRate;
    
    // CAC (Customer Acquisition Cost)
    const cac = data.newUsers > 0 ? (data.marketing + data.salesCost) / data.newUsers : 0;
    
    // LTV (Lifetime Value)
    const avgCustomerLifetimeMonths = churnRate > 0 ? 100 / churnRate : 0;
    const ltv = arpu * avgCustomerLifetimeMonths;
    
    // LTV/CAC Oranı
    const ltvCacRatio = cac > 0 ? ltv / cac : 0;
    
    // Payback Period (ay cinsinden)
    const paybackPeriod = arpu > 0 ? cac / arpu : 0;
    
    // Başa baş noktası (break-even)
    let breakEvenMonths = 0;
    if (netProfit >= 0) {
        breakEvenMonths = 0;
    } else if (data.newUsers > 0 && totalCustomers > 0) {
        const monthlyNewRevenue = data.newUsers * arpu;
        if (monthlyNewRevenue > 0) {
            breakEvenMonths = Math.ceil(Math.abs(netProfit) / monthlyNewRevenue);
        }
    }
    
    // USD dönüşümleri
    const revenueUSD = totalRevenue / data.usdtry;
    const expensesUSD = totalExpenses / data.usdtry;
    const profitUSD = netProfit / data.usdtry;
    const mrrUSD = mrr / data.usdtry;
    const arrUSD = arr / data.usdtry;
    
    return {
        totalRevenue,
        totalExpenses,
        netProfit,
        profitMargin,
        mrr,
        arr,
        arpu,
        churnRate,
        retentionRate,
        cac,
        ltv,
        ltvCacRatio,
        paybackPeriod,
        breakEvenMonths,
        totalCustomers,
        endingCustomers: totalCustomers, // Şimdilik aynı
        revenueUSD,
        expensesUSD,
        profitUSD,
        mrrUSD,
        arrUSD
    };
}

// ==================== PANEL 2: METRICS DISPLAY ====================
function populateMetricsMonthSelector() {
    const select = document.getElementById('metricsMonthSelect');
    select.innerHTML = '<option value="">Ay seçin...</option>';
    
    Object.keys(monthlyRecords).sort().reverse().forEach(month => {
        const option = document.createElement('option');
        option.value = month;
        option.textContent = formatMonthDisplay(month);
        select.appendChild(option);
    });
    
    if (Object.keys(monthlyRecords).length > 0) {
        const latestMonth = Object.keys(monthlyRecords).sort().reverse()[0];
        select.value = latestMonth;
        displayMonthMetrics(latestMonth);
    }
}

function displayMonthMetrics(month) {
    if (!month) {
        month = document.getElementById('metricsMonthSelect').value;
    }
    
    if (!month || !monthlyRecords[month]) {
        document.getElementById('metricsDisplay').innerHTML = '<p>Bu ay için veri bulunamadı.</p>';
        return;
    }
    
    const data = monthlyRecords[month];
    const metrics = data.metrics;
    
    const html = `
        <div class="metrics-grid">
            <div class="metric-card">
                <h4>Toplam Gelir</h4>
                <div class="metric-value" data-currency="TRY">${formatCurrency(metrics.totalRevenue)}</div>
                <div class="metric-subvalue">$${formatNumber(metrics.revenueUSD)}</div>
            </div>
            
            <div class="metric-card">
                <h4>Net Kâr</h4>
                <div class="metric-value" data-currency="TRY">${formatCurrency(metrics.netProfit)}</div>
                <div class="metric-subvalue">$${formatNumber(metrics.profitUSD)}</div>
            </div>
            
            <div class="metric-card">
                <h4>MRR</h4>
                <div class="metric-value" data-currency="TRY">${formatCurrency(metrics.mrr)}</div>
                <div class="metric-subvalue">Aylık Yinelenen Gelir</div>
            </div>
            
            <div class="metric-card">
                <h4>ARR</h4>
                <div class="metric-value" data-currency="TRY">${formatCurrency(metrics.arr)}</div>
                <div class="metric-subvalue">Yıllık Yinelenen Gelir</div>
            </div>
            
            <div class="metric-card">
                <h4>Churn Rate</h4>
                <div class="metric-value">${formatNumber(metrics.churnRate)}%</div>
                <div class="metric-subvalue">Müşteri Kayıp Oranı</div>
            </div>
            
            <div class="metric-card">
                <h4>LTV/CAC Ratio</h4>
                <div class="metric-value">${formatNumber(metrics.ltvCacRatio)}</div>
                <div class="metric-subvalue">${metrics.ltvCacRatio >= 3 ? 'Sağlıklı' : 'İyileştirme Gerekli'}</div>
            </div>
        </div>
    `;
    
    document.getElementById('metricsDisplay').innerHTML = html;
    
    updateMetricsCharts();
}

function updateMetricsCharts() {
    const sortedMonths = Object.keys(monthlyRecords).sort();
    
    if (sortedMonths.length === 0) return;
    
    // Gelir Trend Chart
    const revenueData = {
        labels: sortedMonths.map(m => formatMonthDisplay(m)),
        datasets: [{
            label: 'Toplam Gelir (TRY)',
            data: sortedMonths.map(m => monthlyRecords[m].metrics.totalRevenue),
            borderColor: '#26A69A',
            backgroundColor: 'rgba(38, 166, 154, 0.1)',
            tension: 0.4,
            fill: true
        }, {
            label: 'MRR (TRY)',
            data: sortedMonths.map(m => monthlyRecords[m].metrics.mrr),
            borderColor: '#42A5F5',
            backgroundColor: 'rgba(66, 165, 245, 0.1)',
            tension: 0.4,
            fill: true
        }]
    };
    
    if (charts.revenueTrend) {
        charts.revenueTrend.destroy();
    }
    
    const revenueCtx = document.getElementById('revenueTrendChart');
    if (revenueCtx) {
        charts.revenueTrend = new Chart(revenueCtx, {
            type: 'line',
            data: revenueData,
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'top' },
                    title: { display: false }
                },
                scales: {
                    y: { 
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return formatCurrency(value);
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Gelir vs Gider Chart (son ay)
    const lastMonth = sortedMonths[sortedMonths.length - 1];
    const lastData = monthlyRecords[lastMonth];
    
    const revenueExpenseData = {
        labels: ['Gelir', 'Gider', 'Net Kâr'],
        datasets: [{
            data: [
                lastData.metrics.totalRevenue,
                lastData.metrics.totalExpenses,
                lastData.metrics.netProfit
            ],
            backgroundColor: ['#26A69A', '#EF5350', '#66BB6A']
        }]
    };
    
    if (charts.revenueExpense) {
        charts.revenueExpense.destroy();
    }
    
    const revenueExpenseCtx = document.getElementById('revenueExpenseChart');
    if (revenueExpenseCtx) {
        charts.revenueExpense = new Chart(revenueExpenseCtx, {
            type: 'doughnut',
            data: revenueExpenseData,
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom' },
                    title: {
                        display: true,
                        text: `${formatMonthDisplay(lastMonth)} - Gelir Dağılımı`
                    }
                }
            }
        });
    }
}

// ==================== PANEL 3: GOALS ====================
function saveGoals() {
    goals = {
        goalRevenue: parseFloat(document.getElementById('goalRevenue').value) || 0,
        goalCustomers: parseInt(document.getElementById('goalCustomers').value) || 0,
        goalARR: parseFloat(document.getElementById('goalARR').value) || 0,
        goalDate: document.getElementById('goalDate').value
    };
    
    saveAllData();
    alert('Hedefler kaydedildi!');
    updateGoalTracking();
}

function loadGoalsToForm() {
    if (goals.goalRevenue) document.getElementById('goalRevenue').value = goals.goalRevenue;
    if (goals.goalCustomers) document.getElementById('goalCustomers').value = goals.goalCustomers;
    if (goals.goalARR) document.getElementById('goalARR').value = goals.goalARR;
    if (goals.goalDate) document.getElementById('goalDate').value = goals.goalDate;
}

function updateGoalTracking() {
    if (!goals.goalRevenue && !goals.goalCustomers && !goals.goalARR) {
        document.getElementById('goalsTracking').innerHTML = '<p>Henüz hedef belirlenmedi.</p>';
        return;
    }
    
    const sortedMonths = Object.keys(monthlyRecords).sort();
    if (sortedMonths.length === 0) {
        document.getElementById('goalsTracking').innerHTML = '<p>Henüz aylık veri girilmedi.</p>';
        return;
    }
    
    // Son ayın verisini al
    const lastMonth = sortedMonths[sortedMonths.length - 1];
    const lastData = monthlyRecords[lastMonth];
    const metrics = lastData.metrics;
    
    // Mevcut durumu hesapla
    const currentRevenue = metrics.totalRevenue;
    const currentCustomers = metrics.endingCustomers;
    const currentARR = metrics.arr;
    
    // İlerleme yüzdelerini hesapla
    const revenueProgress = goals.goalRevenue > 0 ? (currentRevenue / goals.goalRevenue) * 100 : 0;
    const customersProgress = goals.goalCustomers > 0 ? (currentCustomers / goals.goalCustomers) * 100 : 0;
    const arrProgress = goals.goalARR > 0 ? (currentARR / goals.goalARR) * 100 : 0;
    
    let html = '';
    
    if (goals.goalRevenue > 0) {
        html += createGoalProgressHTML('Gelir Hedefi', currentRevenue, goals.goalRevenue, revenueProgress, 'TRY');
    }
    
    if (goals.goalCustomers > 0) {
        html += createGoalProgressHTML('Müşteri Sayısı Hedefi', currentCustomers, goals.goalCustomers, customersProgress, '');
    }
    
    if (goals.goalARR > 0) {
        html += createGoalProgressHTML('ARR Hedefi', currentARR, goals.goalARR, arrProgress, 'TRY');
    }
    
    document.getElementById('goalsTracking').innerHTML = html;
}

function createGoalProgressHTML(title, current, target, percentage, currency) {
    const clampedPercentage = Math.min(percentage, 100);
    const formattedCurrent = currency === 'TRY' ? formatCurrency(current) : formatNumber(current);
    const formattedTarget = currency === 'TRY' ? formatCurrency(target) : formatNumber(target);
    
    return `
        <div class="goal-progress">
            <h4>${title}</h4>
            <div class="progress-bar-container">
                <div class="progress-bar-fill" style="width: ${clampedPercentage}%">
                    ${clampedPercentage.toFixed(1)}%
                </div>
            </div>
            <div class="goal-stats">
                <span>Mevcut: ${formattedCurrent}</span>
                <span>Hedef: ${formattedTarget}</span>
                <span>Kalan: ${currency === 'TRY' ? formatCurrency(target - current) : formatNumber(target - current)}</span>
            </div>
        </div>
    `;
}

// ==================== PANEL 4: AI ANALYSIS ====================
function toggleApiFields() {
    const provider = document.getElementById('aiProvider').value;
    const geminiField = document.getElementById('geminiApiKey').parentElement;
    const qwenField = document.getElementById('qwenApiKey').parentElement;
    
    if (provider === 'gemini') {
        geminiField.style.display = 'flex';
        qwenField.style.display = 'none';
    } else {
        geminiField.style.display = 'none';
        qwenField.style.display = 'flex';
    }
}

async function performAIAnalysis() {
    const provider = document.getElementById('aiProvider').value;
    const apiKey = provider === 'gemini' 
        ? document.getElementById('geminiApiKey').value 
        : document.getElementById('qwenApiKey').value;
    
    if (!apiKey) {
        alert('Lütfen API anahtarınızı girin!');
        return;
    }
    
    // API anahtarını kaydet
    localStorage.setItem(provider === 'gemini' ? 'geminiApiKey' : 'qwenApiKey', apiKey);
    
    if (Object.keys(monthlyRecords).length === 0) {
        alert('Lütfen önce aylık verileri girin!');
        return;
    }
    
    // Loading göster
    document.getElementById('loadingSpinner').style.display = 'block';
    document.getElementById('aiResponse').innerHTML = '';
    
    // Analiz için veri hazırla
    const analysisData = prepareAnalysisData();
    
    try {
        let response;
        if (provider === 'gemini') {
            response = await analyzeWithGemini(apiKey, analysisData);
        } else {
            response = await analyzeWithQwen(apiKey, analysisData);
        }
        
        document.getElementById('aiResponse').innerHTML = formatAIResponse(response);
    } catch (error) {
        document.getElementById('aiResponse').innerHTML = `
            <div style="color: #EF5350; padding: 20px; background: #FFEBEE; border-radius: 8px;">
                <h4>❌ Hata Oluştu</h4>
                <p>${error.message}</p>
            </div>
        `;
    } finally {
        document.getElementById('loadingSpinner').style.display = 'none';
    }
}

function prepareAnalysisData() {
    const sortedMonths = Object.keys(monthlyRecords).sort();
    const summary = {
        totalMonths: sortedMonths.length,
        months: []
    };
    
    sortedMonths.forEach(month => {
        const data = monthlyRecords[month];
        summary.months.push({
            month: formatMonthDisplay(month),
            revenue: data.metrics.totalRevenue,
            expenses: data.metrics.totalExpenses,
            profit: data.metrics.netProfit,
            mrr: data.metrics.mrr,
            arr: data.metrics.arr,
            customers: data.metrics.endingCustomers,
            churnRate: data.metrics.churnRate,
            ltvCacRatio: data.metrics.ltvCacRatio
        });
    });
    
    // Ortalama ve toplam hesapla
    const totals = summary.months.reduce((acc, m) => ({
        revenue: acc.revenue + m.revenue,
        profit: acc.profit + m.profit,
        expenses: acc.expenses + m.expenses
    }), { revenue: 0, profit: 0, expenses: 0 });
    
    summary.averageRevenue = totals.revenue / summary.totalMonths;
    summary.averageProfit = totals.profit / summary.totalMonths;
    summary.totalRevenue = totals.revenue;
    summary.totalProfit = totals.profit;
    
    // Son ay verileri
    const lastMonth = summary.months[summary.months.length - 1];
    summary.currentMRR = lastMonth.mrr;
    summary.currentARR = lastMonth.arr;
    summary.currentCustomers = lastMonth.customers;
    
    return summary;
}

async function analyzeWithGemini(apiKey, data) {
    const prompt = `Sen bir SaaS finansal danışmanısın. Aşağıdaki SaaS şirketinin ${data.totalMonths} aylık verilerini analiz et ve yatırımcı için kapsamlı bir değerlendirme yap:

${JSON.stringify(data, null, 2)}

Lütfen aşağıdaki başlıklar altında analiz yap:
1. Gelir Trendleri ve Büyüme Analizi
2. Kar Marjı ve Maliyet Optimizasyonu Önerileri
3. Müşteri Metrikleri (Churn, LTV/CAC) Değerlendirmesi
4. Güçlü Yönler ve Riskler
5. Yatırım Potansiyeli (1-10 arası puan)
6. Önümüzdeki 12 Ay İçin Stratejik Öneriler

Profesyonel, Türkçe ve detaylı bir analiz sun.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }]
        })
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'API hatası oluştu');
    }
    
    const result = await response.json();
    return result.candidates[0].content.parts[0].text;
}

async function analyzeWithQwen(apiKey, data) {
    const prompt = `Sen bir SaaS finansal danışmanısın. Aşağıdaki SaaS şirketinin ${data.totalMonths} aylık verilerini analiz et ve yatırımcı için kapsamlı bir değerlendirme yap:

${JSON.stringify(data, null, 2)}

Lütfen aşağıdaki başlıklar altında analiz yap:
1. Gelir Trendleri ve Büyüme Analizi
2. Kar Marjı ve Maliyet Optimizasyonu Önerileri
3. Müşteri Metrikleri (Churn, LTV/CAC) Değerlendirmesi
4. Güçlü Yönler ve Riskler
5. Yatırım Potansiyeli (1-10 arası puan)
6. Önümüzdeki 12 Ay İçin Stratejik Öneriler

Profesyonel, Türkçe ve detaylı bir analiz sun.`;

    const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'qwen-plus',
            messages: [{
                role: 'user',
                content: prompt
            }]
        })
    });
    
    if (!response.ok) {
        throw new Error('Qwen API hatası oluştu');
    }
    
    const result = await response.json();
    return result.choices[0].message.content;
}

function formatAIResponse(text) {
    // Markdown-like formatlamayı HTML'e çevir
    let formatted = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>');
    
    // Başlıkları bul ve formatla
    formatted = formatted.replace(/^(\d+)\.\s+(.+?)(<br>|<\/p>)/gm, '<h4>$1. $2</h4>');
    
    return `<div style="line-height: 1.8;">${formatted}</div>`;
}

// ==================== PANEL 5: INVESTOR SUMMARY ====================
function generateInvestorSummary() {
    if (Object.keys(monthlyRecords).length === 0) {
        document.getElementById('investorSummary').innerHTML = '<p>Henüz veri bulunmuyor. Lütfen önce aylık verileri girin.</p>';
        return;
    }
    
    const sortedMonths = Object.keys(monthlyRecords).sort();
    const firstMonth = sortedMonths[0];
    const lastMonth = sortedMonths[sortedMonths.length - 1];
    
    const firstData = monthlyRecords[firstMonth];
    const lastData = monthlyRecords[lastMonth];
    
    // Toplam hesaplamalar
    const totalRevenue = sortedMonths.reduce((sum, month) => sum + monthlyRecords[month].metrics.totalRevenue, 0);
    const totalProfit = sortedMonths.reduce((sum, month) => sum + monthlyRecords[month].metrics.netProfit, 0);
    const avgMRR = sortedMonths.reduce((sum, month) => sum + monthlyRecords[month].metrics.mrr, 0) / sortedMonths.length;
    
    // Büyüme oranları
    const revenueGrowth = ((lastData.metrics.totalRevenue - firstData.metrics.totalRevenue) / firstData.metrics.totalRevenue) * 100;
    const customerGrowth = ((lastData.metrics.totalCustomers - firstData.metrics.totalCustomers) / firstData.metrics.totalCustomers) * 100;
    const mrrGrowth = ((lastData.metrics.mrr - firstData.metrics.mrr) / firstData.metrics.mrr) * 100;
    
    // Ortalama metrikler
    const avgChurn = sortedMonths.reduce((sum, month) => sum + monthlyRecords[month].metrics.churnRate, 0) / sortedMonths.length;
    const avgLtvCac = sortedMonths.reduce((sum, month) => sum + monthlyRecords[month].metrics.ltvCacRatio, 0) / sortedMonths.length;
    const avgRetention = 100 - avgChurn;
    const avgCAC = sortedMonths.reduce((sum, month) => sum + monthlyRecords[month].metrics.cac, 0) / sortedMonths.length;
    const avgLTV = sortedMonths.reduce((sum, month) => sum + monthlyRecords[month].metrics.ltv, 0) / sortedMonths.length;
    
    // Başa baş analizi (kaç ayda kar etmeye başladı)
    let breakEvenMonth = null;
    let cumulativeProfit = 0;
    sortedMonths.forEach((month, index) => {
        cumulativeProfit += monthlyRecords[month].metrics.netProfit;
        if (cumulativeProfit > 0 && !breakEvenMonth) {
            breakEvenMonth = index + 1;
        }
    });
    
    const html = `
        <div class="summary-section executive-summary">
            <h3>EXECUTIVE SUMMARY</h3>
            <p class="summary-intro">Bu rapor, ${sortedMonths.length} aylık performans verilerine dayalı kapsamlı bir finansal analiz sunmaktadır.</p>
            <div class="summary-stats">
                <div class="stat-box">
                    <div class="label">Analiz Dönemi</div>
                    <div class="value">${sortedMonths.length}</div>
                    <div class="subvalue">Ay</div>
                </div>
                <div class="stat-box">
                    <div class="label">Toplam Gelir</div>
                    <div class="value">${formatCurrency(totalRevenue)}</div>
                    <div class="subvalue">$${formatNumber(totalRevenue / lastData.usdtry)}</div>
                </div>
                <div class="stat-box">
                    <div class="label">Toplam Net Kâr</div>
                    <div class="value">${formatCurrency(totalProfit)}</div>
                    <div class="subvalue">${totalProfit > 0 ? 'Pozitif' : 'Negatif'}</div>
                </div>
                <div class="stat-box">
                    <div class="label">Ortalama MRR</div>
                    <div class="value">${formatCurrency(avgMRR)}</div>
                    <div class="subvalue">Aylık Yinelenen</div>
                </div>
            </div>
        </div>
        
        <div class="summary-section">
            <h3>FINANCIAL HIGHLIGHTS</h3>
            <div class="highlight-row">
                <div class="highlight-item">
                    <span class="highlight-label">Toplam Gelir</span>
                    <span class="highlight-value">${formatCurrency(totalRevenue)}</span>
                    <span class="highlight-sub">$${formatNumber(totalRevenue / lastData.usdtry)}</span>
                </div>
                <div class="highlight-item">
                    <span class="highlight-label">Net Kâr</span>
                    <span class="highlight-value" style="color: ${totalProfit > 0 ? '#2E7D32' : '#C62828'}">${formatCurrency(totalProfit)}</span>
                    <span class="highlight-sub">Kar Marjı: ${formatNumber((totalProfit / totalRevenue) * 100)}%</span>
                </div>
                <div class="highlight-item">
                    <span class="highlight-label">Mevcut ARR</span>
                    <span class="highlight-value">${formatCurrency(lastData.metrics.arr)}</span>
                    <span class="highlight-sub">MRR: ${formatCurrency(avgMRR)}</span>
                </div>
            </div>
        </div>
        
        <div class="summary-section">
            <h3>GROWTH METRICS</h3>
            <div class="summary-stats">
                <div class="stat-box">
                    <div class="label">Gelir Büyümesi</div>
                    <div class="value">${formatNumber(revenueGrowth)}%</div>
                    <div class="subvalue">${formatMonthDisplay(firstMonth)} → ${formatMonthDisplay(lastMonth)}</div>
                </div>
                <div class="stat-box">
                    <div class="label">Müşteri Büyümesi</div>
                    <div class="value">${formatNumber(customerGrowth)}%</div>
                    <div class="subvalue">${firstData.metrics.totalCustomers} → ${lastData.metrics.totalCustomers} müşteri</div>
                </div>
                <div class="stat-box">
                    <div class="label">MRR Büyümesi</div>
                    <div class="value">${formatNumber(mrrGrowth)}%</div>
                    <div class="subvalue">Aylık bazda</div>
                </div>
                <div class="stat-box">
                    <div class="label">Mevcut ARR</div>
                    <div class="value">${formatCurrency(lastData.metrics.arr)}</div>
                    <div class="subvalue">$${formatNumber(lastData.metrics.arr / lastData.usdtry)}</div>
                </div>
            </div>
        </div>
        
        <div class="summary-section">
            <h3>UNIT ECONOMICS & HEALTH METRICS</h3>
            <div class="summary-stats">
                <div class="stat-box">
                    <div class="label">Ortalama Churn Rate</div>
                    <div class="value">${formatNumber(avgChurn)}%</div>
                    <div class="subvalue">${avgChurn < 5 ? 'Mükemmel' : avgChurn < 10 ? 'İyi' : 'İyileştirme Gerekli'}</div>
                </div>
                <div class="stat-box">
                    <div class="label">Retention Rate</div>
                    <div class="value">${formatNumber(avgRetention)}%</div>
                    <div class="subvalue">Müşteri elde tutma</div>
                </div>
                <div class="stat-box">
                    <div class="label">Ortalama CAC</div>
                    <div class="value">${formatCurrency(avgCAC)}</div>
                    <div class="subvalue">Müşteri edinme maliyeti</div>
                </div>
                <div class="stat-box">
                    <div class="label">Ortalama LTV</div>
                    <div class="value">${formatCurrency(avgLTV)}</div>
                    <div class="subvalue">Müşteri yaşam boyu değeri</div>
                </div>
                <div class="stat-box">
                    <div class="label">Ortalama LTV/CAC</div>
                    <div class="value">${formatNumber(avgLtvCac)}</div>
                    <div class="subvalue">${avgLtvCac >= 3 ? 'Sağlıklı Oran' : 'Optimizasyon Gerekli'}</div>
                </div>
                <div class="stat-box">
                    <div class="label">Kar Marjı</div>
                    <div class="value">${formatNumber((totalProfit / totalRevenue) * 100)}%</div>
                    <div class="subvalue">${(totalProfit / totalRevenue) > 0.2 ? 'Sağlıklı Marj' : 'İyileştirme Gerekli'}</div>
                </div>
                <div class="stat-box">
                    <div class="label">ARPU</div>
                    <div class="value">${formatCurrency(lastData.metrics.arpu)}</div>
                    <div class="subvalue">Müşteri başı gelir</div>
                </div>
                <div class="stat-box">
                    <div class="label">Başa Baş Noktası</div>
                    <div class="value">${breakEvenMonth ? breakEvenMonth + ' ay' : 'Henüz ulaşılmadı'}</div>
                    <div class="subvalue">${breakEvenMonth ? 'Karlı Operasyon' : 'Break-even Bekleniyor'}</div>
                </div>
            </div>
        </div>
        
        <div class="summary-section">
            <h3>REVENUE BREAKDOWN</h3>
            <div class="summary-stats">
                <div class="stat-box">
                    <div class="label">Paket 1 Geliri</div>
                    <div class="value">${formatCurrency(sortedMonths.reduce((sum, m) => sum + (monthlyRecords[m].package1Users * monthlyRecords[m].package1Price), 0))}</div>
                    <div class="subvalue">${formatNumber((sortedMonths.reduce((sum, m) => sum + (monthlyRecords[m].package1Users * monthlyRecords[m].package1Price), 0) / totalRevenue) * 100)}% Toplam Gelir</div>
                </div>
                <div class="stat-box">
                    <div class="label">Paket 2 Geliri</div>
                    <div class="value">${formatCurrency(sortedMonths.reduce((sum, m) => sum + (monthlyRecords[m].package2Users * monthlyRecords[m].package2Price), 0))}</div>
                    <div class="subvalue">${formatNumber((sortedMonths.reduce((sum, m) => sum + (monthlyRecords[m].package2Users * monthlyRecords[m].package2Price), 0) / totalRevenue) * 100)}% Toplam Gelir</div>
                </div>
                <div class="stat-box">
                    <div class="label">Paket 3 Geliri</div>
                    <div class="value">${formatCurrency(sortedMonths.reduce((sum, m) => sum + (monthlyRecords[m].package3Users * monthlyRecords[m].package3Price), 0))}</div>
                    <div class="subvalue">${formatNumber((sortedMonths.reduce((sum, m) => sum + (monthlyRecords[m].package3Users * monthlyRecords[m].package3Price), 0) / totalRevenue) * 100)}% Toplam Gelir</div>
                </div>
                <div class="stat-box">
                    <div class="label">On-Premise Geliri</div>
                    <div class="value">${formatCurrency(sortedMonths.reduce((sum, m) => sum + (monthlyRecords[m].onpremiseUsers * monthlyRecords[m].onpremisePrice), 0))}</div>
                    <div class="subvalue">${formatNumber((sortedMonths.reduce((sum, m) => sum + (monthlyRecords[m].onpremiseUsers * monthlyRecords[m].onpremisePrice), 0) / totalRevenue) * 100)}% Toplam Gelir</div>
                </div>
            </div>
        </div>
        
        <div class="summary-section">
            <h3>EXPENSE ANALYSIS</h3>
            <div class="summary-stats">
                <div class="stat-box">
                    <div class="label">Personel Maliyeti</div>
                    <div class="value">${formatCurrency(sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].salaries, 0))}</div>
                    <div class="subvalue">${formatNumber((sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].salaries, 0) / sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].metrics.totalExpenses, 0)) * 100)}% Gider</div>
                </div>
                <div class="stat-box">
                    <div class="label">Altyapı & Teknoloji</div>
                    <div class="value">${formatCurrency(sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].serverCosts + monthlyRecords[m].software, 0))}</div>
                    <div class="subvalue">${formatNumber((sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].serverCosts + monthlyRecords[m].software, 0) / sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].metrics.totalExpenses, 0)) * 100)}% Gider</div>
                </div>
                <div class="stat-box">
                    <div class="label">Pazarlama & Satış</div>
                    <div class="value">${formatCurrency(sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].marketing + monthlyRecords[m].salesCost, 0))}</div>
                    <div class="subvalue">${formatNumber((sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].marketing + monthlyRecords[m].salesCost, 0) / sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].metrics.totalExpenses, 0)) * 100)}% Gider</div>
                </div>
                <div class="stat-box">
                    <div class="label">Operasyonel Gider</div>
                    <div class="value">${formatCurrency(sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].office + monthlyRecords[m].support + monthlyRecords[m].otherExpenses, 0))}</div>
                    <div class="subvalue">${formatNumber((sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].office + monthlyRecords[m].support + monthlyRecords[m].otherExpenses, 0) / sortedMonths.reduce((sum, m) => sum + monthlyRecords[m].metrics.totalExpenses, 0)) * 100)}% Gider</div>
                </div>
            </div>
        </div>
        
        <div class="summary-section investment-thesis">
            <h3>INVESTMENT THESIS</h3>
            <div class="thesis-grid">
                <div class="thesis-item ${revenueGrowth > 20 ? 'positive' : ''}">
                    <h4>Güçlü Büyüme Momentumu</h4>
                    <p>Son ${sortedMonths.length} ayda ${formatNumber(revenueGrowth)}% gelir artışı. Sürdürülebilir büyüme trendi gözlemleniyor.</p>
                </div>
                <div class="thesis-item ${avgLtvCac >= 3 ? 'positive' : 'warning'}">
                    <h4>Sağlıklı Unit Economics</h4>
                    <p>LTV/CAC oranı ${formatNumber(avgLtvCac)}x seviyesinde. Müşteri kazanım maliyetleri sürdürülebilir.</p>
                </div>
                <div class="thesis-item ${avgChurn < 10 ? 'positive' : 'warning'}">
                    <h4>Düşük Churn Oranı</h4>
                    <p>Ortalama ${formatNumber(avgChurn)}% churn rate, müşteri memnuniyeti ve ürün-pazar uyumu göstergesi.</p>
                </div>
                <div class="thesis-item ${totalProfit > 0 ? 'positive' : 'warning'}">
                    <h4>Karlılık Profili</h4>
                    <p>${formatNumber((totalProfit / totalRevenue) * 100)}% net kar marjı ile ${totalProfit > 0 ? 'karlı operasyon' : 'başa baş noktasına yaklaşım'}.</p>
                </div>
            </div>
        </div>
        
        <div class="summary-section key-risks">
            <h3>KEY CONSIDERATIONS</h3>
            <div class="risk-list">
                ${avgChurn > 10 ? '<div class="risk-item warning"><strong>Müşteri Elde Tutma:</strong> Churn oranının optimize edilmesi için stratejik müşteri başarı programı önerilir.</div>' : ''}
                ${avgLtvCac < 3 ? '<div class="risk-item warning"><strong>Unit Economics:</strong> LTV/CAC dengesinin iyileştirilmesi nakit akışını optimize edecektir.</div>' : ''}
                ${mrrGrowth < 10 ? '<div class="risk-item warning"><strong>Büyüme İvmesi:</strong> Satış ve pazarlama yatırımlarının artırılması daha hızlı ölçeklenmye olanak sağlayacaktır.</div>' : ''}
                ${!breakEvenMonth ? '<div class="risk-item warning"><strong>Profitabilite:</strong> Operasyonel verimlilik artırılarak başa baş noktasına ulaşılması önceliklendirilmelidir.</div>' : ''}
                ${avgCAC > avgLTV ? '<div class="risk-item critical"><strong>Kritik Uyarı:</strong> CAC > LTV durumu acil fiyatlandırma veya maliyet optimizasyonu gerektirir.</div>' : ''}
                ${revenueGrowth > 20 && avgChurn < 10 && avgLtvCac >= 3 && totalProfit > 0 ? '<div class="risk-item positive"><strong>Güçlü Pozisyon:</strong> Tüm temel metrikler sağlıklı seviyede, yüksek ölçekleme potansiyeli mevcut.</div>' : ''}
            </div>
        </div>
    `;
    
    document.getElementById('investorSummary').innerHTML = html;
}

function exportInvestorDeck() {
    alert('PDF export özelliği yakında eklenecek!');
    // TODO: jsPDF veya benzeri kütüphane ile PDF oluşturma
}

// ==================== UTILITY FUNCTIONS ====================
function formatCurrency(value) {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
}

function formatNumber(value) {
    return new Intl.NumberFormat('tr-TR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(value);
}
