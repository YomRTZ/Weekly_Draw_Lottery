import nodemailer from 'nodemailer';
import { logger } from '../middleware/logger.middleware.js';

// Create transporter
let transporter = null;

const createTransporter = () => {
    if (transporter) return transporter;

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('Email configuration missing');
        return null;
    }

    transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        },
        pool: true,
        maxConnections: 5,
        rateDelta: 1000,
        rateLimit: 10,
        tls: {
            rejectUnauthorized: process.env.NODE_ENV === 'production'
        }
    });

    // Verify connection
    transporter.verify((error) => {
        if (error) {
            console.error('Email Transporter Error:', error);
        } else {
            console.log('Email Transporter Ready');
        }
    });

    return transporter;
};

export const sendEmail = async (to, subject, html, text = null) => {
    try {
        const transporter = createTransporter();
        if (!transporter) {
            throw new Error('Email service not configured');
        }

        // Validate email
        if (!to || !subject || !html) {
            throw new Error('Missing required email fields');
        }

        // Sanitize inputs
        const sanitizedTo = to.trim().toLowerCase();
        const sanitizedSubject = subject.trim();
        const sanitizedHtml = html.trim();

        const mailOptions = {
            from: `"Lottery System" <${process.env.EMAIL_USER}>`,
            to: sanitizedTo,
            subject: sanitizedSubject,
            html: sanitizedHtml,
            text: text || sanitizedHtml.replace(/<[^>]*>/g, ''),
            priority: 'high',
            headers: {
                'X-Priority': '1',
                'X-MSMail-Priority': 'High',
                'Importance': 'High'
            }
        };

        const info = await transporter.sendMail(mailOptions);
        
        logger.info('Email sent successfully', {
            to: sanitizedTo,
            subject: sanitizedSubject,
            messageId: info.messageId
        });

        return {
            success: true,
            messageId: info.messageId
        };
    } catch (error) {
        logger.error('Email send error:', {
            error: error.message,
            to,
            subject
        });
        return {
            success: false,
            error: error.message
        };
    }
};

export const sendOtpEmail = async (email, otp, expiresIn = 5) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                .otp-code { 
                    font-size: 32px; 
                    font-weight: bold; 
                    color: #4CAF50; 
                    text-align: center;
                    padding: 20px;
                    letter-spacing: 10px;
                    background: #f4f4f4;
                    border-radius: 5px;
                    margin: 20px 0;
                }
                .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                .warning { color: #ff6b6b; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎯 Lottery System</h1>
                </div>
                <h2>OTP Verification Code</h2>
                <p>Hello,</p>
                <p>Your One-Time Password (OTP) for authentication is:</p>
                <div class="otp-code">${otp}</div>
                <p>This OTP will expire in <strong>${expiresIn} minutes</strong>.</p>
                <p class="warning">⚠️ Never share this OTP with anyone.</p>
                <p>If you didn't request this code, please ignore this email.</p>
                <div class="footer">
                    <p>This is an automated message, please do not reply.</p>
                    <p>&copy; ${new Date().getFullYear()} Lottery System. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    return sendEmail(email, 'Your OTP Verification Code', html);
};

export default sendEmail;