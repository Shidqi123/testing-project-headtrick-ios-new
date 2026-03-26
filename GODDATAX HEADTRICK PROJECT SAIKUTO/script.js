console.log('🚀 SaiKuto v2.0 Initializing...');

// Global variable untuk keys
let VALID_KEYS = [];

// ==============================================
// DNS/VPN VALIDATION
// ==============================================
const REQUIRED_DNS = "GODDATAX IOS";

function validateDNS(dnsInput) {
  if (!dnsInput) return false;
  
  // Normalize input: uppercase, trim, remove extra spaces
  const normalizedDNS = dnsInput.toUpperCase().trim();
  const requiredDNS = REQUIRED_DNS.toUpperCase().trim();
  
  console.log('🔍 DNS Validation - Input:', normalizedDNS);
  console.log('🔍 DNS Validation - Required:', requiredDNS);
  
  // Check exact match
  const isValid = normalizedDNS === requiredDNS;
  
  console.log('DNS validation result:', isValid ? '✅ VALID' : '❌ INVALID');
  
  return isValid;
}

// ==============================================
// 1. LOAD KEYS DARI FILE keys.json
// ==============================================
async function loadKeys() {
  console.log('🔍 Loading keys from keys.json...');
  
  try {
    // Fetch keys.json dengan cache busting
    const response = await fetch('keys.json?v=' + Date.now());
    
    console.log('📡 Response status:', response.status, response.statusText);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const text = await response.text();
    console.log('📄 Raw response (first 500 chars):', text.substring(0, 500));
    
    // Parse JSON
    const data = JSON.parse(text);
    console.log('✅ JSON parsed successfully');
    
    // Validasi struktur
    if (!data.valid_keys || !Array.isArray(data.valid_keys)) {
      throw new Error('Invalid keys.json format: missing "valid_keys" array');
    }
    
    // Process keys: uppercase dan trim
    VALID_KEYS = data.valid_keys
      .map(key => {
        if (typeof key !== 'string') {
          console.warn('⚠️ Non-string key found:', key);
          return String(key);
        }
        return key.toUpperCase().trim();
      })
      .filter(key => key.length > 0);
    
    console.log('📋 Total keys loaded:', VALID_KEYS.length);
    console.log('🔑 Keys:', VALID_KEYS);
    
    if (VALID_KEYS.length > 0) {
      console.log('✅ Keys successfully loaded from keys.json');
    } else {
      console.warn('⚠️ No valid keys found in keys.json, using fallback');
      VALID_KEYS = ['KUTO123', 'SAIFREE', 'TESTKEY', 'OBSIDIAN'];
    }
    
  } catch (error) {
    console.error('❌ ERROR loading keys.json:', error);
    console.error('Error details:', error.message);
    
    // Fallback ke default keys
    VALID_KEYS = ['KUTO123', 'SAIFREE', 'TESTKEY', 'OBSIDIAN'];
    console.log('🔄 Using fallback keys:', VALID_KEYS);
    
    // Show error notification
    showNotification(`⚠️ Error loading keys.json. Using default keys.`);
  }
}

// ==============================================
// 2. CHECK LOGIN FUNCTION (WITH DNS VALIDATION)
// ==============================================
async function checkLogin() {
  const keyInput = document.getElementById('loginKey');
  const dnsInput = document.getElementById('dnsInput');
  const keyStatus = document.getElementById('keyStatus');
  const dnsStatus = document.getElementById('dnsStatus');
  
  if (!keyInput) {
    console.error('❌ loginKey element not found!');
    showNotification('❌ System error: Login input missing');
    return;
  }
  
  const key = keyInput.value.trim().toUpperCase();
  const dns = dnsInput ? dnsInput.value.trim() : '';
  
  console.log('=== LOGIN ATTEMPT ===');
  console.log('Input key:', key);
  console.log('Input DNS/VPN:', dns);
  console.log('Available keys count:', VALID_KEYS.length);
  
  // Validasi input kosong
  if (!key) {
    showNotification('❌ Please enter access key');
    keyInput.focus();
    return;
  }
  
  // VALIDASI DNS/VPN
  if (!validateDNS(dns)) {
    console.log('❌ DNS validation failed');
    
    if (dnsStatus) {
      dnsStatus.innerHTML = '<i class="fas fa-times" style="color:#ff0058"></i>';
    }
    
    showNotification(`❌ Invalid DNS/VPN: ${dns || '(empty)'}\nRequired: ${REQUIRED_DNS}`);
    
    // Animasi shake untuk input DNS
    if (dnsInput) {
      dnsInput.style.animation = 'shake 0.5s';
      setTimeout(() => {
        dnsInput.style.animation = '';
        dnsInput.focus();
        dnsInput.select();
      }, 500);
    }
    return;
  }
  
  // Update DNS status jika valid
  if (dnsStatus) {
    dnsStatus.innerHTML = '<i class="fas fa-check" style="color:#00ff88"></i>';
  }
  
  // Validasi jika keys belum diload
  if (VALID_KEYS.length === 0) {
    console.warn('⚠️ Keys not loaded yet, reloading...');
    showNotification('🔄 Loading keys...');
    await loadKeys();
    
    if (VALID_KEYS.length === 0) {
      showNotification('❌ Failed to load keys. Contact admin.');
      return;
    }
  }
  
  // Cek apakah key valid
  const isValid = VALID_KEYS.includes(key);
  console.log('Key validation result:', isValid ? '✅ VALID' : '❌ INVALID');
  
  if (isValid) {
    // ✅ LOGIN SUCCESS
    console.log('✅ ACCESS GRANTED for key:', key);
    
    // Update UI status
    if (keyStatus) {
      keyStatus.innerHTML = '<i class="fas fa-check" style="color:#00ff88"></i>';
    }
    
    // Show success notification
    showNotification(`✅ DNS Verified: ${REQUIRED_DNS}\n✅ Access granted!`);
    
    // Save session
    localStorage.setItem('saiSession', 'active_forever');
    localStorage.setItem('loginKey', key);
    localStorage.setItem('keyUsed', key);
    localStorage.setItem('dnsVerified', dns);
    localStorage.setItem('dnsName', REQUIRED_DNS);
    localStorage.setItem('loginTime', new Date().toISOString());
    
    // Clear input
    keyInput.value = '';
    if (dnsInput) dnsInput.value = '';
    
    // Redirect ke main screen
    setTimeout(() => {
      showScreen('mainScreen');
      showNotification(`🎮 DNS: ${REQUIRED_DNS} verified\n🎮 Lifetime access activated`);
    }, 500);
    
  } else {
    // ❌ LOGIN FAILED
    console.log('❌ ACCESS DENIED for key:', key);
    
    // Update UI status
    if (keyStatus) {
      keyStatus.innerHTML = '<i class="fas fa-times" style="color:#ff0058"></i>';
    }
    
    showNotification(`❌ Invalid access key\nPlease check your key and try again`);
    
    // Animasi shake untuk input
    keyInput.style.animation = 'shake 0.5s';
    setTimeout(() => {
      keyInput.style.animation = '';
      keyInput.focus();
      keyInput.select();
    }, 500);
  }
}

// ==============================================
// 3. BASIC APP FUNCTIONS
// ==============================================

// Navigasi antar screen
function showScreen(screenId) {
  console.log('🔄 Switching to screen:', screenId);
  
  // Hide all screens
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  
  // Show target screen
  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add('active');
    
    // Scroll ke atas
    window.scrollTo(0, 0);
  } else {
    console.error('❌ Screen not found:', screenId);
  }
}

// Tampilkan notifikasi
function showNotification(message) {
  const notification = document.getElementById('notification');
  const notificationText = document.getElementById('notificationText');
  
  if (!notification || !notificationText) {
    console.log('📢 Notification:', message);
    return;
  }
  
  notificationText.textContent = message;
  notification.classList.add('show');
  
  // Auto hide setelah 3 detik
  setTimeout(() => {
    notification.classList.remove('show');
  }, 3000);
}

// Check session with DNS validation
function checkSession() {
  const session = localStorage.getItem('saiSession');
  const savedKey = localStorage.getItem('loginKey');
  const savedDNS = localStorage.getItem('dnsVerified');
  const requiredDNS = REQUIRED_DNS;
  
  console.log('🔍 Checking session...');
  console.log('Session:', session);
  console.log('Saved key:', savedKey);
  console.log('Saved DNS:', savedDNS);
  
  // Cek apakah DNS yang tersimpan sesuai
  const dnsValid = savedDNS && savedDNS.toUpperCase().trim() === requiredDNS.toUpperCase().trim();
  
  if (session === 'active_forever' && dnsValid) {
    console.log('✅ Valid session found with DNS:', savedDNS);
    showScreen('mainScreen');
    return true;
  }
  
  console.log('❌ No valid session or DNS mismatch, showing login');
  
  // Clear invalid session
  if (session === 'active_forever' && !dnsValid) {
    console.log('⚠️ Clearing invalid session due to DNS mismatch');
    localStorage.removeItem('saiSession');
    localStorage.removeItem('dnsVerified');
  }
  
  showScreen('loginScreen');
  return false;
}

// Clear session (logout)
function clearSession() {
  console.log('🗑️ Clearing session...');
  
  const savedKey = localStorage.getItem('loginKey');
  localStorage.clear();
  
  showScreen('loginScreen');
  showNotification(`🔓 Logged out. Previous key: ${savedKey || 'None'}`);
}

// Logout dengan konfirmasi
function logoutUser() {
  if (confirm('Are you sure you want to logout from SaiKuto?')) {
    clearSession();
  }
}

// ==============================================
// 4. SAII PROCESS FUNCTIONS
// ==============================================
function startSaii() {
  if (!checkSession()) {
    showNotification('🔒 Please login first');
    return;
  }
  
  showScreen('saiiScreen');
  
  const progressBar = document.getElementById('progressBar');
  const progressPercent = document.querySelector('.progress-percent');
  const progressLabel = document.querySelector('.progress-label span');
  
  // Reset progress
  if (progressBar) progressBar.style.width = '0%';
  if (progressPercent) progressPercent.textContent = '0%';
  if (progressLabel) progressLabel.textContent = 'Initializing...';
  
  // Clear semua text elements terlebih dahulu
  document.getElementById('text2').textContent = '';
  document.getElementById('text3').textContent = '';
  document.getElementById('text4').textContent = '';
  document.getElementById('text5').textContent = '';
  
  // Reset semua line elements
  const line2 = document.getElementById('line2');
  const line3 = document.getElementById('line3');
  const line4 = document.getElementById('line4');
  const line5 = document.getElementById('line5');
  
  if (line2) {
    line2.classList.remove('active');
    line2.style.filter = 'blur(5px)';
    line2.style.opacity = '0.8';
  }
  if (line3) {
    line3.classList.remove('active');
    line3.style.filter = 'blur(5px)';
    line3.style.opacity = '0.8';
  }
  if (line4) {
    line4.classList.remove('active');
    line4.style.filter = 'blur(5px)';
    line4.style.opacity = '0.8';
  }
  if (line5) {
    line5.classList.remove('active');
    line5.style.filter = 'blur(5px)';
    line5.style.opacity = '0.8';
  }
  
  // Step 1: Checking system integrity...
  setTimeout(() => {
    if (line2) {
      line2.classList.add('active');
      line2.style.filter = 'blur(0)';
      line2.style.opacity = '1';
    }
    
    const text2 = document.getElementById('text2');
    if (text2) {
      text2.textContent = 'Checking system integrity...';
    }
    
    if (progressBar) progressBar.style.width = '20%';
    if (progressPercent) progressPercent.textContent = '20%';
    if (progressLabel) progressLabel.textContent = 'System check...';
  }, 500);
  
  // Step 2: Preparing Free Fire environment...
  setTimeout(() => {
    if (line3) {
      line3.classList.add('active');
      line3.style.filter = 'blur(0)';
      line3.style.opacity = '1';
    }
    
    const text3 = document.getElementById('text3');
    if (text3) {
      text3.textContent = 'Preparing Free Fire environment...';
    }
    
    if (progressBar) progressBar.style.width = '50%';
    if (progressPercent) progressPercent.textContent = '50%';
    if (progressLabel) progressLabel.textContent = 'Preparing...';
  }, 1500);
  
  // Step 3: Bypassing security protocols...
  setTimeout(() => {
    if (line4) {
      line4.classList.add('active');
      line4.style.filter = 'blur(0)';
      line4.style.opacity = '1';
    }
    
    const text4 = document.getElementById('text4');
    if (text4) {
      text4.textContent = 'Bypassing security protocols...';
    }
    
    if (progressBar) progressBar.style.width = '75%';
    if (progressPercent) progressPercent.textContent = '75%';
    if (progressLabel) progressLabel.textContent = 'Security bypass...';
  }, 2500);
  
  // Step 4: Launching Free Fire with optimizations...
  setTimeout(() => {
    if (line5) {
      line5.classList.add('active');
      line5.style.filter = 'blur(0)';
      line5.style.opacity = '1';
    }
    
    const text5 = document.getElementById('text5');
    if (text5) {
      text5.textContent = 'Launching Free Fire with optimizations...';
    }
    
    if (progressBar) progressBar.style.width = '100%';
    if (progressPercent) progressPercent.textContent = '100%';
    if (progressLabel) progressLabel.textContent = 'Launching...';
    
    // Launch Free Fire
    setTimeout(() => launchFreeFire(), 800);
  }, 3500);
}

// Launch Free Fire
function launchFreeFire() {
  // Cek fitur yang diaktifkan
  const aimAssist = document.getElementById('aim')?.checked || false;
  const antiBan = document.getElementById('antiban')?.checked || false;
  const headshot = document.getElementById('headshot')?.checked || false;
  const recoilControl = document.getElementById('recoilcontrol')?.checked || false;
  
  // Hitung total fitur yang aktif
  const enabledFeatures = [
    aimAssist ? 'Aim Assist' : null,
    antiBan ? 'Anti-Ban' : null,
    headshot ? 'Headshot Opt' : null,
    recoilControl ? 'Recoil Control' : null
  ].filter(Boolean);
  
  if (enabledFeatures.length > 0) {
    showNotification(`🚀 Launching Free Fire with ${enabledFeatures.length} features enabled`);
  } else {
    showNotification('🚀 Launching Free Fire...');
  }
  
  // Simpan settings
  const settings = {
    aimAssist: aimAssist,
    antiBan: antiBan,
    headshot: headshot,
    recoilControl: recoilControl,
    timestamp: Date.now()
  };
  localStorage.setItem('ffSettings', JSON.stringify(settings));
  
  // REAL LAUNCH CODE - Mencoba berbagai skema URL untuk membuka Free Fire
  const freeFireSchemes = [
    'freefire://',
    'freefiremax://',
    'com.dts.freefireth://',
    'https://freefiremobile.com/',
    'https://play.google.com/store/apps/details?id=com.dts.freefireth',
    'https://apps.apple.com/app/free-fire/id1300096749'
  ];
  
  console.log('🎮 Attempting to launch Free Fire...');
  
  let launchSuccess = false;
  
  // Coba setiap skema sampai berhasil
  for (const scheme of freeFireSchemes) {
    try {
      console.log(`Trying scheme: ${scheme}`);
      
      if (scheme.startsWith('http')) {
        window.open(scheme, '_blank');
        launchSuccess = true;
        break;
      } else {
        window.location.href = scheme;
        setTimeout(() => {
          launchSuccess = true;
        }, 100);
        break;
      }
    } catch (error) {
      console.log(`Failed with scheme ${scheme}:`, error);
      continue;
    }
  }
  
  // Fallback jika semua skema gagal
  setTimeout(() => {
    if (!launchSuccess) {
      console.log('❌ All direct schemes failed, showing fallback message');
      showNotification('📱 Free Fire app not found!\nPlease install Free Fire from your app store.');
      
      if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
        showNotification('📲 For iOS: Open App Store and install Free Fire');
      } else {
        showNotification('📲 For Android: Open Google Play Store and install Free Fire');
      }
    } else {
      console.log('✅ Free Fire launch initiated');
    }
    
    setTimeout(() => {
      showScreen('mainScreen');
      showNotification('✅ Free Fire launch process completed');
    }, 2000);
  }, 1500);
}

// ==============================================
// 5. INITIALIZATION
// ==============================================
document.addEventListener('DOMContentLoaded', async function() {
  console.log('📱 DOM Content Loaded - Starting SaiKuto v2.0...');
  
  // Step 1: Load keys dari keys.json
  console.log('Step 1: Loading keys...');
  await loadKeys();
  
  // Step 2: Check session
  console.log('Step 2: Checking session...');
  checkSession();
  
  // Step 3: Setup event listeners
  console.log('Step 3: Setting up event listeners...');
  setupEventListeners();
  
  // Step 4: Show welcome message
  setTimeout(() => {
    console.log('🎉 SaiKuto v2.0 Ready!');
    console.log(`🔑 Keys loaded: ${VALID_KEYS.length}`);
    console.log(`🌐 Required DNS: ${REQUIRED_DNS}`);
    console.log(`🌐 User Agent: ${navigator.userAgent}`);
  }, 1000);
});

// Setup semua event listeners
function setupEventListeners() {
  // Login input dan button
  const loginInput = document.getElementById('loginKey');
  const dnsInput = document.getElementById('dnsInput');
  const loginBtn = document.querySelector('.login-btn');
  
  if (loginInput) {
    loginInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        console.log('Enter key pressed, checking login...');
        checkLogin();
      }
    });
    
    loginInput.addEventListener('input', () => {
      const keyStatus = document.getElementById('keyStatus');
      if (keyStatus) {
        if (loginInput.value.trim().length > 0) {
          keyStatus.innerHTML = '<i class="fas fa-lock-open" style="color:#ff7a00"></i>';
        } else {
          keyStatus.innerHTML = '<i class="fas fa-lock"></i>';
        }
      }
    });
    
    setTimeout(() => {
      loginInput.focus();
      console.log('🎯 Login input focused');
    }, 800);
  }
  
  // DNS input real-time validation
  if (dnsInput) {
    dnsInput.addEventListener('input', () => {
      const dnsStatus = document.getElementById('dnsStatus');
      const dnsValue = dnsInput.value.trim();
      
      if (dnsStatus) {
        if (dnsValue.length > 0) {
          if (validateDNS(dnsValue)) {
            dnsStatus.innerHTML = '<i class="fas fa-check-circle" style="color:#00ff88"></i>';
            dnsInput.style.borderColor = '#00ff88';
          } else {
            dnsStatus.innerHTML = '<i class="fas fa-times-circle" style="color:#ff0058"></i>';
            dnsInput.style.borderColor = '#ff0058';
          }
        } else {
          dnsStatus.innerHTML = '<i class="fas fa-shield-alt"></i>';
          dnsInput.style.borderColor = 'rgba(255,122,0,0.3)';
        }
      }
    });
  }
  
  if (loginBtn) {
    loginBtn.addEventListener('click', checkLogin);
  }
  
  // Saii button
  const saiiBtn = document.querySelector('.saii-btn');
  if (saiiBtn) {
    saiiBtn.addEventListener('click', (e) => {
      e.preventDefault();
      startSaii();
    });
  }
  
  // Toggle switches
  document.querySelectorAll('.toggle-switch input').forEach(toggle => {
    toggle.addEventListener('change', function() {
      const saved = localStorage.getItem('ffSettings');
      let settings = saved ? JSON.parse(saved) : {};
      
      if (this.id !== 'headshotcrosshair') {
        settings[this.id] = this.checked;
        localStorage.setItem('ffSettings', JSON.stringify(settings));
        console.log(`Toggle ${this.id}: ${this.checked ? 'ON' : 'OFF'}`);
      }
    });
  });
  
  document.querySelectorAll('.card').forEach(card => {
    const text = card.querySelector('h3')?.textContent;
    if (text && (text.includes('Restart') || text.includes('Reboot'))) {
      card.addEventListener('click', function() {
        showNotification(`✅ ${text} completed successfully`);
      });
    }
  });
}

// ==============================================
// 6. OVERRIDE DEFAULT BROWSER FUNCTIONS
// ==============================================
window.alert = function(message) {
  console.log('⚠️ Alert intercepted:', message);
  showNotification(message);
  return undefined;
};

window.confirm = function(message) {
  console.log('❓ Confirm intercepted:', message);
  showNotification(message + ' (Press OK to continue)');
  return true;
};

window.prompt = function(message) {
  console.log('💬 Prompt intercepted:', message);
  showNotification(message);
  return 'user_input';
};

// ==============================================
// 7. ANIMATIONS
// ==============================================
const style = document.createElement('style');
style.textContent = `
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

.keys-info {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
`;
document.head.appendChild(style);
console.log('✅ script.js loaded successfully');