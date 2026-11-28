/**
 * app.js
 * UI Controller: Handles user interactions, DOM binding, clipboard operations, 
 * visibility toggling, and session-only history.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const passwordOutput = document.getElementById('password-output');
  const copyBtn = document.getElementById('copy-btn');
  const copyFeedback = document.getElementById('copy-feedback');
  const visibilityBtn = document.getElementById('visibility-btn');
  const strengthText = document.getElementById('strength-text');
  const strengthBar = document.getElementById('strength-bar');
  const lengthSlider = document.getElementById('length-slider');
  const lengthValue = document.getElementById('length-value');
  const includeUppercase = document.getElementById('include-uppercase');
  const includeLowercase = document.getElementById('include-lowercase');
  const includeNumbers = document.getElementById('include-numbers');
  const includeSymbols = document.getElementById('include-symbols');
  const generateBtn = document.getElementById('generate-btn');
  const errorMessage = document.getElementById('error-message');
  const historyList = document.getElementById('history-list');
  const clearHistoryBtn = document.getElementById('clear-history-btn');

  // Session History Array (not stored in LocalStorage)
  let sessionHistory = [];
  let isPasswordVisible = true;

  // Options getter
  function getOptions() {
    return {
      length: parseInt(lengthSlider.value, 10),
      uppercase: includeUppercase.checked,
      lowercase: includeLowercase.checked,
      numbers: includeNumbers.checked,
      symbols: includeSymbols.checked
    };
  }

  // Update Password and Strength Display
  function handleGeneration() {
    errorMessage.classList.add('hidden');
    try {
      const opts = getOptions();
      const newPassword = PasswordGenerator.generate(opts);
      
      passwordOutput.value = newPassword;
      if (!isPasswordVisible) {
        passwordOutput.type = 'password';
      }

      // Update strength meter
      const strength = PasswordGenerator.calculateStrength(newPassword, opts);
      strengthText.textContent = strength.label;
      strengthText.style.color = strength.color;
      strengthBar.style.width = `${strength.score}%`;
      strengthBar.style.backgroundColor = strength.color;

      // Add to session history
      addToHistory(newPassword);
    } catch (err) {
      errorMessage.textContent = err.message;
      errorMessage.classList.remove('hidden');
    }
  }

  // Session History Management
  function addToHistory(pwd) {
    // Avoid duplicate back-to-back entries
    if (sessionHistory.length > 0 && sessionHistory[0] === pwd) return;

    sessionHistory.unshift(pwd);
    if (sessionHistory.length > 5) sessionHistory.pop(); // Keep recent 5
    renderHistory();
  }

  function renderHistory() {
    if (sessionHistory.length === 0) {
      historyList.innerHTML = `<li class="empty-history">No recent passwords generated yet.</li>`;
      return;
    }

    historyList.innerHTML = sessionHistory.map((pwd) => `
      <li class="history-item">
        <span class="history-pwd">${escapeHTML(pwd)}</span>
        <button class="icon-btn copy-history-item" data-pwd="${escapeHTML(pwd)}" title="Copy">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
        </button>
      </li>
    `).join('');
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Clipboard copy function
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      copyFeedback.classList.remove('hidden');
      setTimeout(() => {
        copyFeedback.classList.add('hidden');
      }, 1500);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  }

  // Event Listeners
  lengthSlider.addEventListener('input', (e) => {
    lengthValue.textContent = e.target.value;
  });

  generateBtn.addEventListener('click', handleGeneration);

  copyBtn.addEventListener('click', () => {
    if (passwordOutput.value && passwordOutput.value !== 'Click Generate') {
      copyToClipboard(passwordOutput.value);
    }
  });

  visibilityBtn.addEventListener('click', () => {
    isPasswordVisible = !isPasswordVisible;
    passwordOutput.type = isPasswordVisible ? 'text' : 'password';
  });

  clearHistoryBtn.addEventListener('click', () => {
    sessionHistory = [];
    renderHistory();
  });

  historyList.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy-history-item');
    if (btn) {
      copyToClipboard(btn.dataset.pwd);
    }
  });

  // Initial load generation
  handleGeneration();
});