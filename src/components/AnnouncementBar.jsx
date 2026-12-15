import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import "./AnnouncementBar.css";

export default function AnnouncementBar() {
  return (
    <div className="announcement-bar" role="region" aria-label="Store announcements">
      <div className="container announcement-inner">
        <span className="announcement-item">
          <Sparkles size={12} aria-hidden="true" />
          <span>Complimentary Singapore Delivery on Orders Over SGD $120</span>
        </span>
        <span className="announcement-sep" aria-hidden="true">•</span>
        <Link to="/workshop" className="announcement-link">
          Bespoke Scent Workshops Now Open for Booking
        </Link>
      </div>
    </div>
  );
}
