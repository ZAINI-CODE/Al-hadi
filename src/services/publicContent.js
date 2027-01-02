export const guides = {
  about: {
    title: 'About Fun_Farmhouses', topic: 'Planning a visit',
    intro: 'We help you plan a day out, a family gathering or a celebration on Bedian Road and Barki Road in Lahore.',
    sections: [
      ['Compare places', 'Browse photos, check prices and look for the facilities your group needs. You can save a shortlist on your phone without signing up.'],
      ['Speak to one team', 'Pick a date and time on the farmhouse page. Your WhatsApp draft includes the venue and slot, so our team can check the details without asking you to start over.'],
      ['Plan your arrival', 'We share exact directions privately. Ask for the entrance pin and parking instructions before setting off.']
    ]
  },
  safety: {
    icon: 'FiShield', title: 'Guest safety', topic: 'Safety',
    intro: 'For immediate danger, contact local emergency services first. Our support inbox is for non-urgent concerns.',
    sections: [
      ['Before your visit', 'Ask about access, pool arrangements and any house rules that affect your group. Keep the agreed booking details and directions with you.'],
      ['Report a concern', 'Tell us the farmhouse name, visit date and what happened. Leave out passwords, card details and verification codes.']
    ]
  },
  'booking-guide': {
    icon: 'FiCalendar', title: 'How to book', topic: 'Planning a visit',
    intro: 'Choose a farmhouse, ask about a time slot on WhatsApp and get written confirmation from our team.',
    sections: [
      ['Choose a farmhouse', 'Search by road, group size and budget. Open a venue to see its photos, facilities and starting rates. Save favourites with the heart to compare them later.'],
      ['Pick a date and time', 'Tap Enquire and select your date. Choose 10 AM to 4 PM, 5 PM to 11 PM or midnight to 6 AM. Night starts at the beginning of the date you select. Its price includes the extra Rs 5,000.'],
      ['Send your WhatsApp enquiry', 'Add your guest count and tap Ask on WhatsApp. If your plans are flexible, choose Ask about all slots. Review the draft and press Send in WhatsApp.'],
      ['Confirm the details', 'Ask which hours, facilities, decorations, catering and other charges are included. Get the total in PKR, payment details and cancellation terms in writing before paying.'],
      ['Keep your confirmation', 'An enquiry alone does not reserve the venue. Wait for written confirmation of the farmhouse, date, guest count and agreed rate. Keep the confirmation and directions handy for your visit.']
    ] },
  changes: {
    icon: 'FiHelpCircle', title: 'Changes and cancellations', topic: 'Change or cancel',
    intro: 'Contact us with your booking reference so we can check the terms for your farmhouse.',
    sections: [
      ['Check your confirmation', 'Change deadlines, deposits and refund terms can differ by venue and event. Look at the terms you received when booking.'],
      ['Request a change', 'Send the farmhouse name, booked date, booking reference and preferred new date to our support team. Ask about any price difference before agreeing to a change.'],
      ['Request a cancellation', 'Ask our team to confirm any applicable fees, refundable amount and timing in writing. Your message is a request. Wait for confirmation before making other arrangements.']
    ] },
  privacy: {
    icon: 'FiLock', title: 'Privacy', topic: 'Privacy',
    intro: 'Here is what stays on your device and what you choose to send to our team.',
    sections: [
      ['Search and saved places', 'Your theme and saved farmhouse IDs stay in this browser. Search filters appear in the page address and browser history. Avoid entering personal details in search. Remove a favourite by tapping its heart again.'],
      ['Messages and bookings', 'Your email app or WhatsApp opens a draft with the details you choose. You decide when to send it. The service you select handles the conversation. Our team keeps booking details, guest contact information and payment records for managing reservations.'],
      ['Farmhouse assistant', 'The assistant keeps up to eight exchanges in this tab. Clear the chat or reload to remove them. Each question goes to our server. When AI is enabled, a provider may process your question and public search results. We do not store a chat transcript on our server. Avoid sharing personal information.'],
      ['Private feedback', 'Ratings and comments go to our team for review. They are not published. Feedback is available for up to 180 days. Please leave names and contact details out of reviews.'],
      ['Questions about your data', 'Contact support to ask about a record, correct your information or request deletion. Never send passwords, payment card details or one-time codes.']
    ] }
};

export const questions = [
  ['How do I check a date?', 'Tap Enquire to open the calendar. Choose a date, then a time or Ask about all slots. Send the WhatsApp message for confirmation. The calendar does not show live availability.'],
  ['What does the starting price include?', 'Each slot lasts six hours. Morning runs from 10 AM to 4 PM and evening runs from 5 PM to 11 PM. The night slot runs from midnight to 6 AM on the selected date. Its displayed price already includes the extra Rs 5,000. Ask about catering and other extras separately.'],
  ['Which date should I pick for midnight?', 'For the night after Saturday evening, choose Sunday. The slot starts at 12 AM on Sunday and ends at 6 AM that morning. All times are in Lahore.'],
  ['Where is the exact location?', 'We keep exact addresses private. Enquire on WhatsApp and our team can share directions with you directly.'],
  ['Why did a farmhouse disappear after filtering?', 'The guest filter hides places with unconfirmed capacity. A maximum price hides places without a published rate. Clear the filters to see them again.'],
  ['How do I change my booking?', 'Use the changes and cancellations guide, then contact support with your booking reference, venue and date.'],
  ['How do I send feedback?', 'Open the farmhouse and choose Leave feedback. Choose a rating and topic, then send a private comment to our team. For help with a current visit, contact support directly.']
];

export const pages = {
  '/': ['Explore farmhouses', 'Compare farmhouses in Lahore, browse photo galleries and filter by road, facilities, budget and group size.'],
  '/search': ['Search and filters', 'Search by road, guest count, budget and facilities.'],
  '/saved': ['Saved places', 'Use the heart on a photo to save a farmhouse in this browser.'],
  '/saved/search': ['Search saved places', 'Filter your saved farmhouses.'],
  '/menu': ['Menu and themes', 'Choose the Garden, Terracotta or Midnight theme.'],
  '/assistant': ['Farmhouse assistant', 'Find, compare and ask about listed farmhouses.'],
  '/help': ['Help centre', 'Find answers to common questions.'],
  '/contact': ['Contact support', 'Send our team an email or WhatsApp draft for help with an enquiry or booking.'],
  ...Object.fromEntries(Object.entries(guides).map(([key, guide]) => ['/' + key, [guide.title, guide.intro]]))
};
export const supportPages = ['help', 'contact', ...Object.keys(guides)];
