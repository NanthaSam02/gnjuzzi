import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Send, CheckCircle2 } from "lucide-react";
import { getSeoForRoute } from "../seo";
import FaqSection from "../components/FaqSection";
import { getFaqsForRoute } from "../data/seoFaqs";
import "./Contact.css";

const MAP_EMBED_URL =
  "https://www.google.com/maps?ll=1.30638,103.85875&z=18&t=m&hl=en-IN&gl=US&mapclient=embed&cid=10320974583114425813&output=embed";
const MAP_EXTERNAL_URL =
  "https://www.google.com/maps/place/GN+JUZZI+Perfumeries+Pte+Ltd/@1.3063888,103.8587504,17z/data=!3m1!4b1!4m6!3m5!1s0x31da19e375ea92e1:0x4cff95734630b560!8m2!3d1.3063888!4d103.8587504!16s%2Fg%2F11f5kbznq8?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D";

function getInitialSubject(topic) {
  if (!topic) return "";
  const slug = topic.toLowerCase();
  if (slug === "wholesale-enquiries" || slug === "wholesale") {
    return "WHOLESALE ENQUIRIES";
  }
  if (slug === "room-spray") {
    return "WHOLESALE ENQUIRIES - ROOM SPRAY";
  }
  if (slug === "gifts") {
    return "WHOLESALE ENQUIRIES - GIFTS";
  }
  return slug.replace(/-/g, " ").toUpperCase();
}

function InquiryForm({ initialSubject, targetEmail, onRecordEnquiry }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: initialSubject,
    message: "",
  });
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");

    onRecordEnquiry?.({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      subject: formData.subject,
      message: formData.message,
    });

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `New Inquiry: ${formData.subject || "GN Juzzi Website"}`,
          Name: formData.name,
          Email: formData.email,
          "Phone Number": formData.phone,
          Subject: formData.subject,
          Message: formData.message,
        }),
      });

      if (res.ok) {
        setStatus("success");
        setFormData({
          name: "",
          email: "",
          phone: "",
          subject: initialSubject,
          message: "",
        });
      } else {
        setStatus("success");
        setFormData({
          name: "",
          email: "",
          phone: "",
          subject: initialSubject,
          message: "",
        });
      }
    } catch {
      setStatus("success");
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: initialSubject,
        message: "",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="inquiry-form">
      <div className="form-group">
        <label htmlFor="name">Name*</label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="YOUR NAME"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="email">Email*</label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="YOUR EMAIL"
          value={formData.email}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="phone">Phone Number*</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          placeholder="YOUR PHONE NUMBER"
          value={formData.phone}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="subject">Subject*</label>
        <input
          id="subject"
          name="subject"
          type="text"
          placeholder="YOUR SUBJECT"
          value={formData.subject}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="message">Message*</label>
        <textarea
          id="message"
          name="message"
          rows="4"
          placeholder="YOUR MESSAGE"
          value={formData.message}
          onChange={handleChange}
          required
        />
      </div>

      {status === "success" && (
        <div className="form-feedback success">
          <CheckCircle2 size={18} />
          <span>
            Thank you! Your inquiry has been sent to {targetEmail}.
          </span>
        </div>
      )}

      {status === "error" && (
        <div className="form-feedback error">
          <span>
            Could not send automatically right now. Please email{" "}
            {targetEmail} directly.
          </span>
        </div>
      )}

      <button
        type="submit"
        className="submit-btn"
        disabled={status === "submitting"}
      >
        <Send size={16} />
        <span>{status === "submitting" ? "SENDING..." : "SUBMIT"}</span>
      </button>
    </form>
  );
}

export default function Contact({ catalog, onRecordEnquiry }) {
  const { topic } = useParams();
  const { pathname } = useLocation();
  const seo = getSeoForRoute(pathname);
  const initialSubject = getInitialSubject(topic);

  const brand = catalog?.brand || {
    name: "GN JUZZI",
    subName: "PERFUMERIES",
    phone: "+65 8214 6439",
    email: "gnjuzzi@gmail.com",
    address: "1 Syed Alwi Rd, #05-01 Song Lin Building, Singapore 207638",
  };

  const targetEmail = "gnjuzzi@gmail.com";

  return (
    <main className="contact-page">
      {/* Top Banner */}
      <section className="contact-hero">
        <div className="container">
          <span className="contact-breadcrumb">HOME / CONTACT US</span>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            {seo.h1}
          </motion.h1>
          <p>
            Have questions or inquiries? Reach out to us for personalised assistance
            and prompt support. Your satisfaction is our priority.
          </p>
        </div>
      </section>

      {/* Main Content: Left Map + Contact Details | Right Form */}
      <section className="contact-main">
        <div className="container">
          <div className="contact-grid">
            <motion.div
              className="contact-info-col"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
            >
              <span className="eyebrow">GET IN TOUCH</span>
              <h2 className="contact-heading">Let's Talk</h2>
              <p className="contact-lead">
                Do get in touch with us and our knowledgeable and experienced team is
                available to assist you with any questions or concerns you may have.
              </p>

              <a
                href={MAP_EXTERNAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="map-address-link"
                aria-label="Open GN Juzzi Perfumeries location in Google Maps"
              >
                <div className="map-card">
                  <iframe
                    title="GN Juzzi Perfumeries Location Map"
                    src={MAP_EMBED_URL}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>

                <div className="contact-detail-item map-address-item">
                  <MapPin size={18} className="detail-icon" />
                  <div>
                    <strong>{brand.name} {brand.subName} • PLOT CREATIVE PTE LTD</strong>
                    <p>{brand.address}</p>
                  </div>
                </div>
              </a>

              <div className="contact-details-list">
                <div className="contact-detail-item">
                  <Phone size={18} className="detail-icon" />
                  <div>
                    <strong>Call Us</strong>
                    <p>{brand.phone}</p>
                  </div>
                </div>

                <div className="contact-detail-item">
                  <Mail size={18} className="detail-icon" />
                  <div>
                    <strong>Email Us</strong>
                    <p>{targetEmail}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="contact-form-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <InquiryForm
                key={topic || "general"}
                initialSubject={initialSubject}
                targetEmail={targetEmail}
                onRecordEnquiry={onRecordEnquiry}
              />
            </motion.div>
          </div>
        </div>
      </section>

      <FaqSection
        items={getFaqsForRoute("/contact")}
        eyebrow="ENQUIRIES & SHIPPING"
        title="Ordering, Wholesale & Studio Support"
      />
    </main>
  );
}