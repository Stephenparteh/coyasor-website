import nodemailer from 'nodemailer'

// Optional email alerts. Active only when SMTP_HOST, SMTP_USER, SMTP_PASS and ADMIN_NOTIFY_EMAIL are all set.
// notify() never throws and never makes a request wait: a failure is logged (message only) and forgotten.
export function createMailer(config) {
  const smtp = config.smtp
  if (!smtp?.host || !smtp.user || !smtp.pass || !smtp.notifyTo) return { enabled: false, notify() {} }

  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: { user: smtp.user, pass: smtp.pass },
  })

  return {
    enabled: true,
    notify(subject, text) {
      const clean = (s) => String(s).replace(/[\r\n]+/g, ' ').slice(0, 200)
      transport
        .sendMail({ from: smtp.from, to: smtp.notifyTo, subject: clean(subject), text })
        .catch((err) => console.error('Email alert failed:', err?.message || 'unknown error'))
    },
  }
}
