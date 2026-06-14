import { MessageSquareCode } from 'lucide-react';

export default function WhatsAppButton() {
  const storedSettings = localStorage.getItem("tz_admin_settings");
  let phone = "919876543210";
  
  if (storedSettings) {
    try {
      const parsed = JSON.parse(storedSettings);
      if (parsed.whatsapp) {
        phone = parsed.whatsapp;
      }
    } catch (e) {
      console.error("Error reading WhatsApp setting:", e);
    }
  }

  const whatsappUrl = `https://wa.me/${phone}?text=Hi!%20I%20want%20to%20book%20a%20turf%20slot.`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      referrerPolicy="no-referrer"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 group flex items-center justify-center pointer-events-auto"
      aria-label="Contact TurfZone on WhatsApp"
    >
      {/* Dynamic pulsing status ring */}
      <span className="absolute inline-flex h-14 w-14 rounded-full bg-emerald-500/30 animate-pulse" />
      <span className="absolute inline-flex h-16 w-16 rounded-full bg-emerald-500/10 animate-ping duration-1000" />
      
      {/* Icon housing */}
      <div className="relative bg-emerald-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 hover:bg-emerald-600 transition-all duration-300 flex items-center justify-center">
        {/* Simple inline SVG resembling modern flat whatsapp, or standard lucide-react with MessageSquareCode */}
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6 fill-current"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.748.002-2.607-1.01-5.059-2.85-6.902C16.642 2.11 14.195 1.09 11.59 1.09 6.151 1.09 1.727 5.46 1.723 10.84c-.001 1.74.47 3.441 1.363 4.953l-.895 3.272 3.393-.89c1.478.807 3.111 1.232 4.673 1.231z"/>
          <path d="M16.918 13.905c-.267-.133-1.578-.778-1.823-.866-.245-.09-.423-.133-.6.133s-.69.866-.845 1.043c-.155.178-.31.2-.577.067a9.8 9.8 0 0 1-2.14-1.32 10.81 10.81 0 0 1-1.481-1.84c-.156-.266-.017-.411.117-.544.12-.12.267-.31.4-.467a1.76 1.76 0 0 0 .267-.444c.09-.178.044-.334-.022-.467-.067-.133-.6-1.444-.822-1.978-.217-.522-.455-.455-.6-.467-.135-.011-.29-.011-.445-.011a.85.85 0 0 0-.623.29c-.21.233-.8 1.782-1.022 1.956-.223.178-.445.244-.734.1a12.1 12.1 0 0 1-2.903-2.529 13.3 13.3 0 0 1-1.978-2.46c-.178-.3-.022-.461.123-.6.13-.125.267-.323.4-.483.136-.16.182-.267.273-.445s.044-.333-.022-.467c-.067-.133-.6-1.444-.822-1.978a.4.4.004-.378-.422c-.134-.011-.29-.011-.445-.011a1.27 1.27 0 0 0-.912.42c-.222.178-1.033.911-1.033 2.112S4.85 11.234 4.939 11.378c.09.133 2.13 3.25 5.16 4.56.72.311 1.284.498 1.724.639.722.23 1.378.197 1.9.12.578-.087 1.578-.644 1.8-.1.444.223.2.6.488.667.288s.666 1.578.1 1.8.133h.001z"/>
        </svg>
      </div>

      {/* Floating tooltip label */}
      <span className="absolute right-16 pr-2 py-1 rounded bg-[#111916] text-[#E8F5E9] border border-primary/20 text-xs font-medium font-sans whitespace-nowrap opacity-0 scale-90 select-none pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
        Inquire/Query Ground
      </span>
    </a>
  );
}
