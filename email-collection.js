/**
 * One Smart Sheep - Email Collection Form Handler
 * Integrates with Google Sheets and Calendly
 * Version: 1.0
 */

(function() {
  'use strict';
  
  // Configuration
  const CONFIG = {
    scriptUrl: 'https://script.google.com/a/macros/onesmartsheep.com/s/AKfycbw37UZ6wh-xHYn4zC6H9dTfCWjcLQg_lWyUyFt_sv1i3wyv4TZQkRCMVZMBSt2uoGMn3g/exec',
    calendlyUrl: 'https://calendly.com/onesmartsheep',
    source: window.location.pathname
  };
  
  // Wait for DOM to be ready
  document.addEventListener('DOMContentLoaded', function() {
    
    // Find the email collection form
    const form = document.querySelector('#email-form');
    if (!form) {
      console.log('Email collection form not found on this page');
      return;
    }
    
    // Get form elements
    const emailInput = form.querySelector('input[name="Email"]');
    const submitButton = form.querySelector('input[type="submit"]');
    
    // Validate elements exist
    if (!emailInput || !submitButton) {
      console.error('Form elements not found');
      return;
    }
    
    // Store original button text
    const originalButtonText = submitButton.value;
    
    // Handle form submission
    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      e.stopPropagation();
      
      // Get and validate email
      const email = emailInput.value.trim();
      
      if (!email || !isValidEmail(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
      }
      
      // Update button state
      submitButton.disabled = true;
      submitButton.value = 'Saving...';
      
      try {
        // Send to Google Sheets
        await fetch(CONFIG.scriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email,
            source: CONFIG.source,
            timestamp: new Date().toISOString()
          })
        });
        
        // Show success message
        showMessage('Email saved! Opening calendar...', 'success');
        
        // Open Calendly after short delay
        setTimeout(function() {
          openCalendly(email);
        }, 500);
        
        // Reset form
        form.reset();
        
      } catch (error) {
        console.error('Submission error:', error);
        showMessage('Something went wrong. Please try again.', 'error');
        submitButton.disabled = false;
        submitButton.value = originalButtonText;
      }
    });
    
    /**
     * Validate email format
     */
    function isValidEmail(email) {
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return regex.test(email);
    }
    
    /**
     * Open Calendly popup with pre-filled email
     */
    function openCalendly(email) {
      if (typeof Calendly !== 'undefined') {
        Calendly.initPopupWidget({
          url: CONFIG.calendlyUrl,
          prefill: {
            email: email
          },
          utm: {
            utmSource: 'onesmartsheep',
            utmMedium: 'website',
            utmCampaign: 'discovery_call'
          }
        });
        
        // Re-enable button
        submitButton.disabled = false;
        submitButton.value = originalButtonText;
      } else {
        console.error('Calendly script not loaded');
        showMessage('Calendar booking unavailable. Please refresh and try again.', 'error');
        submitButton.disabled = false;
        submitButton.value = originalButtonText;
      }
    }
    
    /**
     * Display message to user
     */
    function showMessage(message, type) {
      // Remove any existing messages
      const existingMsg = document.querySelector('.form-message');
      if (existingMsg) {
        existingMsg.remove();
      }
      
      // Create message element
      const msgDiv = document.createElement('div');
      msgDiv.className = 'form-message form-message-' + type;
      msgDiv.textContent = message;
      
      // Style the message
      const bgColor = type === 'success' ? '#d4edda' : '#f8d7da';
      const textColor = type === 'success' ? '#155724' : '#721c24';
      const borderColor = type === 'success' ? '#c3e6cb' : '#f5c6cb';
      
      msgDiv.style.cssText = 'padding: 12px 16px; margin-top: 12px; border-radius: 4px; font-size: 14px; text-align: center; background-color: ' + bgColor + '; color: ' + textColor + '; border: 1px solid ' + borderColor + ';';
      
      // Insert message after form
      form.parentNode.insertBefore(msgDiv, form.nextSibling);
      
      // Remove message after 5 seconds
      setTimeout(function() {
        msgDiv.remove();
      }, 5000);
    }
  });
})();
