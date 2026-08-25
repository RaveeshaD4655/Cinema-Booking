import { FormEvent, useState } from 'react';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: 'Booking Query', message: '' });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <main className="contact-page">
      <div className="contact-grid">
        {/* Left Column: Info & Details */}
        <div className="contact-info-panel">
          <p className="eyebrow">WE ARE HERE TO HELP</p>
          <h1>Let’s talk <em>cinema.</em></h1>
          <p className="contact-lead">
            Questions about a booking, screening times, or hosting a private premiere? Send us a message and our team will get back to you within 24 hours.
          </p>

          <div className="contact-cards-container">
            <div className="contact-detail-card">
              <div className="card-icon">📍</div>
              <div>
                <strong>Cinema Location</strong>
                <p>124 Grand Marquee Boulevard, Central District</p>
              </div>
            </div>

            <div className="contact-detail-card">
              <div className="card-icon">🕒</div>
              <div>
                <strong>Opening Hours</strong>
                <p>Monday – Sunday: 10:00 AM – 11:00 PM</p>
              </div>
            </div>

            <div className="contact-detail-card">
              <div className="card-icon">✉️</div>
              <div>
                <strong>Customer Support Email</strong>
                <p>support@curtain.cinema</p>
              </div>
            </div>

            <div className="contact-detail-card">
              <div className="card-icon">📞</div>
              <div>
                <strong>Direct Hotline</strong>
                <p>+1 (800) 555-CURTAIN</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Form */}
        <div className="contact-form-panel">
          {sent ? (
            <div className="contact-success-card">
              <span className="success-badge">✓</span>
              <h2>Message Delivered!</h2>
              <p>Thank you for reaching out, <strong>{formData.name || 'valued customer'}</strong>. Our cinema support team has received your query and will reply to <strong>{formData.email}</strong> shortly.</p>
              <button className="button button-outline" onClick={() => setSent(false)}>Send Another Message</button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <h2>Send Us a Message</h2>
              
              <div className="form-group">
                <label htmlFor="contact-name">Your Full Name *</label>
                <input
                  id="contact-name"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Alexander Wright"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-email">Email Address *</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. alexander@example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-subject">Topic / Query Type</label>
                <select
                  id="contact-subject"
                  value={formData.subject}
                  onChange={e => setFormData({ ...formData, subject: e.target.value })}
                >
                  <option>Booking Query</option>
                  <option>Ticket Refund / Change</option>
                  <option>Private Screening / VIP Hall</option>
                  <option>General Feedback</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="contact-message">How Can We Help You? *</label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Write your query or request details..."
                />
              </div>

              <button className="button form-submit-btn" type="submit">
                Send Message ➔
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
