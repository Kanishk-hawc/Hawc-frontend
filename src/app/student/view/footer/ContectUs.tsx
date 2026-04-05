import React, { useEffect } from "react";
import { MapPin, Phone, Mail, Globe, ArrowRight } from "lucide-react";

interface ContactPageProps {
  isDarkMode?: boolean;
}

const ContactPage: React.FC<ContactPageProps> = ({ isDarkMode = false }) => {
  const bgColor = isDarkMode ? "bg-transparent" : "bg-gray-50";
  const textColor = isDarkMode ? "text-white" : "text-slate-900";
  const textSecondaryColor = isDarkMode ? "text-slate-400" : "text-slate-600";
  const subCardBg = isDarkMode ? "bg-white/5 hover:bg-white/10" : "bg-white hover:bg-slate-50";
  const borderColor = isDarkMode ? "border-white/10" : "border-slate-200";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const ContactCard = ({ icon: Icon, title, content, link, linkText }: any) => (
    <div className={`group relative p-6 rounded-2xl border ${borderColor} ${subCardBg} transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl`}>
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-xl ${isDarkMode ? "bg-indigo-500/20 text-indigo-400" : "bg-indigo-50 text-indigo-600"} group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={24} />
        </div>
        <div className="flex-1">
          <h3 className={`text-lg font-bold ${textColor} mb-2`}>{title}</h3>
          <div className={`text-sm leading-relaxed ${textSecondaryColor} mb-4 whitespace-pre-line`}>
            {content}
          </div>
          {link && (
            <a 
              href={link} 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-indigo-500 font-semibold text-sm hover:gap-3 transition-all"
            >
              {linkText || "Learn more"} <ArrowRight size={14} />
            </a>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${bgColor} relative overflow-hidden py-16 px-4 mb-20 md:mb-0`}>
      {/* Dynamic Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className={`absolute -top-24 -left-24 w-96 h-96 rounded-full blur-[120px] opacity-20 animate-pulse ${isDarkMode ? "bg-indigo-600" : "bg-indigo-400"}`}></div>
        <div className={`absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full blur-[150px] opacity-10 animate-pulse delay-700 ${isDarkMode ? "bg-purple-600" : "bg-purple-300"}`}></div>
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* Header Section */}
        <div className="max-w-3xl mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 text-indigo-500 text-sm font-bold mb-6">
            <Globe size={16} /> CONNECT GLOBALLY
          </div>
          <h1 className={`text-5xl md:text-6xl font-black tracking-tight ${textColor} mb-6 leading-tight`}>
            Let's Start a <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">Conversation</span>
          </h1>
          <p className={`text-xl ${textSecondaryColor} leading-relaxed`}>
            How & Why Cognition R&D Private Limited is dedicated to pushing boundaries. 
            Reach out to our teams in Indore or Bengaluru.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left Column: Info Grid */}
          <div className="lg:col-span-7 grid md:grid-cols-2 gap-6 items-start">
            <ContactCard 
              icon={MapPin}
              title="Indore HQ"
              content="Panchvati Nagar 178 Aerodrum Road,\nNear Airport, Indore, MP 452006"
              link="https://maps.google.com/?q=Panchvati+Nagar+178+Aerodrum+Road+Indore"
              linkText="Get Directions"
            />
            <ContactCard 
              icon={MapPin}
              title="Bengaluru Office"
              content="C 02 Club Meadows House of Hiranandani,\nBegur, Bengaluru, KA 560076"
              link="https://maps.google.com/?q=Club+Meadows+House+of+Hiranandani+Begur+Bengaluru"
              linkText="Get Directions"
            />
            <ContactCard 
              icon={Phone}
              title="Direct Line"
              content="+91 9902570374\nAvailable Mon-Sat, 9AM-6PM"
              link="tel:+919902570374"
              linkText="Call Now"
            />
            <ContactCard 
              icon={Mail}
              title="Project Inquiries"
              content="hawc.technologies@gmail.com\nAvg. response time: 2 hours"
              link="mailto:hawc.technologies@gmail.com"
              linkText="Send Email"
            />

            {/* Premium Stats/Info Sub-bar */}
            <div className={`md:col-span-2 p-8 rounded-3xl border border-dashed ${borderColor} ${isDarkMode ? "bg-white/5" : "bg-slate-100/50"} flex flex-wrap gap-8 items-center justify-between`}>
              <div>
                <p className={`text-sm font-bold uppercase tracking-wider ${textSecondaryColor} mb-1`}>Founded</p>
                <p className={`text-2xl font-black ${textColor}`}>R&D Focused</p>
              </div>
              <div className="h-10 w-px bg-slate-500/20 hidden md:block"></div>
              <div>
                <p className={`text-sm font-bold uppercase tracking-wider ${textSecondaryColor} mb-1`}>Location</p>
                <p className={`text-2xl font-black ${textColor}`}>Pan India</p>
              </div>
              <div className="h-10 w-px bg-slate-500/20 hidden md:block"></div>
              <div className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 cursor-pointer transition-colors">
                Contact Us
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Map */}
          <div className="lg:col-span-5 relative group min-h-[500px]">
             <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500/30 to-purple-500/30 rounded-[2.5rem] blur-xl opacity-0 group-hover:opacity-100 transition duration-700"></div>
             <div className={`relative h-full w-full rounded-[2.5rem] overflow-hidden border-4 ${isDarkMode ? "border-white/5 shadow-2xl shadow-indigo-500/10" : "border-white shadow-xl"}`}>
                <iframe
                  title="company-location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3682.7932745074324!2d75.82701!3d22.724383!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3962fdc5f65a79a9%3A0xdda3c1b69a4e2e6c!2s178%2C%20Aerodrum%20Rd%2C%20Shakti%20Nagar%2C%20Parihar%20Market%2C%20Sadhna%20Nagar%2C%20Indore%2C%20Madhya%20Pradesh%20452006!5e0!3m2!1sen!2sin!4v1692789000000!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  className="filter grayscale-[0.2] contrast-[1.1] hover:grayscale-0 transition-all duration-700"
                  style={{ border: 0, minHeight: '500px' }}
                  loading="lazy"
                  allowFullScreen
                ></iframe>
                
                {/* Floating Map Label */}
                <div className="absolute top-6 left-6 p-4 rounded-2xl bg-white/90 dark:bg-black/80 backdrop-blur-md shadow-lg border border-white/20">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                    <p className={`text-sm font-bold ${textColor}`}>Live HQ Location</p>
                  </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;