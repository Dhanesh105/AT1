// OTP Service Configuration
// Replace these with your actual API keys and credentials

const OTP_CONFIG = {
    // PRIMARY SMS Service - Twilio (Reliable Worldwide)
    twilio: {
        accountSid: 'YOUR_TWILIO_ACCOUNT_SID',     // Get from https://console.twilio.com/
        authToken: 'YOUR_TWILIO_AUTH_TOKEN',       // Get from https://console.twilio.com/
        fromNumber: 'YOUR_TWILIO_PHONE_NUMBER',    // Your Twilio phone number (e.g., +1234567890)
        enabled: true,  // Set to true to use Twilio as primary service
        url: 'https://api.twilio.com/2010-04-01/Accounts',
        serviceName: 'Andhra Treats',
        messageTemplate: 'Your {serviceName} verification code is: {otp}. Valid for 5 minutes. Do not share this code with anyone.',
        priority: 1 // Highest priority
    },

    // Secondary SMS Service - Fast2SMS (Popular in India)
    fast2sms: {
        apiKey: 'YOUR_FAST2SMS_API_KEY', // Get from https://www.fast2sms.com/
        enabled: true,
        url: 'https://www.fast2sms.com/dev/bulkV2',
        priority: 2
    },

    // Tertiary SMS Service - TextLocal
    textlocal: {
        apiKey: 'YOUR_TEXTLOCAL_API_KEY', // Get from https://www.textlocal.in/
        enabled: true,
        url: 'https://api.textlocal.in/send/',
        sender: 'ANDHRA',
        priority: 3
    },

    // Quaternary SMS Service - MSG91
    msg91: {
        apiKey: 'YOUR_MSG91_API_KEY', // Get from https://msg91.com/
        templateId: 'YOUR_TEMPLATE_ID',
        enabled: true,
        url: 'https://api.msg91.com/api/v5/otp',
        priority: 4
    },

    // WhatsApp Business API (Optional)
    whatsapp: {
        accessToken: 'YOUR_WHATSAPP_ACCESS_TOKEN',
        phoneNumberId: 'YOUR_PHONE_NUMBER_ID',
        templateName: 'otp_verification',
        enabled: false, // Enable after setting up WhatsApp Business API
        url: 'https://graph.facebook.com/v17.0',
        priority: 5
    },

    // Development settings
    development: {
        showInConsole: true, // Show OTP in console for testing
        showInAlert: false,  // Show OTP in alert for testing
        bypassOTP: false     // Skip OTP verification (for testing only)
    }
};

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OTP_CONFIG;
} else {
    window.OTP_CONFIG = OTP_CONFIG;
}