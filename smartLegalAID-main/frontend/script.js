/* ============================================
   NyaySarthi - JavaScript Logic
   
   This file handles:
   1. Page navigation (show/hide pages)
   2. File upload handling
   3. Document processing (mock AI analysis)
   4. LocalStorage for saving cases
   5. UI interactions (toast, animations)
   ============================================ */

// ===== GLOBAL STATE =====
// This stores the currently analyzed document result
let currentResult = null;

// ===== PAGE NAVIGATION =====
/**
 * Shows a specific page and hides all others
 * @param {string} pageName - 'home', 'upload', 'cases', 'help'
 */
function showPage(pageName) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });

  // Show the requested page
  const targetPage = document.getElementById('page-' + pageName);
  if (targetPage) {
    targetPage.classList.add('active');
    // Scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update active state on nav links
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-page') === pageName) {
      link.classList.add('active');
    }
  });

  // Load cases when navigating to 'cases' page
  if (pageName === 'cases') {
    loadCases();
  }

  // Re-initialize Lucide icons (needed after dynamic content)
  setTimeout(() => lucide.createIcons(), 100);
}

// ===== MOBILE MENU TOGGLE =====
function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  menu.classList.toggle('open');
}

// ===== FILE UPLOAD HANDLING =====
// Store the selected file globally
let selectedFile = null;

/**
 * Called when user selects a file
 */
function handleFileSelect(event) {
  const file = event.target.files[0];
  if (file) {
    selectedFile = file;
    // Show the file name in the UI
    document.getElementById('fileName').textContent = file.name;
    document.getElementById('fileSelected').style.display = 'flex';
  }
  // Re-init icons
  setTimeout(() => lucide.createIcons(), 100);
}

/**
 * Clear the selected file
 */
function clearFile() {
  selectedFile = null;
  document.getElementById('fileInput').value = '';
  document.getElementById('fileSelected').style.display = 'none';
}

// ===== DRAG AND DROP =====
// Set up drag and drop on the drop zone
document.addEventListener('DOMContentLoaded', function() {
  const dropZone = document.getElementById('dropZone');
  if (!dropZone) return;

  // When user drags a file over the zone
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault(); // Must prevent default to allow drop
    dropZone.classList.add('drag-over');
  });

  // When user leaves the drop zone
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
  });

  // When user drops the file
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) {
      selectedFile = file;
      document.getElementById('fileName').textContent = file.name;
      document.getElementById('fileSelected').style.display = 'flex';
      setTimeout(() => lucide.createIcons(), 100);
    }
  });
});

// ===== DOCUMENT PROCESSING =====
/**
 * Main function called when user clicks "Analyze Document"
 * 1. Validates input
 * 2. Shows loading animation
 * 3. Runs mock analysis
 * 4. Shows result
 */
async function processDocument() {
  const textInput = document.getElementById('textInput').value.trim();

  // Validation: user must provide text OR a file
  if (!textInput && !selectedFile) {
    showToast('⚠️ Please upload a file or paste some text first');
    return;
  }

  // Hide upload card, show loading
  document.getElementById('loadingOverlay').style.display = 'flex';
  document.getElementById('resultCard').style.display = 'none';

  // Scroll to loading
  document.getElementById('loadingOverlay').scrollIntoView({ behavior: 'smooth', block: 'center' });

  // Simulate the loading steps with delays
  await animateLoadingSteps();

  // Run the mock analysis function
  const inputText = textInput || (selectedFile ? selectedFile.name : '');
  currentResult = mockAnalyzeDocument(inputText);

  // Hide loading, show result
  document.getElementById('loadingOverlay').style.display = 'none';
  showResult(currentResult);

  // Scroll to result
  setTimeout(() => {
    document.getElementById('resultCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 200);
}

/**
 * Animates the loading steps one by one
 * (like a progress indicator)
 */
async function animateLoadingSteps() {
  const steps = ['ls1', 'ls2', 'ls3', 'ls4'];
  const delays = [800, 1200, 1000, 800]; // Each step takes different time

  // Reset all steps first
  steps.forEach(id => {
    const el = document.getElementById(id);
    el.classList.remove('active', 'done');
  });

  // Activate each step one by one
  for (let i = 0; i < steps.length; i++) {
    // Mark previous step as done
    if (i > 0) {
      document.getElementById(steps[i - 1]).classList.remove('active');
      document.getElementById(steps[i - 1]).classList.add('done');
    }
    // Mark current step as active
    document.getElementById(steps[i]).classList.add('active');
    // Wait before moving to next step
    await sleep(delays[i]);
  }

  // Mark last step as done
  document.getElementById(steps[steps.length - 1]).classList.remove('active');
  document.getElementById(steps[steps.length - 1]).classList.add('done');

  // Wait a bit before showing results
  await sleep(500);
}

/**
 * Simple sleep/delay helper function
 * @param {number} ms - milliseconds to wait
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== MOCK DOCUMENT ANALYSIS =====
/**
 * This function simulates AI document analysis.
 * In a real app, this would call an API.
 * 
 * It detects document type based on keywords and returns structured data.
 * @param {string} text - The input text (or filename)
 * @returns {object} - Structured analysis result
 */
function mockAnalyzeDocument(text) {
  const textLower = text.toLowerCase();

  // ---- DETECT DOCUMENT TYPE based on keywords ----
  
  // Summons / Court Notice
  if (textLower.includes('summon') || textLower.includes('notice') || textLower.includes('appear')) {
    return {
      docType: 'Court Summons / Summons Notice',
      caseNum: extractCaseNumber(text) || 'CC/1247/2024',
      court: extractCourt(text) || 'Metropolitan Magistrate Court, New Delhi',
      dates: 'Hearing Date: 15 February 2025 | Filing Deadline: 5 February 2025',
      hindi: 'यह एक न्यायालय का समन है। इसका मतलब है कि आपको कोर्ट में हाजिर होना होगा। घबराएं नहीं — यह एक सामान्य प्रक्रिया है। आपको बताई गई तारीख पर कोर्ट जाना होगा। यदि आप नहीं जाते, तो अदालत आपके खिलाफ एकतरफा आदेश दे सकती है।',
      steps: [
        'तुरंत एक वकील से सलाह लें (NALSA से मुफ्त कानूनी सहायता मिल सकती है)',
        'Appear in court on the hearing date mentioned in the notice',
        'Carry all original documents related to the case',
        'If unable to appear, inform the court in advance via your lawyer',
        'Visit eCourts website to check full case status online'
      ]
    };
  }

  // Bail / Anticipatory Bail
  if (textLower.includes('bail') || textLower.includes('anticipatory')) {
    return {
      docType: 'Bail Application Order',
      caseNum: extractCaseNumber(text) || 'CrPC/456/2024',
      court: extractCourt(text) || 'Sessions Court, Mumbai',
      dates: 'Order Date: 10 January 2025 | Surrender Date: 20 January 2025',
      hindi: 'यह जमानत आदेश है। अदालत ने आपको या संबंधित व्यक्ति को जमानत दी है। इसका मतलब है कि कुछ शर्तों के साथ व्यक्ति को रिहा किया जा सकता है। जमानत की सभी शर्तों का पालन करना बहुत जरूरी है, अन्यथा जमानत रद्द हो सकती है।',
      steps: [
        'Fulfil all bail conditions mentioned in the order immediately',
        'Report to the police station if required (as per conditions)',
        'Do NOT leave the city/country without court permission',
        'Attend all future hearings without fail',
        'Consult your lawyer before any action'
      ]
    };
  }

  // Cheque Bounce / NI Act
  if (textLower.includes('cheque') || textLower.includes('ni act') || textLower.includes('138')) {
    return {
      docType: 'Cheque Bounce Notice (NI Act Section 138)',
      caseNum: extractCaseNumber(text) || 'CC/788/2024',
      court: 'Judicial Magistrate First Class (JMFC)',
      dates: 'Legal Notice Date: 1 Jan 2025 | Reply Deadline: 15 Jan 2025 | Next Hearing: 20 Feb 2025',
      hindi: 'यह चेक बाउंस का मामला है। किसी ने आपको एक चेक दिया था जो बैंक ने वापस कर दिया। यह एक आपराधिक मामला बन सकता है। सबसे पहले, बकाया राशि का भुगतान 15 दिनों के भीतर करने की कोशिश करें। यदि आप ऐसा करते हैं, तो मामला बंद हो सकता है।',
      steps: [
        'Pay the full cheque amount within 15 days of receiving this notice',
        'Payment will likely lead to settlement and case withdrawal',
        'If unable to pay, consult a lawyer ASAP — reply to the notice',
        'Keep all bank records and cheque stubs safely',
        'Collect payment receipts if settling out of court'
      ]
    };
  }

  // Property / Land dispute
  if (textLower.includes('property') || textLower.includes('land') || textLower.includes('plot') || textLower.includes('khasra')) {
    return {
      docType: 'Property / Land Dispute Document',
      caseNum: extractCaseNumber(text) || 'CS/321/2024',
      court: extractCourt(text) || 'Civil Court, District Judge',
      dates: 'Filing Date: 5 Dec 2024 | Next Hearing: 25 March 2025',
      hindi: 'यह एक ज़मीन या संपत्ति विवाद का दस्तावेज़ है। किसी ने आपकी ज़मीन पर दावा किया है या आप किसी की ज़मीन पर दावा कर रहे हैं। इस मामले में आपको अपने ज़मीन के सभी कागज़ात (जैसे रजिस्ट्री, खसरा, खतौनी) इकट्ठा करने होंगे।',
      steps: [
        'Collect all land documents: Registry (sale deed), Khasra, Khatauni',
        'Hire a civil lawyer experienced in property disputes',
        'Visit the local Tehsil/Patwari office for land records',
        'Apply for a stay order if someone is trying to occupy your land',
        'Check property records on your state\'s Bhulekh/land portal'
      ]
    };
  }

  // Consumer complaint
  if (textLower.includes('consumer') || textLower.includes('complaint') || textLower.includes('defective') || textLower.includes('refund')) {
    return {
      docType: 'Consumer Court Notice',
      caseNum: extractCaseNumber(text) || 'CC/102/2024',
      court: 'District Consumer Disputes Redressal Commission',
      dates: 'Complaint Filed: 20 Nov 2024 | First Hearing: 15 Jan 2025',
      hindi: 'यह उपभोक्ता न्यायालय का दस्तावेज़ है। इसका मतलब है कि किसी ने किसी उत्पाद या सेवा में कमी के लिए शिकायत दर्ज की है। उपभोक्ता अदालत आम नागरिकों की मदद करती है और यहाँ वकील की ज़रूरत नहीं होती।',
      steps: [
        'Gather all bills, receipts, and warranty documents',
        'Keep a record of all communications with the company',
        'You can represent yourself — no lawyer required in consumer court',
        'Compensation can include refund + damages + legal costs',
        'Visit consumerhelpline.gov.in for online complaint status'
      ]
    };
  }

  // Default: Unknown document
  return {
    docType: 'Legal Document (General)',
    caseNum: extractCaseNumber(text) || 'Case No. not found',
    court: extractCourt(text) || 'Court details not identified',
    dates: 'Please check the original document for dates',
    hindi: 'यह एक कानूनी दस्तावेज़ है जिसे हम पूरी तरह से पहचान नहीं पाए। कृपया इस दस्तावेज़ को किसी अनुभवी वकील को दिखाएं। NALSA (हेल्पलाइन: 15100) से आप मुफ्त कानूनी सहायता प्राप्त कर सकते हैं। घबराएं नहीं — हर समस्या का समाधान होता है।',
    steps: [
      'Show this document to a qualified lawyer as soon as possible',
      'Call NALSA helpline 15100 for free legal assistance',
      'Do not sign or act on any document without understanding it',
      'Visit your nearest District Legal Services Authority (DLSA)',
      'Check eCourts website if a case number is mentioned'
    ]
  };
}

/**
 * Try to extract a case number from text using common patterns
 * @param {string} text 
 * @returns {string|null}
 */
function extractCaseNumber(text) {
  // Look for patterns like "Case No. 123/2024" or "CC/456/2024"
  const match = text.match(/(?:case\s*(?:no|number)?\.?\s*)?([A-Z]{1,5}[\s/]\d{1,6}[\s/]\d{2,4})/i);
  return match ? match[1].trim() : null;
}

/**
 * Try to extract court name from text
 * @param {string} text 
 * @returns {string|null}
 */
function extractCourt(text) {
  const courtKeywords = ['high court', 'supreme court', 'district court', 'sessions court', 'magistrate', 'tribunal'];
  const textLower = text.toLowerCase();
  for (const keyword of courtKeywords) {
    if (textLower.includes(keyword)) {
      // Find the surrounding text
      const idx = textLower.indexOf(keyword);
      return text.substring(Math.max(0, idx - 10), idx + keyword.length + 30).trim();
    }
  }
  return null;
}

// ===== SHOW RESULT =====
/**
 * Populates and shows the result card
 * @param {object} result - The analysis result object
 */
function showResult(result) {
  // Fill in the result fields
  document.getElementById('res-docType').textContent = result.docType;
  document.getElementById('res-caseNum').textContent = result.caseNum;
  document.getElementById('res-court').textContent = result.court;
  document.getElementById('res-dates').textContent = result.dates;
  document.getElementById('res-hindi').textContent = result.hindi;

  // Build the "Next Steps" list
  const stepsList = document.getElementById('res-steps');
  stepsList.innerHTML = ''; // Clear existing
  result.steps.forEach(step => {
    const li = document.createElement('li');
    li.textContent = step;
    stepsList.appendChild(li);
  });

  // Show the result card
  document.getElementById('resultCard').style.display = 'block';

  // Re-initialize icons
  setTimeout(() => lucide.createIcons(), 100);
}

// ===== SAVE CASE TO LOCALSTORAGE =====
/**
 * Saves the current analysis result to localStorage
 */
function saveCase() {
  if (!currentResult) {
    showToast('⚠️ No analysis to save. Please process a document first.');
    return;
  }

  // Get existing cases from localStorage (or empty array)
  const cases = JSON.parse(localStorage.getItem('nyaySarthiCases') || '[]');

  // Create a new case object
  const newCase = {
    id: Date.now(), // Unique ID based on timestamp
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    ...currentResult // Spread all result fields
  };

  // Add to beginning of array (newest first)
  cases.unshift(newCase);

  // Save back to localStorage
  localStorage.setItem('nyaySarthiCases', JSON.stringify(cases));

  // Show success message
  showToast('✅ Case saved successfully!');
}

// ===== NEW UPLOAD (Reset form) =====
function newUpload() {
  // Hide result
  document.getElementById('resultCard').style.display = 'none';
  // Clear text
  document.getElementById('textInput').value = '';
  // Clear file
  clearFile();
  // Reset loading steps
  ['ls1', 'ls2', 'ls3', 'ls4'].forEach(id => {
    document.getElementById(id).classList.remove('active', 'done');
  });
  document.getElementById('ls1').classList.add('active');
  // Scroll to top of upload page
  window.scrollTo({ top: 64, behavior: 'smooth' });
  currentResult = null;
}

// ===== LOAD AND DISPLAY CASES =====
/**
 * Loads all saved cases from localStorage and displays them
 */
function loadCases() {
  const cases = JSON.parse(localStorage.getItem('nyaySarthiCases') || '[]');
  const grid = document.getElementById('casesGrid');
  const empty = document.getElementById('emptyCases');
  const clearArea = document.getElementById('clearAllArea');

  if (cases.length === 0) {
    // Show empty state
    empty.style.display = 'block';
    grid.style.display = 'none';
    clearArea.style.display = 'none';
  } else {
    // Show cases grid
    empty.style.display = 'none';
    grid.style.display = 'grid';
    clearArea.style.display = 'block';

    // Build the cards HTML
    grid.innerHTML = cases.map(c => createCaseCard(c)).join('');
  }

  // Re-initialize icons
  setTimeout(() => lucide.createIcons(), 100);
}

/**
 * Creates HTML for a single case card
 * @param {object} caseData - The case data object
 * @returns {string} - HTML string
 */
function createCaseCard(caseData) {
  // Truncate long text for display
  const summary = caseData.hindi || '';
  const shortSummary = summary.length > 150 ? summary.substring(0, 150) + '...' : summary;

  return `
    <div class="case-card">
      <!-- Colored top border -->
      <div class="case-card-top"></div>
      
      <div class="case-card-body">
        <!-- Header: doc type + date -->
        <div class="case-card-header">
          <span class="case-doc-type">${escapeHtml(caseData.docType.split('(')[0].trim())}</span>
          <span class="case-date">${escapeHtml(caseData.date)}</span>
        </div>
        
        <!-- Case number -->
        <div class="case-num">${escapeHtml(caseData.caseNum)}</div>
        
        <!-- Court name -->
        <div class="case-court">
          <i data-lucide="landmark" style="width:13px;height:13px;display:inline;vertical-align:middle;margin-right:4px;"></i>
          ${escapeHtml(caseData.court)}
        </div>
        
        <!-- Hindi summary -->
        <div class="case-summary">${escapeHtml(shortSummary)}</div>
      </div>
      
      <div class="case-card-footer">
        <span class="case-view-btn">
          <i data-lucide="eye" style="width:14px;height:14px;"></i> 
          View Details
        </span>
        <!-- Delete button -->
        <button class="case-delete-btn" onclick="deleteCase(${caseData.id})" title="Delete case">
          <i data-lucide="trash-2" style="width:16px;height:16px;"></i>
        </button>
      </div>
    </div>
  `;
}

/**
 * Delete a specific case by ID
 * @param {number} caseId 
 */
function deleteCase(caseId) {
  let cases = JSON.parse(localStorage.getItem('nyaySarthiCases') || '[]');
  cases = cases.filter(c => c.id !== caseId);
  localStorage.setItem('nyaySarthiCases', JSON.stringify(cases));
  loadCases(); // Reload the display
  showToast('🗑️ Case deleted');
}

/**
 * Delete all cases
 */
function clearAllCases() {
  if (confirm('Are you sure you want to delete all saved cases? This cannot be undone.')) {
    localStorage.removeItem('nyaySarthiCases');
    loadCases();
    showToast('🗑️ All cases cleared');
  }
}

// ===== OPEN EXTERNAL LINKS =====
/**
 * Opens a URL in a new tab
 * @param {string} url 
 */
function openLink(url) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

// ===== TOAST NOTIFICATION =====
/**
 * Shows a toast message at the bottom of the screen
 * @param {string} message 
 */
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  
  // Auto-hide after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// ===== SECURITY HELPER =====
/**
 * Escapes HTML special characters to prevent XSS
 * (Important when displaying user-provided data)
 * @param {string} text 
 * @returns {string}
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

// ===== NAVBAR SCROLL EFFECT =====
// Add a class to navbar when user scrolls down
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 20) {
    navbar.style.boxShadow = '0 4px 24px rgba(0,0,0,0.4)';
  } else {
    navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.3)';
  }
});

// ===== INITIALIZE APP =====
document.addEventListener('DOMContentLoaded', function() {
  // Show home page by default
  showPage('home');
  
  // Initialize Lucide icons
  lucide.createIcons();
  
  // Add a small demo tip in console for developers
  console.log('%c🏛️ NyaySarthi - Legal Helper for India', 'font-size:16px; color:#E8890C; font-weight:bold;');
  console.log('%cTip: Try pasting text like "Court Summons", "Cheque Notice", or "Property Dispute" to see different results!', 'color:#666;');
});
