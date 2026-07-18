async function handleAdminSettingsTestEmail(req, res, loadSettings, createTransporter) {
  try {
    const testEmail = String(req.body && req.body.testEmail || '').trim();
    if (!testEmail) {
      return res.status(400).json({ success: false, message: 'Test email is required' });
    }

    const transporter = createTransporter();
    if (!transporter) {
      return res.status(400).json({ success: false, message: 'Email transport is not configured' });
    }

    const settings = loadSettings();
    await transporter.sendMail({
      from: settings.email && settings.email.from,
      to: testEmail,
      subject: 'Forum system test email',
      text: 'This is a test email from the forum system.'
    });

    return res.json({ success: true, message: 'Test email sent' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to send test email' });
  }
}

module.exports = {
  handleAdminSettingsTestEmail
};
