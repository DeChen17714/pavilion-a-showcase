// PAVILION A B2B Bullion & Logistics Interactive Showcase Application Logic

let baseGoldRateG = 454.126; // RM per gram (Spot Buy)
let baseGoldRateTael = 17166.00; // RM per tael (Spot Buy)
let currentTradeMode = 'BUY'; // 'BUY' or 'SELL'
let mobileTradeMode = 'BUY'; // 'BUY' or 'SELL'

document.addEventListener('DOMContentLoaded', () => {
  initTicker();
  initCalculator();
  initTradeTabs();
  initAppSwitcher();
  initDoTracker();
});

// 1. Live Gold Spot Ticker Simulator
function initTicker() {
  const goldPriceElem = document.getElementById('live-gold-gram');
  const goldTaelElem = document.getElementById('live-gold-tael');
  const mobileGoldElem = document.getElementById('mobile-spot-val');
  const mobTaelElem = document.getElementById('mobile-tael-val');

  setInterval(() => {
    // Random micro fluctuation between -0.08% and +0.08%
    const changeFactor = 1 + (Math.random() * 0.0016 - 0.0008);
    baseGoldRateG = parseFloat((baseGoldRateG * changeFactor).toFixed(3));
    baseGoldRateTael = parseFloat((baseGoldRateG * 37.7994).toFixed(2));

    if (goldPriceElem) goldPriceElem.textContent = `RM ${baseGoldRateG.toFixed(3)} / g`;
    if (goldTaelElem) goldTaelElem.textContent = `RM ${baseGoldRateTael.toLocaleString()} / tael`;
    if (mobileGoldElem) mobileGoldElem.textContent = `RM ${baseGoldRateG.toFixed(3)}`;
    if (mobTaelElem) mobTaelElem.textContent = `RM ${baseGoldRateTael.toLocaleString()}`;

    updateCalcSubtotal();
    updateMobileCalc();
  }, 3500);
}

// 2. Buy vs Sell Mode Switching & Calculator
function initTradeTabs() {
  const buyTab = document.getElementById('tab-buy');
  const sellTab = document.getElementById('tab-sell');

  if (buyTab) {
    buyTab.addEventListener('click', () => setTradeMode('BUY'));
  }
  if (sellTab) {
    sellTab.addEventListener('click', () => setTradeMode('SELL'));
  }
}

function setTradeMode(mode) {
  currentTradeMode = mode;
  const buyTab = document.getElementById('tab-buy');
  const sellTab = document.getElementById('tab-sell');
  const lockBtn = document.getElementById('btn-lock-spot');
  const summaryLabel = document.getElementById('lbl-summary-total');

  if (mode === 'BUY') {
    if (buyTab) { buyTab.className = 'trade-tab active-buy'; }
    if (sellTab) { sellTab.className = 'trade-tab'; }
    if (lockBtn) {
      lockBtn.className = 'btn btn-primary';
      lockBtn.innerHTML = '<i class="fas fa-lock"></i> LOCK IN SPOT BUY (PURCHASE)';
    }
    if (summaryLabel) summaryLabel.textContent = 'Est. Total Purchase Lock:';
  } else {
    if (sellTab) { sellTab.className = 'trade-tab active-sell'; }
    if (buyTab) { buyTab.className = 'trade-tab'; }
    if (lockBtn) {
      lockBtn.className = 'btn btn-sell';
      lockBtn.innerHTML = '<i class="fas fa-bolt"></i> LOCK IN SPOT SELL (LIQUIDATION)';
    }
    if (summaryLabel) summaryLabel.textContent = 'Est. Net Liquidation Payout:';
  }

  updateCalcSubtotal();
}

function initCalculator() {
  const productSelect = document.getElementById('calc-product');
  const qtyInput = document.getElementById('calc-qty');
  
  if (productSelect) productSelect.addEventListener('change', updateCalcSubtotal);
  if (qtyInput) qtyInput.addEventListener('input', updateCalcSubtotal);

  updateCalcSubtotal();
}

function updateCalcSubtotal() {
  const productSelect = document.getElementById('calc-product');
  const qtyInput = document.getElementById('calc-qty');
  const subtotalElem = document.getElementById('calc-subtotal');
  const totalElem = document.getElementById('calc-total');
  const weightGramElem = document.getElementById('calc-weight-gram');
  const discountRow = document.getElementById('calc-discount-row');

  if (!productSelect || !qtyInput) return;

  const selectedOption = productSelect.options[productSelect.selectedIndex];
  const weightG = parseFloat(selectedOption.dataset.weight || 5);
  const premium = parseFloat(selectedOption.dataset.premium || 0);
  const qty = parseInt(qtyInput.value) || 1;

  const totalGrams = weightG * qty;
  
  // Calculate Rate: Buy rate vs Sell rate (Sell rate has 0.8% bid-ask spread margin)
  const activeRate = currentTradeMode === 'BUY' ? baseGoldRateG : (baseGoldRateG * 0.992);
  const rawMetalVal = totalGrams * activeRate;
  const totalPremium = currentTradeMode === 'BUY' ? (premium * qty) : 0;
  const grandTotal = currentTradeMode === 'BUY' ? (rawMetalVal + totalPremium - 450) : rawMetalVal;

  if (weightGramElem) weightGramElem.textContent = `${totalGrams} g`;
  if (subtotalElem) subtotalElem.textContent = `RM ${rawMetalVal.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (totalElem) totalElem.textContent = `RM ${grandTotal.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  
  if (discountRow) {
    if (currentTradeMode === 'BUY') {
      discountRow.style.display = 'flex';
    } else {
      discountRow.style.display = 'none';
    }
  }
}

// 3. Mobile App Screen Switcher Simulator
const mobileScreens = {
  home: `
    <div class="mobile-app-header">
      <div class="mobile-brand">
        <div class="mobile-brand-icon">PA</div>
        <div class="mobile-brand-title">PA Master</div>
      </div>
      <span class="badge-live">LIVE</span>
    </div>
    
    <div class="spot-banner-mobile">
      <div style="font-size: 0.75rem; color: var(--text-muted);">Spot Gold (XAU/MYR)</div>
      <div class="spot-rate-big" id="mobile-spot-val">RM ${baseGoldRateG.toFixed(3)}</div>
      <div style="font-size: 0.8rem; color: var(--gold-primary); font-weight: 700;" id="mobile-tael-val">RM ${baseGoldRateTael.toLocaleString()} / tael</div>
    </div>

    <div style="margin-bottom: 16px;">
      <div style="font-size: 0.85rem; font-weight: 800; margin-bottom: 10px; color: #ffffff;">Quick Actions</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        <button class="btn btn-primary" style="padding: 10px; font-size: 0.8rem; justify-content: center;" onclick="switchMobileTab('trade')">⚡ Instant Lock</button>
        <button class="btn btn-outline" style="padding: 10px; font-size: 0.8rem; justify-content: center;" onclick="switchMobileTab('do')">📦 Track DO</button>
      </div>
    </div>

    <div style="font-size: 0.85rem; font-weight: 800; margin-bottom: 10px; color: #ffffff;">Live Gold Products</div>
    <div style="display: flex; flex-direction: column; gap: 10px;">
      <div style="background: var(--bg-card); border: 1px solid var(--border-light); border-radius: 12px; padding: 10px 12px; display: flex; align-items: center; gap: 12px;">
        <img src="assets/fortuna_bar_thumb.jpg" class="gold-product-thumb" alt="Fortuna 5g Bar">
        <div style="flex: 1;">
          <div style="font-weight: 800; font-size: 0.85rem; color: #ffffff;">Fortuna Minted Bar 5g</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">999.9 Fine Gold</div>
        </div>
        <div style="text-align: right;">
          <div style="font-weight: 800; color: var(--gold-primary); font-size: 0.85rem;">RM 2,503.89</div>
          <span style="font-size: 0.7rem; color: var(--gain-green); font-weight: 700;">+0.42%</span>
        </div>
      </div>

      <div style="background: var(--bg-card); border: 1px solid var(--border-light); border-radius: 12px; padding: 10px 12px; display: flex; align-items: center; gap: 12px;">
        <img src="assets/pamp_bar_thumb.jpg" class="gold-product-thumb" alt="PAMP 50g Bar">
        <div style="flex: 1;">
          <div style="font-weight: 800; font-size: 0.85rem; color: #ffffff;">PAMP Casting Bar 50g</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">999.9 Bullion</div>
        </div>
        <div style="text-align: right;">
          <div style="font-weight: 800; color: var(--gold-primary); font-size: 0.85rem;">RM 23,538.98</div>
          <span style="font-size: 0.7rem; color: var(--gain-green); font-weight: 700;">+0.38%</span>
        </div>
      </div>
    </div>
  `,
  
  trade: `
    <div style="font-size: 1.1rem; font-weight: 900; margin-bottom: 16px; color: #ffffff;">Spot Order Lock-In</div>
    
    <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 14px; padding: 16px; margin-bottom: 16px;">
      <div style="display: flex; gap: 8px; margin-bottom: 14px;">
        <button id="mob-btn-buy" style="flex: 1; padding: 8px; background: var(--gold-gradient); border: none; border-radius: 6px; font-weight: 800; color: #0b0f19; cursor: pointer;" onclick="toggleMobileTradeMode('BUY')">BUY GOLD</button>
        <button id="mob-btn-sell" style="flex: 1; padding: 8px; background: transparent; border: 1px solid var(--border-light); border-radius: 6px; font-weight: 700; color: var(--text-muted); cursor: pointer;" onclick="toggleMobileTradeMode('SELL')">SELL GOLD</button>
      </div>

      <div style="margin-bottom: 12px;">
        <label style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 4px; font-weight: 600;">Subaccount</label>
        <select style="width: 100%; padding: 8px; background: var(--bg-input); border: 1px solid var(--border-light); color: #ffffff; border-radius: 6px; font-size: 0.85rem; font-weight: 600;">
          <option>Conteoh (Main B2B Account)</option>
          <option>Penang Branch Subaccount</option>
        </select>
      </div>

      <div style="margin-bottom: 12px;">
        <label style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 4px; font-weight: 600;">Order Type</label>
        <select style="width: 100%; padding: 8px; background: var(--bg-input); border: 1px solid var(--border-light); color: #ffffff; border-radius: 6px; font-size: 0.85rem; font-weight: 600;">
          <option>Spot Instant Lock (XAU/MYR)</option>
          <option>Limit Order</option>
        </select>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 4px; font-weight: 600;">Weight (Grams XAU)</label>
        <input type="number" id="mob-weight-input" value="50" oninput="updateMobileCalc()" style="width: 100%; padding: 8px; background: var(--bg-input); border: 1px solid var(--border-light); color: var(--gold-primary); font-weight: 800; border-radius: 6px; font-size: 1rem; font-family: var(--font-mono);">
      </div>

      <div id="mob-calc-summary" style="background: rgba(245,192,101,0.08); border: 1px dashed var(--border-color); padding: 10px; border-radius: 8px; font-size: 0.8rem; margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between;">
          <span>Lock Rate:</span>
          <span style="font-weight: 700; color: var(--gold-primary);" id="mob-lock-rate">RM ${baseGoldRateG.toFixed(3)}/g</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-weight: 800; font-size: 0.9rem; margin-top: 4px;">
          <span id="mob-lbl-total">Est. Total:</span>
          <span style="color: var(--gold-primary);" id="mob-total-val">RM ${(baseGoldRateG * 50).toLocaleString('en-MY', {minimumFractionDigits:2})}</span>
        </div>
      </div>

      <button id="mob-btn-action" class="btn btn-primary" style="width: 100%; justify-content: center; padding: 12px; font-size: 0.9rem;" onclick="submitMobileOrder()">🔒 CONFIRM SPOT LOCK</button>
    </div>
  `,

  orders: `
    <div style="font-size: 1.1rem; font-weight: 900; margin-bottom: 16px; color: #ffffff;">B2B Order History</div>
    
    <div style="display: flex; flex-direction: column; gap: 12px;">
      <div style="background: var(--bg-card); border: 1px solid var(--border-light); border-radius: 12px; padding: 14px;">
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 4px;">
          <span>PAB25081806072926</span>
          <span style="color: var(--gain-green); background: rgba(16,185,129,0.15); padding: 2px 6px; border-radius: 4px; font-weight: 700;">BOOKED</span>
        </div>
        <div style="font-weight: 900; font-size: 1rem; color: var(--gold-primary);">608.470 XAU</div>
        <div style="display: flex; justify-content: space-between; font-size: 0.8rem; margin-top: 6px; color: #ffffff;">
          <span>Rate: RM 450.529/g</span>
          <span style="font-weight: 800;">RM 274,133.38</span>
        </div>
      </div>

      <div style="background: var(--bg-card); border: 1px solid var(--border-light); border-radius: 12px; padding: 14px;">
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 4px;">
          <span>ASO25081503225073</span>
          <span style="color: var(--loss-red); background: rgba(239,68,68,0.15); padding: 2px 6px; border-radius: 4px; font-weight: 700;">CANCELLED</span>
        </div>
        <div style="font-weight: 900; font-size: 1rem; color: #ffffff;">10.000 XAU</div>
        <div style="display: flex; justify-content: space-between; font-size: 0.8rem; margin-top: 6px; color: #ffffff;">
          <span>Rate: RM 455.894/g</span>
          <span>RM 4,558.94</span>
        </div>
      </div>
    </div>
  `,

  do: `
    <div style="font-size: 1.1rem; font-weight: 900; margin-bottom: 16px; color: #ffffff;">Parcel King Delivery Orders</div>
    
    <div style="display: flex; flex-direction: column; gap: 12px;">
      <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 14px; overflow: hidden;">
        <img src="assets/armored_transport.jpg" style="width: 100%; height: 110px; object-fit: cover; border-radius: 8px; margin-bottom: 10px;" alt="Armored Transport Truck">
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 6px;">
          <span style="font-weight: 800; color: var(--gold-primary);">CDO2025080001</span>
          <span style="color: var(--gain-green); background: rgba(16,185,129,0.15); padding: 2px 6px; border-radius: 4px; font-weight: 700;">COLLECTED</span>
        </div>
        <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px;">📍 Delivery: Taman Ekoperniagaan, Johor Bahru</div>
        <div style="font-size: 0.85rem; font-weight: 800; color: #ffffff;">Weight: 116.69 XAU (3 Items)</div>
      </div>

      <div style="background: var(--bg-card); border: 1px solid var(--border-light); border-radius: 12px; padding: 14px; overflow: hidden;">
        <div style="display: flex; gap: 10px; align-items: center; margin-bottom: 10px;">
          <img src="assets/parcel_king_logo.jpg" style="width: 38px; height: 38px; object-fit: cover; border-radius: 8px; border: 1px solid var(--gold-primary);" alt="Parcel King Logo">
          <div>
            <div style="font-weight: 800; font-size: 0.85rem; color: #ffffff;">Parcel King Vault Transit</div>
            <div style="font-size: 0.7rem; color: var(--text-muted);">GPS Escort Unit #7</div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 6px;">
          <span style="font-weight: 800; color: var(--gold-primary);">CDO2025070003</span>
          <span style="color: #f59e0b; background: rgba(245,158,11,0.15); padding: 2px 6px; border-radius: 4px; font-weight: 700;">IN ARMORED TRANSIT</span>
        </div>
        <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px;">🚚 Parcel King Vault -> Retail Branch</div>
        <div style="font-size: 0.85rem; font-weight: 800; color: #ffffff;">Weight: 2.56 XAU (1 PO)</div>
      </div>
    </div>
  `
};

function initAppSwitcher() {
  const viewport = document.getElementById('mobile-app-viewport');
  if (viewport) viewport.innerHTML = mobileScreens.home;
}

function switchMobileTab(tabKey) {
  const viewport = document.getElementById('mobile-app-viewport');
  if (!viewport || !mobileScreens[tabKey]) return;

  viewport.innerHTML = mobileScreens[tabKey];

  document.querySelectorAll('.app-nav-item').forEach(item => item.classList.remove('active'));
  document.querySelectorAll('.screen-btn').forEach(btn => btn.classList.remove('active'));

  const activeNav = document.getElementById(`nav-${tabKey}`);
  const activeBtn = document.getElementById(`btn-screen-${tabKey}`);

  if (activeNav) activeNav.classList.add('active');
  if (activeBtn) activeBtn.classList.add('active');
}

function toggleMobileTradeMode(mode) {
  mobileTradeMode = mode;
  const buyBtn = document.getElementById('mob-btn-buy');
  const sellBtn = document.getElementById('mob-btn-sell');
  const rateElem = document.getElementById('mob-lock-rate');
  const totalLbl = document.getElementById('mob-lbl-total');
  const totalVal = document.getElementById('mob-total-val');
  const actionBtn = document.getElementById('mob-btn-action');

  if (mode === 'BUY') {
    if (buyBtn) {
      buyBtn.style.background = 'var(--gold-gradient)';
      buyBtn.style.color = '#0b0f19';
      buyBtn.style.border = 'none';
      buyBtn.style.fontWeight = '800';
    }
    if (sellBtn) {
      sellBtn.style.background = 'transparent';
      sellBtn.style.color = 'var(--text-muted)';
      sellBtn.style.border = '1px solid var(--border-light)';
      sellBtn.style.fontWeight = '700';
    }
    if (rateElem) rateElem.textContent = `RM ${baseGoldRateG.toFixed(3)}/g`;
    if (totalLbl) totalLbl.textContent = 'Est. Purchase Total:';
    if (totalVal) totalVal.textContent = `RM ${(baseGoldRateG * 50).toLocaleString('en-MY', {minimumFractionDigits:2})}`;
    if (actionBtn) {
      actionBtn.className = 'btn btn-primary';
      actionBtn.innerHTML = '🔒 CONFIRM SPOT LOCK';
    }
  } else {
    if (buyBtn) {
      buyBtn.style.background = 'transparent';
      buyBtn.style.color = 'var(--text-muted)';
      buyBtn.style.border = '1px solid var(--border-light)';
      buyBtn.style.fontWeight = '700';
    }
    if (sellBtn) {
      sellBtn.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
      sellBtn.style.color = '#ffffff';
      sellBtn.style.border = 'none';
      sellBtn.style.fontWeight = '800';
    }
    const sellRate = baseGoldRateG * 0.992;
    if (rateElem) rateElem.textContent = `RM ${sellRate.toFixed(3)}/g`;
    if (totalLbl) totalLbl.textContent = 'Net Liquidation Payout:';
    if (totalVal) totalVal.textContent = `RM ${(sellRate * 50).toLocaleString('en-MY', {minimumFractionDigits:2})}`;
    if (actionBtn) {
      actionBtn.className = 'btn btn-sell';
      actionBtn.innerHTML = '⚡ CONFIRM SPOT SELL';
    }
  }
}

function updateMobileCalc() {
  const weightInput = document.getElementById('mob-weight-input');
  const totalValElem = document.getElementById('mob-total-val');
  const totalLabelElem = document.getElementById('mob-lbl-total');

  if (!weightInput || !totalValElem) return;

  const weight = parseFloat(weightInput.value) || 0;
  const rate = mobileTradeMode === 'BUY' ? baseGoldRateG : (baseGoldRateG * 0.992);
  const rawVal = weight * rate;

  if (mobileTradeMode === 'BUY') {
    if (totalLabelElem) totalLabelElem.textContent = 'Est. Purchase Total:';
    totalValElem.style.color = 'var(--gold-primary)';
    totalValElem.textContent = `RM ${rawVal.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  } else {
    if (totalLabelElem) totalLabelElem.textContent = 'Net Liquidation Payout:';
    totalValElem.style.color = '#ef4444';
    totalValElem.textContent = `RM ${rawVal.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

function submitMobileOrder() {
  alert(`📱 Mobile Spot Order Confirmed!\n\nMode: ${mobileTradeMode}\nTotal Payout/Cost: ${document.getElementById('mob-total-val').textContent}`);
}

// 4. Interactive Delivery Order (DO) Search & Tracking Modal
function initDoTracker() {
  const trackBtn = document.getElementById('btn-track-do');
  const doInput = document.getElementById('do-search-input');

  if (trackBtn && doInput) {
    trackBtn.addEventListener('click', () => {
      const doVal = doInput.value.trim() || 'CDO2025080001';
      showTrackingModal(doVal);
    });
  }
}

function showTrackingModal(doId) {
  const modal = document.getElementById('tracking-modal');
  const titleElem = document.getElementById('tracking-modal-title');
  if (titleElem) titleElem.textContent = `Delivery Order #${doId}`;
  if (modal) modal.style.display = 'flex';
}

function closeTrackingModal() {
  const modal = document.getElementById('tracking-modal');
  if (modal) modal.style.display = 'none';
}

// 5. Presentation Deck Modal for Interview
function openPitchModal() {
  const modal = document.getElementById('pitch-modal');
  if (modal) modal.style.display = 'flex';
}

function closePitchModal() {
  const modal = document.getElementById('pitch-modal');
  if (modal) modal.style.display = 'none';
}
