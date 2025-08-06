# 🚀 Twilio OTP Setup Guide for Andhra Treats

## 📋 Quick Setup Steps

### Step 1: Create Twilio Account
1. Visit [https://www.twilio.com/](https://www.twilio.com/)
2. Click "Sign up for free"
3. Complete registration and verify your email
4. Verify your personal phone number (required for trial)

### Step 2: Get Your Credentials
1. Go to [Twilio Console](https://console.twilio.com/)
2. From the dashboard, copy:
   - **Account SID** (starts with AC...)
   - **Auth Token** (click to reveal)

### Step 3: Get a Phone Number
1. In Twilio Console, go to **Phone Numbers** → **Manage** → **Buy a number**
2. Choose a number from your country (or international)
3. Make sure it has **SMS** capability
4. Purchase the number (free trial includes credits)

### Step 4: Configure Your Application
Edit `otp-config.js` and replace the placeholders:

```javascript
twilio: {
    accountSid: 'AC1234567890abcdef1234567890abcdef',     // Your actual Account SID
    authToken: 'your_auth_token_here',                    // Your actual Auth Token  
    fromNumber: '+1234567890',                            // Your Twilio phone number
    enabled: true,
    url: 'https://api.twilio.com/2010-04-01/Accounts',
    serviceName: 'Andhra Treats',
    messageTemplate: 'Your {serviceName} verification code is: {otp}. Valid for 5 minutes. Do not share this code with anyone.',
    priority: 1
},
```

### Step 5: Test the Integration
1. Place a test order on your website
2. Enter a valid phone number (must be verified in trial mode)
3. Check console for success messages
4. You should receive SMS on your phone

## 🔧 Trial Account Limitations

### What Works in Trial:
- ✅ Send SMS to verified phone numbers
- ✅ $15.50 free credit (covers ~500 SMS)
- ✅ All Twilio features available

### Trial Restrictions:
- ⚠️ Can only send to verified phone numbers
- ⚠️ SMS includes "Sent from your Twilio trial account" prefix
- ⚠️ Limited to verified numbers only

### To Remove Restrictions:
1. Upgrade to paid account (no monthly fee)
2. Add payment method to Twilio account
3. SMS will be sent to any valid phone number
4. No trial message prefix

## 📱 Phone Number Formats

### Supported Formats:
- `+919876543210` (E.164 format - preferred)
- `9876543210` (will be converted to +91...)
- `919876543210` (will be converted to +91...)

### International Numbers:
- US: `+1234567890`
- UK: `+447123456789`
- India: `+919876543210`

## 🛠️ Troubleshooting

### Common Errors:

#### "Twilio Account SID not configured"
- **Solution**: Replace `YOUR_TWILIO_ACCOUNT_SID` with actual Account SID from console

#### "Twilio phone number not verified for trial account"
- **Solution**: Add recipient phone number to verified numbers in Twilio console
- **Or**: Upgrade to paid account

#### "Invalid Twilio phone number format"
- **Solution**: Use E.164 format (+country_code + number)
- **Example**: +919876543210 for Indian numbers

#### "Twilio authentication failed"
- **Solution**: Double-check Account SID and Auth Token
- **Note**: Auth Token is case-sensitive

### Testing Tips:
1. **Start with your own verified number**
2. **Check Twilio console logs** for detailed error messages
3. **Monitor browser console** for integration logs
4. **Use Twilio debugger** for failed messages

## 💰 Pricing Information

### SMS Costs (approximate):
- **India**: $0.0395 per SMS (~₹3.30)
- **US**: $0.0075 per SMS
- **UK**: $0.04 per SMS
- **Other countries**: Varies

### Free Trial:
- **$15.50 credit** included
- **~390 SMS to India** or **~2000 SMS to US**
- **No monthly fees** until you upgrade

## 🔐 Security Best Practices

### Protect Your Credentials:
1. **Never commit** API keys to version control
2. **Use environment variables** in production
3. **Rotate tokens** regularly
4. **Monitor usage** in Twilio console

### Production Setup:
```javascript
// Use environment variables
twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    fromNumber: process.env.TWILIO_PHONE_NUMBER,
    enabled: true
}
```

## 📊 Monitoring & Analytics

### Twilio Console Features:
- **Message logs** - See all sent messages
- **Error logs** - Debug failed messages  
- **Usage analytics** - Track SMS volume
- **Cost tracking** - Monitor spending

### Application Logs:
- Check browser console for integration logs
- Monitor success/failure rates
- Track OTP verification rates

## 🚀 Going Live

### Pre-launch Checklist:
- [ ] Twilio account upgraded (if needed)
- [ ] Phone number purchased and configured
- [ ] Credentials properly configured
- [ ] Test with multiple phone numbers
- [ ] Monitor error rates
- [ ] Set up usage alerts in Twilio

### Launch Day:
1. **Monitor Twilio console** for any issues
2. **Check application logs** for errors
3. **Have backup SMS service** ready (Fast2SMS, etc.)
4. **Monitor user feedback** for SMS delivery issues

## 🆘 Support Resources

### Twilio Support:
- [Twilio Documentation](https://www.twilio.com/docs)
- [Twilio Support](https://support.twilio.com/)
- [Twilio Community](https://www.twilio.com/community)

### Application Support:
- Check browser console for detailed error messages
- Review `otp-service.js` logs for integration issues
- Test with development mode first (`showInConsole: true`)

---

## 🎯 Quick Test Commands

### Test in Browser Console:
```javascript
// Test OTP service directly
const otpService = new OTPService();
otpService.sendOTP('+919876543210').then(result => console.log(result));
```

### Verify Configuration:
```javascript
// Check if Twilio is properly configured
console.log('Twilio Config:', window.OTP_CONFIG.twilio);
```

---

**🎉 Once configured, your Andhra Treats website will send real SMS OTP messages via Twilio!**