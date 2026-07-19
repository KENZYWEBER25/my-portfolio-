// ==========================================
// EXPRESS BACKEND - EMAIL & API SERVER
// ==========================================

const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

// ==========================================
// EMAIL CONFIGURATION
// ==========================================
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
    }
});

// Verify connection
transporter.verify((error, success) => {
    if (error) {
        console.log('⚠️  Email configuration error:', error.message);
    } else {
        console.log('✅ Email server ready');
    }
});

// ==========================================
// API ROUTES
// ==========================================

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Contact form submission
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Validation
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address'
            });
        }

        // Email to you
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.RECIPIENT_EMAIL || 'kenechukwu.nwazue@example.com',
            subject: `Portfolio Contact: ${subject}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #6366f1;">New Contact Form Submission</h2>
                    <p><strong>Name:</strong> ${name}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>Subject:</strong> ${subject}</p>
                    <p><strong>Message:</strong></p>
                    <div style="background: #f3f4f6; padding: 15px; border-radius: 5px;">
                        ${message}
                    </div>
                    <hr style="margin-top: 20px;">
                    <p style="color: #6b7280; font-size: 12px;">
                        Sent from your portfolio website at ${new Date().toLocaleString()}
                    </p>
                </div>
            `
        };

        // Auto-reply to sender
        const autoReplyOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Thank you for contacting Kenechukwu Maxwell Nwazue!',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #6366f1;">Thank you for reaching out!</h2>
                    <p>Hello ${name},</p>
                    <p>I've received your message regarding "<strong>${subject}</strong>" and will get back to you as soon as possible.</p>
                    <p>In the meantime, feel free to connect with me on LinkedIn or check out my latest projects on GitHub.</p>
                    <br>
                    <p>Best regards,</p>
                    <p><strong>Kenechukwu Maxwell Nwazue</strong><br>
                    Full Stack Developer at Solo Tech AI</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        await transporter.sendMail(autoReplyOptions);

        res.status(200).json({
            success: true,
            message: 'Message sent successfully!'
        });

    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send message. Please try again later.'
        });
    }
});

// Download routes
app.get('/api/download/resume', (req, res) => {
    const filePath = path.join(__dirname, '../assets/resume.pdf');
    res.download(filePath, 'Kenechukwu_Maxwell_Nwazue_Resume.pdf', (err) => {
        if (err) {
            res.status(404).json({
                success: false,
                message: 'Resume not found. Please upload your resume to the assets folder.'
            });
        }
    });
});

app.get('/api/download/cv', (req, res) => {
    const filePath = path.join(__dirname, '../assets/cv.docx');
    res.download(filePath, 'Kenechukwu_Maxwell_Nwazue_CV.docx', (err) => {
        if (err) {
            res.status(404).json({
                success: false,
                message: 'CV not found. Please upload your CV to the assets folder.'
            });
        }
    });
});

// Projects API
app.get('/api/projects', (req, res) => {
    const projects = [
        {
            id: 1,
            title: 'ProSports Arena',
            category: 'sports',
            description: 'Comprehensive sports management platform with AI-powered analytics',
            technologies: ['React', 'Node.js', 'Socket.io', 'TensorFlow'],
            image: 'sports'
        },
        {
            id: 2,
            title: 'SwiftLogistics Pro',
            category: 'delivery',
            description: 'End-to-end delivery management with ML prediction',
            technologies: ['Vue.js', 'Express', 'PostgreSQL', 'Google Maps API'],
            image: 'delivery'
        },
        {
            id: 3,
            title: 'WealthWise AI',
            category: 'investment',
            description: 'Intelligent investment platform with AI-driven predictions',
            technologies: ['Next.js', 'Python', 'Django', 'TradingView API'],
            image: 'investment'
        }
    ];

    res.json({ success: true, data: projects });
});

// Error handling
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`
    🚀 ===================================
    🚀  PORTFOLIO SERVER RUNNING
    🚀 ===================================
    🌐  Frontend: http://localhost:${PORT}
    📧  API: http://localhost:${PORT}/api/health
    ⚙️   Environment: ${process.env.NODE_ENV || 'development'}
    📧  Email: ${process.env.EMAIL_USER ? 'Configured ✓' : 'Not configured ✗'}
    ===================================
    `);
});

module.exports = app;