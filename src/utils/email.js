import nodemailer from 'nodemailer';

// Create transporter for Gmail SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS // Use App Password for Gmail
    }
  });
};

// Send OTP verification email
export async function sendOTPEmail(email, otp, userName = 'User') {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: {
      name: 'VB Foam - Email Verification',
      address: process.env.EMAIL_USER
    },
    to: email,
    subject: 'Verify Your Email - VB Foam',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td align="center" style="padding: 40px 0;">
              <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);">
                <!-- Header -->
                <tr>
                  <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); border-radius: 16px 16px 0 0;">
                    <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">VB Foam</h1>
                    <p style="margin: 8px 0 0; color: rgba(255, 255, 255, 0.9); font-size: 14px;">Premium Mattress Solutions</p>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 40px;">
                    <h2 style="margin: 0 0 16px; color: #1f2937; font-size: 24px; font-weight: 600;">Verify Your Email</h2>
                    <p style="margin: 0 0 24px; color: #6b7280; font-size: 16px; line-height: 1.6;">
                      Hello <strong style="color: #374151;">${userName}</strong>,<br><br>
                      Thank you for registering with VB Foam! To complete your registration, please use the verification code below:
                    </p>
                    
                    <!-- OTP Box -->
                    <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border: 2px dashed #6366f1; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
                      <p style="margin: 0 0 8px; color: #6b7280; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Your Verification Code</p>
                      <p style="margin: 0; color: #6366f1; font-size: 40px; font-weight: 700; letter-spacing: 8px; font-family: 'Courier New', monospace;">${otp}</p>
                    </div>
                    
                    <p style="margin: 24px 0 0; color: #ef4444; font-size: 14px; text-align: center;">
                       This code will expire in <strong>5 minutes</strong>
                    </p>
                    
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
                    
                    <p style="margin: 0; color: #9ca3af; font-size: 13px; line-height: 1.6;">
                      <strong>Security Notice:</strong> If you didn't request this verification code, please ignore this email. Never share this code with anyone.
                    </p>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="padding: 24px 40px; background-color: #f9fafb; border-radius: 0 0 16px 16px; text-align: center;">
                    <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                       2026 VB Foam. All rights reserved.<br>
                      Premium Quality Mattresses & Foam Products
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    text: `
      VB Foam - Email Verification
      
      Hello ${userName},
      
      Thank you for registering with VB Foam! Your verification code is:
      
      ${otp}
      
      This code will expire in 5 minutes.
      
      If you didn't request this code, please ignore this email.
      
       2026 VB Foam. All rights reserved.
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('OTP Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    throw new Error('Failed to send verification email. Please try again.');
  }
}

// Send welcome email after verification
export async function sendWelcomeEmail(email, userName = 'User') {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: {
      name: 'VB Foam',
      address: process.env.EMAIL_USER
    },
    to: email,
    subject: 'Welcome to VB Foam! ',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td align="center" style="padding: 40px 0;">
              <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);">
                <tr>
                  <td style="padding: 40px; text-align: center; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 16px 16px 0 0;">
                    <div style="font-size: 64px; margin-bottom: 16px;"></div>
                    <h1 style="margin: 0; color: #ffffff; font-size: 28px;">Welcome to VB Foam!</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 40px; text-align: center;">
                    <p style="margin: 0 0 24px; color: #374151; font-size: 18px; line-height: 1.6;">
                      Hello <strong>${userName}</strong>,<br><br>
                      Your email has been verified successfully! You can now enjoy all the features of VB Foam.
                    </p>
                    <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/products" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                      Start Shopping
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 24px 40px; background-color: #f9fafb; border-radius: 0 0 16px 16px; text-align: center;">
                    <p style="margin: 0; color: #9ca3af; font-size: 12px;"> 2026 VB Foam. All rights reserved.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Welcome email failed:', error);
    // Don't throw - welcome email is not critical
    return { success: false };
  }
}

export default { sendOTPEmail, sendWelcomeEmail };
