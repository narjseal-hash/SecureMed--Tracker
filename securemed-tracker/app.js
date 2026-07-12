/* ==========================================================================
   SecureMed Tracker App Logic - Translated to Arabic with Dynamic Reports
   ========================================================================== */

// 1. Initial Mock Database State (Arabic Values)
let medicineDatabase = {
    "INS-2026-09": {
        name: "أنسولين جلارجين (Insulin)",
        batchId: "INS-2026-09",
        tempRange: "2.0 - 8.0",
        tempMin: 2.0,
        tempMax: 8.0,
        expiry: "2027-12-31",
        status: "VERIFIED", // VERIFIED, WARN, DANGER
        isRecalled: false,
        scanHistory: [
            { time: "2026-07-12 10:30", location: "مستودع المصنع المركزي", temp: 4.5 },
            { time: "2026-07-12 12:15", location: "مركز التوزيع المبرد الرئيسي", temp: 5.2 },
            { time: "2026-07-12 14:00", location: "صيدلية الجيزة الفرع الرابع", temp: 4.8 }
        ],
        thermalLog: [4.5, 5.2, 4.8, 5.0, 4.9, 5.3, 4.7], // Temperature readings
        scanCount: 1,
        firstScanDetails: { time: "2026-07-12 14:50", location: "فحص المستهلك (الجيزة)" },
        efficacy: 100 // Efficacy percentage
    },
    "AMX-2026-11": {
        name: "أموكسيسيلين 500 ملغ (Amoxicillin)",
        batchId: "AMX-2026-11",
        tempRange: "15.0 - 25.0",
        tempMin: 15.0,
        tempMax: 25.0,
        expiry: "2027-06-15",
        status: "VERIFIED",
        isRecalled: false,
        scanHistory: [
            { time: "2026-07-11 08:00", location: "مصنع الأدوية المتطور", temp: 20.2 },
            { time: "2026-07-11 16:45", location: "مخازن التوزيع الرئيسية", temp: 21.5 }
        ],
        thermalLog: [20.2, 21.5, 20.8, 22.1, 19.8],
        scanCount: 1,
        firstScanDetails: { time: "2026-07-12 11:30", location: "فحص المستهلك (القاهرة)" },
        efficacy: 100
    },
    "ASP-2026-04": {
        name: "أسبرين 81 ملغ (Aspirin)",
        batchId: "ASP-2026-04",
        tempRange: "15.0 - 30.0",
        tempMin: 15.0,
        tempMax: 30.0,
        expiry: "2028-02-28",
        status: "VERIFIED",
        isRecalled: false,
        scanHistory: [
            { time: "2026-07-10 09:30", location: "معامل أسبن للتصنيع", temp: 22.0 },
            { time: "2026-07-10 14:00", location: "شحن ميد-إكسبريس السريع", temp: 24.5 },
            { time: "2026-07-11 11:00", location: "صيدلية وسط المدينة الكبرى", temp: 23.2 }
        ],
        thermalLog: [22.0, 24.5, 23.2, 22.8],
        scanCount: 1,
        firstScanDetails: { time: "2026-07-12 09:15", location: "فحص المستهلك (الإسكندرية)" },
        efficacy: 100
    }
};

let scanCounter = 142; // System metrics: verified scans

// 2. DOM Elements
const batchesTableBody = document.getElementById("batches-table-body");
const demoQrSelect = document.getElementById("demo-qr-select");
const btnScan = document.getElementById("btn-scan");
const screenScanner = document.getElementById("screen-scanner");
const screenReport = document.getElementById("screen-report");
const reportDetails = document.getElementById("report-details");
const btnBackToScanner = document.getElementById("btn-back-to-scanner");
const simulatedQr = document.getElementById("simulated-qr");
const scannerFrame = document.querySelector(".scanner-frame");

// Metrics
const metricActiveBatches = document.getElementById("metric-active-batches");
const metricAlerts = document.getElementById("metric-alerts");
const metricVerifiedScans = document.getElementById("metric-verified-scans");

// New Batch Form
const newBatchForm = document.getElementById("new-batch-form");

// Toast Notification
const systemToast = document.getElementById("system-toast");
const toastIcon = document.getElementById("toast-icon");
const toastTitle = document.getElementById("toast-title");
const toastDesc = document.getElementById("toast-desc");

// 3. Helper Functions

// Toast Trigger
function showToast(title, desc, type = "info") {
    toastTitle.innerText = title;
    toastDesc.innerText = desc;
    
    // Remove previous classes
    systemToast.className = "toast";
    
    if (type === "error") {
        systemToast.classList.add("toast-error");
        toastIcon.className = "fa-solid fa-triangle-exclamation";
    } else if (type === "warning") {
        systemToast.classList.add("toast-warning");
        toastIcon.className = "fa-solid fa-circle-exclamation";
    } else {
        toastIcon.className = "fa-solid fa-circle-info";
    }
    
    systemToast.classList.add("show");
    
    setTimeout(() => {
        systemToast.classList.remove("show");
    }, 4000);
}

// Update Dashboard Statistics
function updateMetrics() {
    const batches = Object.values(medicineDatabase);
    metricActiveBatches.innerText = batches.length;
    
    const alerts = batches.filter(b => b.isRecalled || b.status === "DANGER" || b.status === "WARN").length;
    metricAlerts.innerText = alerts;
    
    metricVerifiedScans.innerText = scanCounter;
}

// Render Active Batches Table
function renderBatchesTable() {
    batchesTableBody.innerHTML = "";
    Object.values(medicineDatabase).forEach(med => {
        let statusHtml = "";
        if (med.isRecalled) {
            statusHtml = `<span class="status-pill status-danger"><i class="fa-solid fa-ban"></i> تم سحبه</span>`;
        } else if (med.status === "DANGER") {
            statusHtml = `<span class="status-pill status-danger"><i class="fa-solid fa-triangle-exclamation"></i> تلف حراري</span>`;
        } else if (med.status === "WARN") {
            statusHtml = `<span class="status-pill status-warning"><i class="fa-solid fa-circle-exclamation"></i> كود مكرر</span>`;
        } else {
            statusHtml = `<span class="status-pill status-verified"><i class="fa-solid fa-circle-check"></i> موثق وآمن</span>`;
        }

        const row = document.createElement("tr");
        row.innerHTML = `
            <td><strong>${med.name}</strong></td>
            <td><code>${med.batchId}</code></td>
            <td>${med.tempRange}°م</td>
            <td>${statusHtml}</td>
        `;
        batchesTableBody.appendChild(row);
    });
}

// Update Scan Dropdown Options
function updateScanDropdown() {
    // Save current selection
    const currentVal = demoQrSelect.value;
    
    // Clear list, keep placeholder
    demoQrSelect.innerHTML = `<option value="">-- اختر العبوة --</option>`;
    
    Object.values(medicineDatabase).forEach(med => {
        const option = document.createElement("option");
        option.value = med.batchId;
        option.innerText = `${med.name} (تشغيلة: ${med.batchId})`;
        demoQrSelect.appendChild(option);
    });

    if (currentVal && medicineDatabase[currentVal]) {
        demoQrSelect.value = currentVal;
    }
}

// Generate SVG Line Chart for Thermal Logs
function generateThermalChartSvg(thermalLog, minTemp, maxTemp) {
    const width = 240;
    const height = 70;
    const padding = 10;
    
    // Find min and max points in logs to scale nicely
    let allPoints = [...thermalLog, minTemp - 2, maxTemp + 2];
    const dataMin = Math.min(...allPoints);
    const dataMax = Math.max(...allPoints);
    const dataRange = dataMax - dataMin || 1;

    // Helper to map data values to SVG coordinates
    const getX = (index) => padding + (index / (thermalLog.length - 1)) * (width - 2 * padding);
    const getY = (value) => height - (padding + ((value - dataMin) / dataRange) * (height - 2 * padding));

    // Generate path points (adjust for RTL SVG layout: render correctly)
    let pathD = `M ${getX(0)} ${getY(thermalLog[0])}`;
    for (let i = 1; i < thermalLog.length; i++) {
        pathD += ` L ${getX(i)} ${getY(thermalLog[i])}`;
    }

    // Min/Max limit lines in SVG coordinates
    const minLineY = getY(minTemp);
    const maxLineY = getY(maxTemp);

    // Is there any breach?
    const hasBreach = thermalLog.some(temp => temp < minTemp || temp > maxTemp);
    const chartClass = hasBreach ? "thermal-chart-line danger" : "thermal-chart-line";

    return `
        <svg viewBox="0 0 ${width} ${height}" class="thermal-chart-svg" style="width:100%; height:100%;">
            <!-- Grid Lines -->
            <line x1="0" y1="${height/2}" x2="${width}" y2="${height/2}" class="thermal-grid-line" />
            
            <!-- Temperature Limit Guides -->
            <line x1="0" y1="${maxLineY}" x2="${width}" y2="${maxLineY}" class="thermal-limit-line" />
            <line x1="0" y1="${minLineY}" x2="${width}" y2="${minLineY}" class="thermal-limit-line" />
            
            <!-- Limit Labels (shifted for RTL readable text) -->
            <text x="${width - 70}" y="${maxLineY - 3}" fill="#ef4444" font-size="6" font-weight="600">الحد الأعلى (${maxTemp}°م)</text>
            <text x="${width - 70}" y="${minLineY + 8}" fill="#ef4444" font-size="6" font-weight="600">الحد الأدنى (${minTemp}°م)</text>
            
            <!-- Data Plot Path -->
            <path d="${pathD}" class="${chartClass}" />
            
            <!-- Data Points -->
            ${thermalLog.map((temp, idx) => `
                <circle cx="${getX(idx)}" cy="${getY(temp)}" r="2.5" 
                        fill="${temp < minTemp || temp > maxTemp ? '#ef4444' : '#00ffd5'}" />
            `).join('')}
        </svg>
    `;
}

// 4. Page Routing Logic: Scan & Show Report
function runScanProcess(batchId) {
    if (!batchId) return;
    
    // 1. Trigger camera scanning layout animation
    scannerFrame.classList.add("scanning");
    simulatedQr.classList.add("active");
    btnScan.disabled = true;
    
    setTimeout(() => {
        // 2. Stop animation after scan duration (1.8 seconds)
        scannerFrame.classList.remove("scanning");
        simulatedQr.classList.remove("active");
        
        // 3. Process verification logic
        generateReport(batchId);
        
        // 4. Switch Screen with transition animation
        screenScanner.classList.remove("active");
        screenReport.classList.add("active");
        
        // 5. Update Metrics Counter
        scanCounter++;
        updateMetrics();
        
    }, 1800);
}

// Generate the Verification Report Content inside simulated Phone (Arabic)
function generateReport(batchId) {
    // Edge case: counterfeit/unknown code scanned
    if (batchId === "FAKE-QR-CODE") {
        reportDetails.innerHTML = `
            <div class="report-status-header alert">
                <i class="fa-solid fa-circle-xmark fa-3x"></i>
                <h4>خطـر حـرج!</h4>
                <p>فشل التحقق من أصالة المنتج</p>
            </div>
            
            <div class="report-section-card">
                <h5>تفاصيل فحص الرمز</h5>
                <p style="color:#ef4444; font-size:0.8rem; font-weight:600;">
                    <i class="fa-solid fa-bug"></i> كود مجهول وغير موثوق!
                </p>
                <p style="font-size:0.75rem; margin-top:0.3rem; line-height:1.4;">
                    لم يتم إصدار رمز الـ QR هذا بواسطة أي جهة تصنيع مسجلة أو جهة رقابية رسمية. الدواء مقلد بنسبة كبيرة جداً. يُحظر استخدامه تماماً.
                </p>
            </div>

            <div class="report-section-card">
                <h5>توجيهات للمريض</h5>
                <p style="font-size:0.75rem; line-height:1.4;">
                    يرجى تسليم هذه العلبة لأقرب صيدلية والإبلاغ عن الجهة التي اشتريت منها الدواء فوراً للجهات الصحية والرقابية لحماية الآخرين.
                </p>
            </div>
        `;
        return;
    }

    const med = medicineDatabase[batchId];
    if (!med) return;

    // Check if there are any issues
    let isTempBreached = med.thermalLog.some(temp => temp < med.tempMin || temp > med.tempMax);
    let statusClass = "verified";
    let statusTitle = "دواء أصلي وموثق";
    let statusSubtitle = "سليم حرارياً ومصرح للاستخدام";
    
    if (med.isRecalled) {
        statusClass = "alert";
        statusTitle = "تشغيلة مسحوبة!";
        statusSubtitle = "لا تستخدم الدواء - تم سحبه من السوق";
    } else if (isTempBreached) {
        statusClass = "alert";
        statusTitle = "تلف حراري مكتشف!";
        statusSubtitle = `تم تجاوز درجات حرارة الحفظ الآمنة`;
    } else if (med.scanCount > 1) {
        statusClass = "warn";
        statusTitle = "اشتباه كود مستنسخ";
        statusSubtitle = `تم كشف مسح مكرر للعلبة في عدة مواقع`;
    }

    // Prepare journey steps HTML (Arabic)
    let journeyStepsHtml = `
        <div class="timeline-step completed">
            <h6>تسجيل وتعبئة الدفعة بالمصنع</h6>
            <p>تم التوقيع الرقمي للمكونات في تاريخ 2026-07-10</p>
        </div>
    `;

    if (med.scanHistory.length > 1) {
        journeyStepsHtml += `
            <div class="timeline-step completed">
                <h6>الشحن والنقل اللوجستي</h6>
                <p>تم تتبع الشحنة بالحساسات الذكية في خط السير</p>
            </div>
        `;
    }

    // Cool-Chain Step
    let thermalClass = isTempBreached ? "breached" : "completed";
    let thermalText = isTempBreached ? "حدث خلل وتجاوز حراري أثناء النقل والتوصل!" : "الحرارة بقيت ضمن الحدود الآمنة للتشغيلة";
    journeyStepsHtml += `
        <div class="timeline-step ${thermalClass}">
            <h6>مراقبة السلسلة التبريدية</h6>
            <p>${thermalText}</p>
        </div>
    `;

    // Final Scan Step
    let finalClass = med.isRecalled ? "breached" : (med.scanCount > 1 ? "breached" : "completed");
    let finalTitle = med.isRecalled ? "تنبيه السحب الفوري" : (med.scanCount > 1 ? "كود مكرر ومستنسخ" : "الفحص عند الاستلام بالصيدلية");
    let finalDesc = med.isRecalled 
        ? "تم وسم الدفعة بأنها غير آمنة للاستخدام" 
        : (med.scanCount > 1 
            ? `تم مسح نفس الكود ${med.scanCount} مرات في مدن مختلفة!` 
            : `العلبة مطابقة وتأكيد فحص المستهلك النهائي`);
            
    journeyStepsHtml += `
        <div class="timeline-step ${finalClass}">
            <h6>${finalTitle}</h6>
            <p>${finalDesc}</p>
        </div>
    `;

    // Clone Warning details (if applicable)
    let cloneWarningHtml = "";
    if (med.scanCount > 1) {
        cloneWarningHtml = `
            <div class="report-section-card" style="border: 1px solid var(--color-warning);">
                <h5 style="color:var(--color-warning)"><i class="fa-solid fa-triangle-exclamation"></i> إشعار أمني هام</h5>
                <p style="font-size:0.7rem; line-height:1.4;">
                    هذا الكود المطبوع على العلبة تم فصحه مسبقاً <strong>${med.scanCount} مرات</strong>. تم تسجيل أول فحص في: <em>${med.firstScanDetails.location}</em> بتاريخ <em>${med.firstScanDetails.time}</em>.
                </p>
                <p style="font-size:0.7rem; color:var(--color-warning); font-weight:600; margin-top:0.4rem;">
                    إذا لم تقم بمسحه سابقاً بنفسك، فقد تكون هذه العبوة مقلدة وتحمل كوداً مستنسخاً من علبة أصلية.
                </p>
            </div>
        `;
    }

    // Thermal Log Warning details (if applicable)
    let thermalWarningHtml = "";
    if (isTempBreached) {
        thermalWarningHtml = `
            <div class="report-section-card" style="border: 1px solid var(--color-danger);">
                <h5 style="color:var(--color-danger)"><i class="fa-solid fa-temperature-arrow-up"></i> انخفاض فعالية الدواء</h5>
                <p style="font-size:0.75rem;">
                    <strong>الفعالية المقدرة المتبقية:</strong> <span style="font-size:0.95rem; font-weight:700; color:var(--color-danger);">${med.efficacy}%</span>
                </p>
                <p style="font-size:0.68rem; margin-top:0.3rem; line-height:1.3;">
                    التعرض المستمر والمطول لدرجة الحرارة العالية خارج نطاق (${med.tempRange}°م) أدى إلى تدمير العناصر الفعالة للدواء. لا تستخدم العبوة.
                </p>
            </div>
        `;
    }

    // Construct full report (Arabic UI layout)
    reportDetails.innerHTML = `
        <!-- Status Card -->
        <div class="report-status-header ${statusClass}">
            <i class="fa-solid ${med.isRecalled ? 'fa-ban' : (isTempBreached ? 'fa-temperature-high' : (med.scanCount > 1 ? 'fa-clone' : 'fa-circle-check'))} fa-3x"></i>
            <h4>${statusTitle}</h4>
            <p>${statusSubtitle}</p>
        </div>

        <!-- Medicine Meta -->
        <div class="report-section-card">
            <h5>وصف ومعلومات الدواء</h5>
            <div class="info-grid">
                <div class="info-item">
                    <span>اسم الدواء</span>
                    <span>${med.name}</span>
                </div>
                <div class="info-item">
                    <span>رقم التشغيلة</span>
                    <span><code>${med.batchId}</code></span>
                </div>
                <div class="info-item">
                    <span>تاريخ الانتهاء</span>
                    <span>${med.expiry}</span>
                </div>
                <div class="info-item">
                    <span>الحالة الأمنية</span>
                    <span>${med.isRecalled ? 'مسحوب ومحفوف بالخطر' : 'موثق ومشفر بالكامل'}</span>
                </div>
            </div>
        </div>

        <!-- Clone Warnings -->
        ${cloneWarningHtml}

        <!-- Thermal Warnings -->
        ${thermalWarningHtml}

        <!-- Thermal Chart Graphic -->
        <div class="report-section-card">
            <h5>مخطط درجات الحرارة لسلسلة الشحن</h5>
            <div class="thermal-chart-wrapper">
                ${generateThermalChartSvg(med.thermalLog, med.tempMin, med.tempMax)}
            </div>
            <p style="font-size: 0.65rem; color:var(--text-muted); text-align:center; margin-top:0.4rem;">
                تم رصد الدرجات عبر المستشعرات اللوجستية (النطاق المسموح: ${med.tempRange}°م)
            </p>
        </div>

        <!-- Timeline Journey steps -->
        <div class="report-section-card">
            <h5>سجل الحياكة وحركة العلبة</h5>
            <div class="timeline-journey">
                ${journeyStepsHtml}
            </div>
        </div>
    `;
}

// 5. Interactive Simulator Actions (Arabic Toasts)
function handleSimulatorAction(action, targetBatchId) {
    if (action === "scan-fake") {
        demoQrSelect.value = "";
        btnScan.disabled = false;
        runScanProcess("FAKE-QR-CODE");
        showToast("كود غير معروف", "تم فحص رمز ذو توقيع غير معرف في قاعدة البيانات.", "error");
        return;
    }

    const med = medicineDatabase[targetBatchId];
    if (!med) {
        showToast("خطأ", "التشغيلة المحددة غير موجودة بقاعدة البيانات.", "error");
        return;
    }

    if (action === "heat-minor") {
        med.thermalLog.push(12.0);
        med.efficacy = Math.max(0, med.efficacy - 15);
        if (med.efficacy < 90 && med.status !== "DANGER") {
            med.status = "WARN";
        }
        showToast("تحديث السجل الحراري", `تم تسجيل ارتفاع حرارة بسيط (١٢.٠°م) للتشغيلة ${targetBatchId}.`, "warning");
        
    } else if (action === "heat-major") {
        med.thermalLog.push(35.0);
        med.efficacy = Math.max(0, med.efficacy - 45);
        med.status = "DANGER";
        showToast("تنبيه حرارة حرج", `تم رصد خرق شديد للحرارة (٣٥.٠°م) للتشغيلة ${targetBatchId}. الدواء غير آمن!`, "error");
        
    } else if (action === "recall") {
        med.isRecalled = true;
        showToast("سحب فوري للدفعة", `تم تفعيل أمر السحب والتحذير من التشغيلة ${targetBatchId}.`, "error");
        
    } else if (action === "restore-recall") {
        med.isRecalled = false;
        showToast("إلغاء قرار السحب", `تمت تبرئة وإعادة تشغيل دفعة الدواء ${targetBatchId}.`, "info");
        
    } else if (action === "clone-scan") {
        med.scanCount++;
        med.status = "WARN";
        showToast("محاكاة كود مكرر", `تم مسح الكود مجدداً. إجمالي عدد المسوح للعلبة: ${med.scanCount}.`, "warning");
        
    } else if (action === "reset-scans") {
        med.scanCount = 1;
        if (med.status === "WARN" && !med.isRecalled) {
            med.status = "VERIFIED";
        }
        showToast("تصفير الفحص المكرر", `تمت إعادة ضبط فحص العبوة ${targetBatchId} إلى ١.`, "info");
    }

    // Refresh UI Tables & Dropdown to reflect updated state
    renderBatchesTable();
    updateMetrics();
}

// 6. Form Submission Event (Register New Batch - Arabic Validation)
newBatchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const name = document.getElementById("med-name").value.trim();
    const batchId = document.getElementById("med-batch").value.trim().toUpperCase();
    const tempRange = document.getElementById("med-temp").value.trim();
    const expiry = document.getElementById("med-expiry").value;

    // Check duplicate
    if (medicineDatabase[batchId]) {
        showToast("رقم تشغيلة مكرر", `رقم الدفعة ${batchId} مسجل مسبقاً بالنظام.`, "error");
        return;
    }

    // Parse temp limits
    let tempMin = 15.0;
    let tempMax = 25.0;
    const parts = tempRange.split("-");
    if (parts.length === 2) {
        const minVal = parseFloat(parts[0]);
        const maxVal = parseFloat(parts[1]);
        if (!isNaN(minVal) && !isNaN(maxVal)) {
            tempMin = minVal;
            tempMax = maxVal;
        }
    }

    // Add to DB state
    medicineDatabase[batchId] = {
        name: name,
        batchId: batchId,
        tempRange: tempRange,
        tempMin: tempMin,
        tempMax: tempMax,
        expiry: expiry,
        status: "VERIFIED",
        isRecalled: false,
        scanHistory: [
            { time: new Date().toISOString().slice(0, 16).replace("T", " "), location: "تم تسجيل الدفعة في نظام البلوكشين بالمصنع", temp: (tempMin + tempMax) / 2 }
        ],
        thermalLog: [ (tempMin + tempMax) / 2 ],
        scanCount: 0,
        firstScanDetails: { time: "", location: "" },
        efficacy: 100
    };

    // Update layout
    newBatchForm.reset();
    renderBatchesTable();
    updateScanDropdown();
    updateMetrics();
    
    showToast("نجاح التسجيل", `تم توثيق الدفعة ${batchId} بنجاح وتوليد كود الـ QR.`, "info");
});

// 7. Event Bindings
demoQrSelect.addEventListener("change", () => {
    btnScan.disabled = !demoQrSelect.value;
});

btnScan.addEventListener("click", () => {
    const selectedBatch = demoQrSelect.value;
    if (selectedBatch) {
        runScanProcess(selectedBatch);
    }
});

btnBackToScanner.addEventListener("click", () => {
    screenReport.classList.remove("active");
    screenScanner.classList.add("active");
    // Reset dropdown
    demoQrSelect.value = "";
    btnScan.disabled = true;
});

// Bind simulator buttons dynamically
document.querySelectorAll(".btn-sim-action").forEach(button => {
    button.addEventListener("click", (e) => {
        const action = button.getAttribute("data-action");
        const target = button.getAttribute("data-target");
        
        handleSimulatorAction(action, target);
        
        // If the report screen is currently active and looking at this batch, update it in real-time
        if (screenReport.classList.contains("active") && demoQrSelect.value === target) {
            generateReport(target);
        }
    });
});

// 8. Initialization
function init() {
    renderBatchesTable();
    updateScanDropdown();
    updateMetrics();
}

window.onload = init;
