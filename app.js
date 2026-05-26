/**
 * CryptoQR Pro - Bulk Address QR Visualizer & Generator
 * Core JavaScript Logic
 */

// --- Global Application State ---
const state = {
  addresses: [],       // Array of parsed, rendered address items
  activeId: null,      // Currently selected address ID in Option 1 (Inspect View)
  viewMode: 'inspect', // 'inspect' (Option 1) or 'grid' (Option 2)
  gridDensity: 'md'    // 'sm', 'md', or 'lg'
};

// Customizer & Configuration State
const settings = {
  foreground: '#000000',
  background: '#ffffff',
  ecl: 'H',
  logoOverlay: true,
  size: 256,
  defaultNetwork: 'auto'
};

// --- Cryptocurrency Network Registry ---
const COIN_METADATA = {
  btc: { 
    name: 'Bitcoin', 
    code: 'BTC', 
    colorClass: 'coin-btc', 
    iconUrl: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/btc.png' 
  },
  eth: { 
    name: 'Ethereum', 
    code: 'ETH', 
    colorClass: 'coin-eth', 
    iconUrl: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/eth.png' 
  },
  sol: { 
    name: 'Solana', 
    code: 'SOL', 
    colorClass: 'coin-sol', 
    iconUrl: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/sol.png' 
  },
  ada: { 
    name: 'Cardano', 
    code: 'ADA', 
    colorClass: 'coin-ada', 
    iconUrl: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/ada.png' 
  },
  ltc: { 
    name: 'Litecoin', 
    code: 'LTC', 
    colorClass: 'coin-ltc', 
    iconUrl: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/ltc.png' 
  },
  doge: { 
    name: 'Dogecoin', 
    code: 'DOGE', 
    colorClass: 'coin-doge', 
    iconUrl: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/doge.png' 
  },
  xrp: { 
    name: 'Ripple', 
    code: 'XRP', 
    colorClass: 'coin-xrp', 
    iconUrl: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/xrp.png' 
  },
  trx: { 
    name: 'TRON', 
    code: 'TRX', 
    colorClass: 'coin-trx', 
    iconUrl: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/trx.png' 
  },
  sui: { 
    name: 'Sui', 
    code: 'SUI', 
    colorClass: 'coin-sui', 
    iconUrl: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/sui.png' 
  },
  generic: { 
    name: 'Generic / Text', 
    code: 'TXT', 
    colorClass: 'coin-generic', 
    iconUrl: '' 
  }
};

// --- Sample/Demo Address Data Set ---
const DEMO_ADDRESSES = [
  "0x71C7656EC7ab88b098defB751B7401B5f6d8976F (Main Ledger Wallet - ETH)",
  "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa (Satoshi Nakamoto Genesis - BTC)",
  "HN7cAB2182ja7676v4859aSDf898asDF (My Solana Hot Wallet - SOL)",
  "0x7bf69bf6b39a3f2db12f20a1db441e8c757c3e536109961db6e771032df4c3e8 (My Sui Account - SUI)",
  "addr1qy9pr53gup4cd7n675972n83ux8nrc4g6a74kpqp8v144h6x1d8a4f0088s (ADA Staking Pool)",
  "T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb (TRON USDT Escrow)",
  "DF3s91aD829A8sD123F12D459aSDfa8A (Dogecoin Cold Address)"
];

// --- Initializing Functions ---
document.addEventListener('DOMContentLoaded', () => {
  // 1. Setup UI elements & Bind Events
  initUIComponents();
  
  // 2. Load cached addresses or display empty state
  loadCachedState();
  
  // 3. Render Lucide Vector Icons
  lucide.createIcons();
});

function initUIComponents() {
  // Elements
  const textarea = document.getElementById('addressesTextarea');
  const networkSelector = document.getElementById('networkSelector');
  const generateBtn = document.getElementById('generateBtn');
  const loadDemoBtn = document.getElementById('loadDemoBtn');
  const emptyLoadDemoBtn = document.getElementById('emptyLoadDemoBtn');
  const clearBtn = document.getElementById('clearBtn');
  
  const qrColorDark = document.getElementById('qrColorDark');
  const qrColorLight = document.getElementById('qrColorLight');
  const qrEcl = document.getElementById('qrEcl');
  const logoOverlayToggle = document.getElementById('logoOverlayToggle');
  const qrSizeSlider = document.getElementById('qrSizeSlider');
  
  const modeInspectBtn = document.getElementById('modeInspectBtn');
  const modeGridBtn = document.getElementById('modeGridBtn');
  
  const densitySm = document.getElementById('densitySm');
  const densityMd = document.getElementById('densityMd');
  const densityLg = document.getElementById('densityLg');
  
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  
  // -- Action Listeners --
  generateBtn.addEventListener('click', handleGenerateAction);
  
  loadDemoBtn.addEventListener('click', () => loadSampleDataset(textarea));
  emptyLoadDemoBtn.addEventListener('click', () => loadSampleDataset(textarea));
  
  clearBtn.addEventListener('click', handleClearAction);
  
  // -- Live Customizer Adjusters --
  qrColorDark.addEventListener('input', (e) => {
    settings.foreground = e.target.value;
    document.getElementById('darkColorHex').innerText = e.target.value.toUpperCase();
    triggerLiveRebuild();
  });
  
  qrColorLight.addEventListener('input', (e) => {
    settings.background = e.target.value;
    document.getElementById('lightColorHex').innerText = e.target.value.toUpperCase();
    triggerLiveRebuild();
  });
  
  qrEcl.addEventListener('change', (e) => {
    settings.ecl = e.target.value;
    const labels = { L: 'Low (L)', M: 'Medium (M)', Q: 'Quarter (Q)', H: 'High (H)' };
    document.getElementById('eclDisplay').innerText = labels[e.target.value];
    triggerLiveRebuild();
  });
  
  logoOverlayToggle.addEventListener('change', (e) => {
    settings.logoOverlay = e.target.checked;
    triggerLiveRebuild();
  });
  
  qrSizeSlider.addEventListener('input', (e) => {
    settings.size = parseInt(e.target.value);
    document.getElementById('sizeSliderVal').innerText = `${e.target.value}px`;
    triggerLiveRebuild();
  });
  
  networkSelector.addEventListener('change', (e) => {
    settings.defaultNetwork = e.target.value;
  });

  // Real-time Textarea counter
  textarea.addEventListener('input', (e) => {
    const lines = e.target.value.split('\n').filter(line => line.trim() !== '');
    document.getElementById('parsedCountBadge').innerText = `${lines.length} parsed`;
  });
  
  // -- View Selectors --
  modeInspectBtn.addEventListener('click', () => switchViewMode('inspect'));
  modeGridBtn.addEventListener('click', () => switchViewMode('grid'));
  
  // -- Grid Density Controls --
  densitySm.addEventListener('click', () => changeGridDensity('sm'));
  densityMd.addEventListener('click', () => changeGridDensity('md'));
  densityLg.addEventListener('click', () => changeGridDensity('lg'));
  
  // -- Sidebar Resize Drag Handle --
  initSidebarResize();

  // -- Utility actions --
  themeToggleBtn.addEventListener('click', toggleTheme);
}

// --- Theme Switcher Logic ---
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', targetTheme);
  
  const sunIcon = document.getElementById('themeSunIcon');
  const moonIcon = document.getElementById('themeMoonIcon');
  
  if (targetTheme === 'light') {
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
  } else {
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
  }
}

// --- Bulk Inputs Parsing ---
function parseInputText(text) {
  const lines = text.split('\n');
  const parsed = [];
  
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    
    let address = trimmed;
    let label = '';
    
    // Regular expression: Match clean letters and numbers of length 20+ first as the address,
    // then attempt to capture anything inside brackets, braces, parentheses, or trailing hyphens as label.
    // Example: 0x71C7656EC7ab88b098defB751B7401B5f6d8976F (My Ledger)
    const structuredMatch = trimmed.match(/^([a-zA-Z0-9]{20,80})\s*(?:[\(\-\#\/\|]\s*(.+?)\s*\)?\s*)?$/);
    
    if (structuredMatch) {
      address = structuredMatch[1];
      label = structuredMatch[2] ? structuredMatch[2].trim() : '';
    } else {
      // Fallback: search for first whitespace to partition address and label
      const spaceIdx = trimmed.search(/\s/);
      if (spaceIdx !== -1) {
        address = trimmed.substring(0, spaceIdx);
        label = trimmed.substring(spaceIdx + 1).replace(/[\(\)]/g, '').trim();
      }
    }
    
    parsed.push({
      address: address,
      label: label
    });
  });
  
  return parsed;
}

// --- Real-time Address Classifier ---
function detectCoin(address, selectedDefault) {
  if (selectedDefault && selectedDefault !== 'auto') {
    return selectedDefault;
  }
  
  // Rigorous cryptographic format validators
  const btcRegex = /^(?:[13][a-km-zA-HJ-NP-Z1-9]{25,34}|bc1[ac-hj-np-z02-9]{11,71})$/i;
  const ethRegex = /^0x[a-fA-F0-9]{40}$/;
  const solRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  const adaRegex = /^(?:addr1[a-z0-9]{50,110}|Ae2|DdzFF)[a-zA-Z0-9]*$/;
  const ltcRegex = /^(?:[LM][a-km-zA-HJ-NP-Z1-9]{26,33}|ltc1[ac-hj-np-z02-9]{11,71})$/i;
  const dogeRegex = /^D{1}[5-9A-HJ-NP-U1-9]{1}[a-km-zA-HJ-NP-Z1-9]{32}$/;
  const xrpRegex = /^r[0-9a-zA-Z]{24,34}$/;
  const trxRegex = /^T[A-Za-z1-9]{33}$/;
  const suiRegex = /^0x[a-fA-F0-9]{64}$/i;

  if (ethRegex.test(address)) return 'eth';
  if (suiRegex.test(address)) return 'sui';
  if (btcRegex.test(address)) return 'btc';
  if (solRegex.test(address)) return 'sol';
  if (adaRegex.test(address)) return 'ada';
  if (ltcRegex.test(address)) return 'ltc';
  if (dogeRegex.test(address)) return 'doge';
  if (xrpRegex.test(address)) return 'xrp';
  if (trxRegex.test(address)) return 'trx';
  
  return 'generic';
}

// --- Pure Vector Canvas Logo Drawing Engine (100% Offline, 0 CORS, Zero Taint) ---
function drawCoinLogo(ctx, cx, cy, size, coin) {
  ctx.save();
  
  // 1. Draw circular background
  ctx.fillStyle = getCoinBgColor(coin);
  ctx.beginPath();
  ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
  ctx.fill();
  
  // 2. Draw specific coin logo paths inside the circle
  const r = size / 2;
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = size * 0.07;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  switch(coin) {
    case 'btc': {
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(size * 0.6)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('₿', cx + size * 0.02, cy);
      break;
    }

    case 'eth': {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.65);
      ctx.lineTo(cx + r * 0.4, cy);
      ctx.lineTo(cx, cy + r * 0.2);
      ctx.lineTo(cx - r * 0.4, cy);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, cy + r * 0.3);
      ctx.lineTo(cx + r * 0.4, cy + r * 0.05);
      ctx.lineTo(cx, cy + r * 0.7);
      ctx.lineTo(cx - r * 0.4, cy + r * 0.05);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fill();
      break;
    }

    case 'sol': {
      const sw = r * 0.85;
      ctx.fillStyle = '#ffffff';

      ctx.beginPath();
      ctx.moveTo(cx - sw/2 + r * 0.15, cy - r * 0.35);
      ctx.lineTo(cx + sw/2,             cy - r * 0.35);
      ctx.lineTo(cx + sw/2 - r * 0.15,  cy - r * 0.19);
      ctx.lineTo(cx - sw/2,             cy - r * 0.19);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx - sw/2 + r * 0.07,  cy - r * 0.08);
      ctx.lineTo(cx + sw/2 - r * 0.08,  cy - r * 0.08);
      ctx.lineTo(cx + sw/2 - r * 0.23,  cy + r * 0.08);
      ctx.lineTo(cx - sw/2 - r * 0.08,  cy + r * 0.08);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx - sw/2,             cy + r * 0.19);
      ctx.lineTo(cx + sw/2 - r * 0.15,  cy + r * 0.19);
      ctx.lineTo(cx + sw/2,             cy + r * 0.35);
      ctx.lineTo(cx - sw/2 + r * 0.15,  cy + r * 0.35);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'sui': {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.5);
      ctx.bezierCurveTo(cx + r * 0.4, cy - r * 0.2, cx + r * 0.4, cy + r * 0.3, cx, cy + r * 0.6);
      ctx.bezierCurveTo(cx - r * 0.4, cy + r * 0.3, cx - r * 0.4, cy - r * 0.2, cx, cy - r * 0.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = getCoinBgColor(coin);
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.08, cy - r * 0.1);
      ctx.bezierCurveTo(cx + r * 0.32, cy, cx + r * 0.28, cy + r * 0.22, cx + r * 0.05, cy + r * 0.4);
      ctx.bezierCurveTo(cx + r * 0.18, cy + r * 0.22, cx + r * 0.22, cy + r * 0.05, cx + r * 0.08, cy - r * 0.1);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'ada': {
      ctx.fillStyle = '#ffffff';
      const numDots = 12;
      const dotRadius = r * 0.08;

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < numDots; i++) {
        const a = (i * Math.PI * 2) / numDots;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.45, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6 + Math.PI / 6;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r * 0.28, cy + Math.sin(a) * r * 0.28, dotRadius * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'ltc': {
      ctx.fillStyle = '#ffffff';
      ctx.font = `italic bold ${Math.round(size * 0.52)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Ł', cx, cy);
      break;
    }

    case 'doge': {
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(size * 0.55)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Ð', cx, cy);
      break;
    }

    case 'xrp': {
      const nodeR = r * 0.14;
      ctx.fillStyle = '#ffffff';

      [[cx, cy - r * 0.35], [cx - r * 0.3, cy + r * 0.22], [cx + r * 0.3, cy + r * 0.22]].forEach(([nx, ny]) => {
        ctx.beginPath();
        ctx.arc(nx, ny, nodeR, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = size * 0.08;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.35); ctx.lineTo(cx, cy);
      ctx.lineTo(cx - r * 0.3, cy + r * 0.22);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r * 0.3, cy + r * 0.22);
      ctx.stroke();
      break;
    }

    case 'trx': {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = size * 0.04;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.55);
      ctx.lineTo(cx + r * 0.5, cy + r * 0.35);
      ctx.lineTo(cx - r * 0.5, cy + r * 0.35);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.55); ctx.lineTo(cx, cy + r * 0.1);
      ctx.lineTo(cx - r * 0.5, cy + r * 0.35);
      ctx.moveTo(cx, cy + r * 0.1);
      ctx.lineTo(cx + r * 0.5, cy + r * 0.35);
      ctx.stroke();
      break;
    }

    default: {
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(size * 0.42)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = (COIN_METADATA[coin] ? COIN_METADATA[coin].code : 'QR').substring(0, 3);
      ctx.fillText(label, cx, cy);
      break;
    }
  }
  
  ctx.restore();
}

function getCoinBgColor(coin) {
  const colors = {
    btc: '#f7931a',
    eth: '#627eea',
    sol: '#14f195',
    sui: '#6bbfda',
    ada: '#003399',
    ltc: '#bebebe',
    doge: '#ba9f3b',
    xrp: '#23292f',
    trx: '#ef2c28',
    generic: '#64748b'
  };
  return colors[coin] || colors.generic;
}

// --- Asynchronous Concurrent QR Engine ---
async function generateAllQRs(addressesList) {
  const promises = addressesList.map(async (item, i) => {
    const coinKey = detectCoin(item.address, settings.defaultNetwork);
    const coinInfo = COIN_METADATA[coinKey] || COIN_METADATA.generic;
    
    const canvas = document.createElement('canvas');
    
    try {
      // 1. Generate core QR structure using browser-qrcode engine
      await new Promise((resolve, reject) => {
        QRCode.toCanvas(canvas, item.address, {
          width: settings.size,
          margin: 2,
          color: {
            dark: settings.foreground,
            light: settings.background
          },
          errorCorrectionLevel: settings.ecl
        }, (error) => {
          if (error) reject(error);
          else resolve();
        });
      });
      
      // 2. Draw Center Coin Logo Overlay if configured
      if (settings.logoOverlay) {
        const ctx = canvas.getContext('2d');
        const logoSize = canvas.width * 0.22;
        
        // Solid circular backdrop to clear QR dots under the logo
        ctx.fillStyle = settings.background;
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, logoSize / 2 + 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw vector brand logo on canvas (100% offline, 0 CORS, 0 Taint)
        drawCoinLogo(ctx, canvas.width / 2, canvas.height / 2, logoSize, coinKey);
      }
      
      // 3. Export finalized visual to standard base64 png
      return {
        id: `card_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 4)}`,
        address: item.address,
        label: item.label || `${coinInfo.name} Card`,
        coin: coinKey,
        coinName: coinInfo.name,
        coinCode: coinInfo.code,
        colorClass: coinInfo.colorClass,
        qrDataUrl: canvas.toDataURL('image/png')
      };
      
    } catch (err) {
      console.error("Critical rendering fail for:", item.address, err);
      return {
        id: `card_fail_${i}`,
        address: item.address,
        label: 'Error Rendering',
        coin: 'generic',
        coinName: 'Failed',
        coinCode: 'ERR',
        colorClass: 'coin-generic',
        qrDataUrl: ''
      };
    }
  });
  
  return Promise.all(promises);
}

// --- Handler Actions ---
async function handleGenerateAction() {
  const textarea = document.getElementById('addressesTextarea');
  const text = textarea.value.trim();
  
  if (!text) {
    showToast("Please enter or paste at least one address first.", "error");
    return;
  }
  
  const parsedInputs = parseInputText(text);
  
  if (parsedInputs.length === 0) {
    showToast("Unable to detect any valid address patterns.", "error");
    return;
  }
  
  showToast(`Rendering ${parsedInputs.length} QR cards concurrently...`, "info");
  
  try {
    const renderedItems = await generateAllQRs(parsedInputs);
    
    state.addresses = renderedItems;
    
    // Auto-select first item for option 1 Master-Detail pane
    if (renderedItems.length > 0) {
      state.activeId = renderedItems[0].id;
    }
    
    // Save state locally
    saveStateToCache();
    
    // Redraw screen
    renderAppDashboard();
    
    showToast(`Successfully created ${renderedItems.length} QR codes!`, "success");
  } catch (error) {
    console.error(error);
    showToast("Rendering failed. Review inputs and try again.", "error");
  }
}

// Live adjust settings and instantly recreate QRs in background without clearing user labels
async function triggerLiveRebuild() {
  if (state.addresses.length === 0) return;
  
  const rebuildList = state.addresses.map(item => ({
    address: item.address,
    label: item.label
  }));
  
  try {
    const updatedQRs = await generateAllQRs(rebuildList);
    
    // Preserve IDs to prevent active list select jumping
    updatedQRs.forEach((newCard, idx) => {
      newCard.id = state.addresses[idx].id;
    });
    
    state.addresses = updatedQRs;
    saveStateToCache();
    
    // Smooth partial redraw depending on viewMode
    if (state.viewMode === 'inspect') {
      // Re-draw active pane detail card instantly
      renderInspectDetail();
      // Keep master navigation scroll position by just updating base64 img inside active elements
      state.addresses.forEach(item => {
        const itemLi = document.getElementById(`li_${item.id}`);
        if (itemLi) {
          // If active, we don't strictly need to refresh list element thumbnail as it is small,
          // but we can if we want. For now, detail card represents the live style accurately.
        }
      });
    } else {
      // Re-draw Grid items
      renderGridView();
    }
    
  } catch (error) {
    console.error("Live styling rebuild failed", error);
  }
}

function handleClearAction() {
  document.getElementById('addressesTextarea').value = '';
  document.getElementById('parsedCountBadge').innerText = '0 parsed';
  
  state.addresses = [];
  state.activeId = null;
  
  localStorage.removeItem('cryptoqr_addresses');
  
  renderAppDashboard();
  showToast("Workspace successfully cleared.", "success");
}

function loadSampleDataset(textarea) {
  textarea.value = DEMO_ADDRESSES.join('\n');
  document.getElementById('parsedCountBadge').innerText = `${DEMO_ADDRESSES.length} parsed`;
  
  showToast("Demo wallets successfully loaded!", "success");
  
  // Trigger generation automatically
  handleGenerateAction();
}

// --- View Switcher Operations ---
function switchViewMode(mode) {
  state.viewMode = mode;
  
  // Style Tab switches
  const modeInspectBtn = document.getElementById('modeInspectBtn');
  const modeGridBtn = document.getElementById('modeGridBtn');
  const gridDensityControl = document.getElementById('gridDensityControl');
  
  if (mode === 'inspect') {
    modeInspectBtn.classList.add('active');
    modeGridBtn.classList.remove('active');
    gridDensityControl.style.display = 'none';
  } else {
    modeInspectBtn.classList.remove('active');
    modeGridBtn.classList.add('active');
    gridDensityControl.style.display = 'flex';
  }
  
  // Save state cache
  localStorage.setItem('cryptoqr_viewMode', mode);
  
  renderAppDashboard();
}

function changeGridDensity(density) {
  state.gridDensity = density;
  
  const densitySm = document.getElementById('densitySm');
  const densityMd = document.getElementById('densityMd');
  const densityLg = document.getElementById('densityLg');
  
  [densitySm, densityMd, densityLg].forEach(btn => btn.classList.remove('active'));
  
  const grid = document.getElementById('qrDisplayGrid');
  grid.className = 'grid-container'; // clear prior density classes
  
  if (density === 'sm') {
    densitySm.classList.add('active');
    grid.classList.add('grid-sm');
  } else if (density === 'md') {
    densityMd.classList.add('active');
    grid.classList.add('grid-md');
  } else {
    densityLg.classList.add('active');
    grid.classList.add('grid-lg');
  }
  
  localStorage.setItem('cryptoqr_density', density);
}

// --- Clipboard Copier Helper ---
function copyTextToClipboard(text, displayName = "Address") {
  if (!navigator.clipboard) {
    fallbackCopyTextToClipboard(text, displayName);
    return;
  }
  
  navigator.clipboard.writeText(text).then(() => {
    showToast(`${displayName} copied to clipboard!`, "success");
  }, (err) => {
    console.error('Could not copy text: ', err);
    showToast("Failed to copy address.", "error");
  });
}

function fallbackCopyTextToClipboard(text, displayName) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.top = "0";
  textArea.style.left = "0";
  textArea.style.position = "fixed";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  
  try {
    const successful = document.execCommand('copy');
    if (successful) {
      showToast(`${displayName} copied to clipboard!`, "success");
    } else {
      showToast("Failed to copy address.", "error");
    }
  } catch (err) {
    showToast("Failed to copy address.", "error");
  }
  
  document.body.removeChild(textArea);
}

// --- Individual Download Helper ---
function triggerImageDownload(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast(`Downloaded QR card: ${filename}`, "success");
}

// --- Main Drawing Dashboard Render Engine ---
function renderAppDashboard() {
  const emptyState = document.getElementById('emptyState');
  const resultControlBar = document.getElementById('resultControlBar');
  const viewInspectContainer = document.getElementById('viewInspectContainer');
  const viewGridContainer = document.getElementById('viewGridContainer');
  
  if (state.addresses.length === 0) {
    // Show empty screen
    emptyState.style.display = 'flex';
    resultControlBar.style.display = 'none';
    viewInspectContainer.classList.remove('active');
    viewGridContainer.classList.remove('active');
    return;
  }
  
  // Hide empty screen
  emptyState.style.display = 'none';
  resultControlBar.style.display = 'flex';
  
  if (state.viewMode === 'inspect') {
    viewInspectContainer.classList.add('active');
    viewGridContainer.classList.remove('active');
    renderInspectListView();
  } else {
    viewInspectContainer.classList.remove('active');
    viewGridContainer.classList.add('active');
    renderGridView();
  }
  
  // Initialize dynamic vector SVGs loaded via Lucide
  lucide.createIcons();
}

// =========================================
// Option 1: Master-Detail List View Render
// =========================================
function renderInspectListView() {
  const navList = document.getElementById('masterNavList');
  navList.innerHTML = '';
  
  state.addresses.forEach((item) => {
    const btn = document.createElement('button');
    btn.className = `master-list-item ${state.activeId === item.id ? 'active' : ''}`;
    btn.id = `li_${item.id}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', state.activeId === item.id ? 'true' : 'false');
    
    // Get short address format: e.g., 0x71C7...8976F
    const startStr = item.address.slice(0, 8);
    const endStr = item.address.slice(-6);
    const shortAddress = `${startStr}...${endStr}`;
    
    btn.innerHTML = `
      <div class="item-left">
        <div class="item-avatar">
          ${item.coinCode}
        </div>
        <div class="item-meta">
          <span class="item-title">${item.label}</span>
          <span class="item-subtitle">${shortAddress}</span>
        </div>
      </div>
      <span class="coin-badge ${item.colorClass}">${item.coinCode}</span>
    `;
    
    btn.addEventListener('click', () => {
      // De-select prior active
      const activeLi = navList.querySelector('.master-list-item.active');
      if (activeLi) {
        activeLi.classList.remove('active');
        activeLi.setAttribute('aria-selected', 'false');
      }
      
      // Select new active
      state.activeId = item.id;
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      
      renderInspectDetail();
    });
    
    navList.appendChild(btn);
  });
  
  // Always trigger the inspector details block
  renderInspectDetail();
}

function renderInspectDetail() {
  const inspector = document.getElementById('activeInspectCard');
  const activeItem = state.addresses.find(item => item.id === state.activeId);
  
  if (!activeItem) {
    inspector.innerHTML = `
      <div style="padding: 40px; text-align: center; color: var(--text-muted);">
        <i data-lucide="info" style="width: 48px; height: 48px; margin-bottom: 12px; stroke-width: 1.5;"></i>
        <p>Please select an address from the left pane.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }
  
  const coinMeta = COIN_METADATA[activeItem.coin] || COIN_METADATA.generic;
  const logoHTML = coinMeta.iconUrl 
    ? `<img src="${coinMeta.iconUrl}" alt="${activeItem.coinName}" onerror="this.style.display='none'">`
    : `<span style="font-weight:700; font-size:1rem; color:var(--text-secondary);">${activeItem.coinCode}</span>`;
    
  inspector.innerHTML = `
    <div class="detail-header">
      <div class="detail-coin-logo">
        ${logoHTML}
      </div>
      <h3 class="detail-coin-name">${activeItem.label}</h3>
      <span class="coin-badge ${activeItem.colorClass}" style="font-size:0.75rem; padding: 4px 10px;">${activeItem.coinName} (${activeItem.coinCode})</span>
    </div>

    <!-- Interactive Canvas Wrapper -->
    <div class="qr-frame" id="detailCanvasWrapper">
      <img src="${activeItem.qrDataUrl}" alt="QR Code" style="width:100%; height:auto; display:block;">
    </div>

    <!-- Display Address Copy board -->
    <div class="detail-address-container">
      <span class="detail-address-text" id="detailAddressStr">${activeItem.address}</span>
      <button class="btn btn-icon-only" id="detailCopyShortcut" style="flex-shrink:0; width:36px; height:36px;" title="Copy to clipboard">
        <i data-lucide="copy" style="width:16px; height:16px;"></i>
      </button>
    </div>

    <div class="detail-actions">
      <button class="btn" id="detailCopyBtn">
        <i data-lucide="copy"></i> Copy Address
      </button>
      <button class="btn btn-primary" id="detailDownloadBtn">
        <i data-lucide="download"></i> Save QR (PNG)
      </button>
    </div>
  `;
  
  // Re-run icons for dynamically created nodes
  lucide.createIcons();
  
  // Attach button action nodes inside inspector
  document.getElementById('detailCopyShortcut').addEventListener('click', () => {
    copyTextToClipboard(activeItem.address, "Wallet Address");
  });
  
  document.getElementById('detailCopyBtn').addEventListener('click', () => {
    copyTextToClipboard(activeItem.address, "Wallet Address");
  });
  
  document.getElementById('detailDownloadBtn').addEventListener('click', () => {
    const filename = `${activeItem.label.toLowerCase().replace(/\s+/g, '_')}_qr.png`;
    triggerImageDownload(activeItem.qrDataUrl, filename);
  });
}

// =========================================
// Option 2: Grid View Render Engine
// =========================================
function renderGridView() {
  const grid = document.getElementById('qrDisplayGrid');
  grid.innerHTML = '';
  
  state.addresses.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'crypto-card';
    
    const coinMeta = COIN_METADATA[item.coin] || COIN_METADATA.generic;
    const logoHTML = coinMeta.iconUrl 
      ? `<img src="${coinMeta.iconUrl}" alt="${item.coinName}" onerror="this.style.display='none'">`
      : `<span style="font-weight:700; font-size:0.75rem; color:var(--text-secondary);">${item.coinCode}</span>`;
      
    card.innerHTML = `
      <div class="card-top">
        <div class="card-coin-info">
          <div class="card-coin-logo">
            ${logoHTML}
          </div>
          <span class="card-coin-name">${item.label}</span>
        </div>
        <span class="coin-badge ${item.colorClass}">${item.coinCode}</span>
      </div>

      <div class="card-qr-frame">
        <img src="${item.qrDataUrl}" alt="QR Code" style="width:100%; height:auto; display:block;">
      </div>

      <button class="card-address-badge" title="${item.address}">
        ${item.address.slice(0, 8)}...${item.address.slice(-6)}
      </button>

      <div class="card-actions">
        <button class="btn" id="copy_${item.id}" title="Copy Address">
          <i data-lucide="copy" style="width:14px; height:14px;"></i> Copy
        </button>
        <button class="btn btn-primary" id="dl_${item.id}" title="Save QR Image">
          <i data-lucide="download" style="width:14px; height:14px;"></i> Save
        </button>
      </div>
    `;
    
    grid.appendChild(card);
    
    // Bind interactions specifically for this grid card
    card.querySelector('.card-address-badge').addEventListener('click', () => {
      copyTextToClipboard(item.address, "Wallet Address");
    });
    
    document.getElementById(`copy_${item.id}`).addEventListener('click', () => {
      copyTextToClipboard(item.address, "Wallet Address");
    });
    
    document.getElementById(`dl_${item.id}`).addEventListener('click', () => {
      const filename = `${item.label.toLowerCase().replace(/\s+/g, '_')}_qr.png`;
      triggerImageDownload(item.qrDataUrl, filename);
    });
  });
}

// --- Toast System ---
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const icons = {
    success: 'check-circle',
    error: 'alert-triangle',
    info: 'info'
  };
  const icon = icons[type] || 'info';
  
  toast.innerHTML = `
    <i data-lucide="${icon}" style="stroke-width:2; flex-shrink:0;"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  lucide.createIcons(); // trigger icons instantly inside new toast
  
  // Self-destroy timers
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 3200);
}

// --- Serialization & Caching ---
function saveStateToCache() {
  try {
    const rawData = state.addresses.map(item => ({
      address: item.address,
      label: item.label
    }));
    localStorage.setItem('cryptoqr_addresses', JSON.stringify(rawData));
  } catch (err) {
    console.error("Local storage saving failed", err);
  }
}

// --- Sidebar Resize Drag Handle ---
function initSidebarResize() {
  const handle = document.getElementById('sidebarResizeHandle');
  const dashboard = document.querySelector('.dashboard-grid');
  
  if (!handle || !dashboard) return;
  
  // Restore saved width
  const savedWidth = localStorage.getItem('cryptoqr_sidebarWidth');
  if (savedWidth) {
    dashboard.style.setProperty('--sidebar-width', savedWidth);
  }
  
  let isDragging = false;
  let startX = 0;
  let startWidth = 0;
  
  function onMouseDown(e) {
    isDragging = true;
    startX = e.clientX;
    
    // Get current sidebar width (computed pixel value)
    const sidebar = document.querySelector('.sidebar-panel');
    startWidth = sidebar.getBoundingClientRect().width;
    
    handle.classList.add('dragging');
    document.body.classList.add('resizing');
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    e.preventDefault();
  }
  
  function onMouseMove(e) {
    if (!isDragging) return;
    
    const deltaX = e.clientX - startX;
    const newWidth = Math.max(280, Math.min(800, startWidth + deltaX));
    
    dashboard.style.setProperty('--sidebar-width', `${newWidth}px`);
  }
  
  function onMouseUp() {
    if (!isDragging) return;
    isDragging = false;
    
    handle.classList.remove('dragging');
    document.body.classList.remove('resizing');
    
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
    
    // Save to localStorage
    const width = dashboard.style.getPropertyValue('--sidebar-width');
    if (width) {
      localStorage.setItem('cryptoqr_sidebarWidth', width);
    }
  }
  
  handle.addEventListener('mousedown', onMouseDown);
  
  // Also support touch devices
  handle.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
      clientX: touch.clientX,
      clientY: touch.clientY,
    });
    handle.dispatchEvent(mouseEvent);
    e.preventDefault();
  }, { passive: false });
}

async function loadCachedState() {
  try {
    // 1. Recover View settings
    const cachedView = localStorage.getItem('cryptoqr_viewMode');
    if (cachedView) {
      state.viewMode = cachedView;
      const modeInspectBtn = document.getElementById('modeInspectBtn');
      const modeGridBtn = document.getElementById('modeGridBtn');
      const gridDensityControl = document.getElementById('gridDensityControl');
      
      if (cachedView === 'inspect') {
        modeInspectBtn.classList.add('active');
        modeGridBtn.classList.remove('active');
        gridDensityControl.style.display = 'none';
      } else {
        modeInspectBtn.classList.remove('active');
        modeGridBtn.classList.add('active');
        gridDensityControl.style.display = 'flex';
      }
    }
    
    const cachedDensity = localStorage.getItem('cryptoqr_density');
    if (cachedDensity) {
      state.gridDensity = cachedDensity;
      changeGridDensity(cachedDensity);
    }
    
    // 2. Recover addresses list
    const cachedData = localStorage.getItem('cryptoqr_addresses');
    if (cachedData) {
      const parsedList = JSON.parse(cachedData);
      
      if (parsedList && parsedList.length > 0) {
        // Load into textarea for visual persistence
        const textarea = document.getElementById('addressesTextarea');
        textarea.value = parsedList.map(item => {
          return item.label ? `${item.address} (${item.label})` : item.address;
        }).join('\n');
        
        document.getElementById('parsedCountBadge').innerText = `${parsedList.length} parsed`;
        
        // Re-generate QRs to load canvas caches dynamically
        const restoredQRs = await generateAllQRs(parsedList);
        state.addresses = restoredQRs;
        state.activeId = restoredQRs[0].id;
        
        renderAppDashboard();
      }
    }
  } catch (e) {
    console.error("Failed to restore app history", e);
  }
}
