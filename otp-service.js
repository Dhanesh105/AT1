// Advanced OTP Service with Multiple SMS Providers
class OTPService {
  constructor(config = window.OTP_CONFIG) {
    this.config = config;
    this.currentOTP = null;
    this.otpExpiry = null;
    this.phoneNumber = null;
  }

  // Generate 6-digit OTP
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Main method to send OTP
  async sendOTP(phoneNumber) {
    try {
      this.phoneNumber = this.formatPhoneNumber(phoneNumber);
      this.currentOTP = this.generateOTP();
      this.otpExpiry = Date.now() + 5 * 60 * 1000; // 5 minutes

      console.log(`🔐 Generated OTP: ${this.currentOTP} for ${this.phoneNumber}`);

      // Try sending via enabled services
      const result = await this.trySendingSMS();
      
      if (result.success) {
        return {
          success: true,
          message: `OTP sent to ${this.phoneNumber}`,
          service: result.service,
          expiryTime: this.otpExpiry
        };
      } else {
        // Development fallback
        if (this.config.development.showInConsole) {
          console.log(`📱 OTP for ${this.phoneNumber}: ${this.currentOTP}`);
        }
        
        if (this.config.development.showInAlert) {
          alert(`Your OTP is: ${this.currentOTP}`);
        }

        return {
          success: true,
          message: `OTP sent to ${this.phoneNumber} (Development mode)`,
          service: 'Development',
          expiryTime: this.otpExpiry
        };
      }

    } catch (error) {
      console.error('OTP sending failed:', error);
      return {
        success: false,
        message: 'Failed to send OTP. Please try again.',
        error: error.message
      };
    }
  }

  // Try sending SMS via available services (prioritized by priority setting)
  async trySendingSMS() {
    const services = [
      { name: 'twilio', method: this.sendViaTwilio.bind(this), priority: this.config.twilio?.priority || 1 },
      { name: 'fast2sms', method: this.sendViaFast2SMS.bind(this), priority: this.config.fast2sms?.priority || 2 },
      { name: 'textlocal', method: this.sendViaTextLocal.bind(this), priority: this.config.textlocal?.priority || 3 },
      { name: 'msg91', method: this.sendViaMSG91.bind(this), priority: this.config.msg91?.priority || 4 },
      { name: 'whatsapp', method: this.sendViaWhatsApp.bind(this), priority: this.config.whatsapp?.priority || 5 }
    ];

    // Sort services by priority (lower number = higher priority)
    services.sort((a, b) => a.priority - b.priority);

    for (const service of services) {
      if (this.config[service.name]?.enabled) {
        try {
          console.log(`📤 Trying ${service.name} (Priority: ${service.priority})...`);
          const result = await service.method();
          if (result.success) {
            console.log(`✅ OTP sent successfully via ${service.name}`);
            return { success: true, service: service.name, details: result };
          }
        } catch (error) {
          console.warn(`❌ ${service.name} failed:`, error.message);
        }
      }
    }

    return { success: false, error: 'All SMS services failed' };
  }

  // Fast2SMS Integration
  async sendViaFast2SMS() {
    const config = this.config.fast2sms;
    if (!config.apiKey || config.apiKey === 'YOUR_FAST2SMS_API_KEY') {
      throw new Error('Fast2SMS API key not configured');
    }

    const response = await fetch(config.url, {
      method: 'POST',
      headers: {
        'authorization': config.apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        route: 'otp',
        variables_values: this.currentOTP,
        flash: 0,
        numbers: this.phoneNumber.replace('+91', '')
      })
    });

    if (!response.ok) {
      throw new Error(`Fast2SMS API error: ${response.status}`);
    }

    const result = await response.json();
    return { success: result.return === true };
  }

  // TextLocal Integration
  async sendViaTextLocal() {
    const config = this.config.textlocal;
    if (!config.apiKey || config.apiKey === 'YOUR_TEXTLOCAL_API_KEY') {
      throw new Error('TextLocal API key not configured');
    }

    const message = `Your Andhra Treats OTP is: ${this.currentOTP}. Valid for 5 minutes. Do not share this code.`;
    
    const response = await fetch(config.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        apikey: config.apiKey,
        numbers: this.phoneNumber.replace('+91', ''),
        message: message,
        sender: config.sender
      })
    });

    if (!response.ok) {
      throw new Error(`TextLocal API error: ${response.status}`);
    }

    const result = await response.json();
    return { success: result.status === 'success' };
  }

  // MSG91 Integration
  async sendViaMSG91() {
    const config = this.config.msg91;
    if (!config.apiKey || config.apiKey === 'YOUR_MSG91_API_KEY') {
      throw new Error('MSG91 API key not configured');
    }

    const response = await fetch(config.url, {
      method: 'POST',
      headers: {
        'authkey': config.apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        template_id: config.templateId,
        mobile: this.phoneNumber.replace('+91', ''),
        otp: this.currentOTP
      })
    });

    if (!response.ok) {
      throw new Error(`MSG91 API error: ${response.status}`);
    }

    const result = await response.json();
    return { success: result.type === 'success' };
  }

  // Twilio Integration (International)
  async sendViaTwilio() {
    const config = this.config.twilio;
    if (!config.accountSid || config.accountSid === 'YOUR_TWILIO_ACCOUNT_SID') {
      throw new Error('Twilio credentials not configured');
    }

    const message = `Your Andhra Treats OTP is: ${this.currentOTP}. Valid for 5 minutes.`;
    const url = `${config.url}/${config.accountSid}/Messages.json`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + btoa(`${config.accountSid}:${config.authToken}`),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        From: config.fromNumber,
        To: this.phoneNumber,
        Body: message
      })
    });

    if (!response.ok) {
      throw new Error(`Twilio API error: ${response.status}`);
    }

    const result = await response.json();
    return { success: result.sid !== undefined };
  }

  // WhatsApp Business API Integration
  async sendViaWhatsApp() {
    const config = this.config.whatsapp;
    if (!config.accessToken || config.accessToken === 'YOUR_WHATSAPP_ACCESS_TOKEN') {
      throw new Error('WhatsApp API credentials not configured');
    }

    const url = `${config.url}/${config.phoneNumberId}/messages`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: this.phoneNumber,
        type: 'template',
        template: {
          name: config.templateName,
          language: { code: 'en' },
          components: [{
            type: 'body',
            parameters: [{
              type: 'text',
              text: this.currentOTP
            }]
          }]
        }
      })
    });

    if (!response.ok) {
      throw new Error(`WhatsApp API error: ${response.status}`);
    }

    const result = await response.json();
    return { success: result.messages && result.messages.length > 0 };
  }

  // Verify OTP
  verifyOTP(enteredOTP) {
    if (this.config.development.bypassOTP) {
      return { success: true, message: 'OTP bypassed for development' };
    }

    if (!this.currentOTP) {
      return { success: false, message: 'No OTP generated' };
    }

    if (Date.now() > this.otpExpiry) {
      return { success: false, message: 'OTP has expired' };
    }

    if (enteredOTP !== this.currentOTP) {
      return { success: false, message: 'Invalid OTP' };
    }

    return { success: true, message: 'OTP verified successfully' };
  }

  // Format phone number
  formatPhoneNumber(phone) {
    // Remove all non-digits
    let cleaned = phone.replace(/\D/g, '');
    
    // Add +91 if not present for Indian numbers
    if (cleaned.length === 10) {
      cleaned = '+91' + cleaned;
    } else if (cleaned.length === 12 && cleaned.startsWith('91')) {
      cleaned = '+' + cleaned;
    } else if (!cleaned.startsWith('+91') && cleaned.length === 12) {
      cleaned = '+91' + cleaned.substring(2);
    }
    
    return cleaned;
  }

  // Get remaining time for OTP
  getRemainingTime() {
    if (!this.otpExpiry) return 0;
    return Math.max(0, this.otpExpiry - Date.now());
  }

  // Check if OTP is expired
  isExpired() {
    return this.getRemainingTime() === 0;
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = OTPService;
} else {
  window.OTPService = OTPService;
}