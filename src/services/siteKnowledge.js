// src/services/siteKnowledge.js
// Extracts live knowledge from localStorage and dynamic structures

export function extractSiteKnowledge() {
  const settings = JSON.parse(localStorage.getItem('tz_admin_settings') || '{}')
  const pricing = JSON.parse(localStorage.getItem('tz_admin_pricing') || '{}')
  const tournaments = JSON.parse(localStorage.getItem('tz_admin_tournaments') || '[]')
  const bookings = JSON.parse(localStorage.getItem('tz_bookings') || '[]')

  const defaultSettings = {
    turfName: 'TurfZone Arena',
    address: 'No. 12, Ambattur Industrial Estate, Chennai – 600058',
    phone: '+91 98765 43210',
    email: 'hello@turfzone.in',
    whatsapp: '919876543210',
    openFrom: '06:00',
    openTo: '22:00'
  }

  const mergedSettings = { ...defaultSettings, ...settings }
  
  const venue = {
    turfName: mergedSettings.turfName || defaultSettings.turfName,
    address: mergedSettings.turfAddress || mergedSettings.address || defaultSettings.address,
    phone: mergedSettings.phone || defaultSettings.phone,
    email: mergedSettings.email || defaultSettings.email,
    whatsapp: mergedSettings.whatsapp || defaultSettings.whatsapp
  }

  const defaultPricing = {
    football: 600,
    cricket: 700,
    fullDay: 4500,
    peakHourSurcharge: 0,
    peakHoursStart: '18:00',
    peakHoursEnd: '21:00',
    weekendSurcharge: 0
  }

  const pricingData = {
    football: pricing.football || defaultPricing.football,
    cricket: pricing.cricket || defaultPricing.cricket,
    fullDay: pricing.fullDay || defaultPricing.fullDay,
    peakHourSurcharge: pricing.peakHourSurcharge || defaultPricing.peakHourSurcharge,
    peakHoursStart: pricing.peakHours?.start || defaultPricing.peakHoursStart,
    peakHoursEnd: pricing.peakHours?.end || defaultPricing.peakHoursEnd,
    weekendSurcharge: pricing.weekendSurcharge || defaultPricing.weekendSurcharge
  }

  const openHoursFrom = mergedSettings.operatingHoursFrom || mergedSettings.openFrom || defaultSettings.openFrom
  const openHoursTo = mergedSettings.operatingHoursTo || mergedSettings.openTo || defaultSettings.openTo

  const todayStr = new Date().toISOString().split('T')[0]
  const todayBookings = bookings.filter(b => b.date === todayStr && (b.status === 'Confirmed' || b.status === 'Blocked'))

  const TIME_SLOTS = [
    '06:00 AM - 07:00 AM',
    '07:00 AM - 08:00 AM',
    '08:00 AM - 09:00 AM',
    '09:00 AM - 10:00 AM',
    '10:00 AM - 11:00 AM',
    '11:00 AM - 12:00 PM',
    '12:00 PM - 01:00 PM',
    '01:00 PM - 02:00 PM',
    '02:00 PM - 03:00 PM',
    '03:00 PM - 04:00 PM',
    '04:00 PM - 05:00 PM',
    '05:00 PM - 06:00 PM',
    '06:00 PM - 07:00 PM',
    '07:00 PM - 08:00 PM',
    '08:00 PM - 09:00 PM',
    '09:00 PM - 10:00 PM',
    '10:00 PM - 11:00 PM'
  ]

  const bookedSlots = new Set()
  todayBookings.forEach(b => {
    const slots = b.slots || (b.timeSlot ? [b.timeSlot] : [])
    slots.forEach(s => bookedSlots.add(s))
  })

  const todayAvailability = TIME_SLOTS.map(slot => ({
    slot,
    status: bookedSlots.has(slot) ? 'BOOKED' : 'AVAILABLE'
  }))

  return {
    venue,
    currentDate: todayStr,
    pricing: pricingData,
    slots: {
      operatingHours: `${openHoursFrom} - ${openHoursTo}`,
      todayAvailability
    },
    tournaments: {
      open: tournaments.filter(t => t.status === 'open')
    }
  }
}
