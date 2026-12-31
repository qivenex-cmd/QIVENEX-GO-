import { canChange } from '../../lib/bookings'
import type { Specs } from '../spec'

const str = (v: unknown) => String(v ?? '').trim()

export const BARBING: Specs = {
  cancel: {
    title: 'Cancel booking',
    blocks: (app) => {
      const refs = app.myBookings.filter((b) => canChange(b.status)).map((b) => b.ref)
      return refs.length
        ? [{ t: 'pick', key: 'cancelBooking', label: 'Which booking?', options: refs, required: true }, { t: 'pick', key: 'cancelWhy', label: 'Why?', options: ['Change of plan', 'Wrong time', 'Found another shop'], required: true }]
        : [{ t: 'text', body: 'You have no booking that can be cancelled.' }]
    },
    action: { label: 'Cancel booking', run: (app, v) => (app.myBookings.some((b) => b.ref === v.cancelBooking) && app.cancelBooking(str(v.cancelBooking), 'customer') ? undefined : 'Choose a booking that has not started.'), done: ['Booking cancelled', 'The time is free for someone else.'], next: '/barbing/bookings' },
  },
  rate: {
    title: 'Rate your cut',
    blocks: [{ t: 'stars', key: 'cutStars', label: 'How was the cut?', required: true }, { t: 'stars', key: 'cutTime', label: 'Did they keep to time?', required: true }, { t: 'field', key: 'cutReview', label: 'Review (optional)', icon: 'chatbubble-outline', rule: 'optional', keep: true }],
    action: { label: 'Send rating', done: ['Thank you', 'Your review shows on the shop’s reviews page.'], next: '/barbing' },
  },
  'hair-notes': {
    title: 'My hair notes',
    blocks: [{ t: 'text', body: 'Save how you like it, so you do not have to explain each time.' }, { t: 'pick', key: 'clipper', label: 'Clipper guard', options: ['0', '1', '2', '3', 'Scissors only'] }, { t: 'pick', key: 'hairSkin', label: 'Skin', options: ['Not sensitive', 'Sensitive', 'Gets razor bumps'] }, { t: 'field', key: 'hairNote', label: 'Anything else? (optional)', rule: 'optional', keep: true }],
    action: { label: 'Save notes' },
  },
  reminders: {
    title: 'Visit reminders',
    blocks: [{ t: 'pick', key: 'cutEvery', label: 'I like a cut every', options: ['1 week', '2 weeks', '3 weeks', '1 month'], required: true }, { t: 'text', body: 'Saves your choice. Real reminders need a push service, which is not connected.' }],
    action: { label: 'Save' },
  },
  group: {
    title: 'Group booking',
    blocks: [{ t: 'text', body: 'For weddings, teams and families.' }, { t: 'pick', key: 'groupSize', label: 'How many people?', options: ['3 to 5', '6 to 10', 'More than 10'], required: true }, { t: 'field', key: 'groupWhen', label: 'When and where?', icon: 'calendar-outline' }],
    action: { label: 'Send request', run: (app, v) => app.reportIssue('Group barbing request', '', `${str(v.groupSize)} people. ${str(v.groupWhen)}`), done: ['Request sent', 'Admin can see it under Issues.'], next: '/barbing/more' },
  },
  children: {
    title: 'Children’s cuts',
    blocks: [{ t: 'qa', items: [['Is there a barber for children?', 'In this demo, Demo Barber 4 at North Chair Studio.'], ['Can I stay with my child?', 'Yes. A parent or guardian should stay for the whole visit.'], ['How long does it take?', 'Plan for 30 minutes, and bring something to watch or hold.']] }, { t: 'links', items: [{ icon: 'person', label: 'See Demo Barber 4', href: '/barbing/barber/k4' }] }],
  },
  'home-visits': {
    title: 'Home visits',
    blocks: [{ t: 'qa', items: [['What does it cost?', 'A sample ₦1,500 on top of the service.'], ['What should I prepare?', 'A chair, good light and a power socket.'], ['Is it safe?', 'A real service must check each barber’s identity before sending them to homes.']] }, { t: 'links', items: [{ icon: 'calendar', label: 'Book a home visit', href: '/barbing/book/service' }] }],
  },
  aftercare: {
    title: 'Aftercare tips',
    blocks: [{ t: 'qa', items: [['After a fade', 'Rinse off loose hair and keep the scalp moisturised.'], ['After a shave', 'Use cool water and avoid touching the skin for a few hours.'], ['Razor bumps', 'Let them settle before the next shave. See a pharmacist or doctor if they are painful.']] }],
  },
  hygiene: {
    title: 'Hygiene promise',
    blocks: [{ t: 'text', body: 'Suggested standards for shops to agree to. Nobody has inspected or signed these in the demo.' }, { t: 'facts', rows: [['Clippers', 'Cleaned after each person'], ['Blades', 'New for every shave'], ['Towels', 'Fresh for every person']] }],
  },
  help: {
    title: 'Barbing help',
    blocks: [{ t: 'qa', items: [['How do I pay?', 'Pay the shop after your cut. The demo takes no money.'], ['Can I change the time?', 'Yes, until the barber starts. The shop has to accept the new time.'], ['What if I am late?', 'Message the shop. Each real shop will need its own rule.']] }, { t: 'links', items: [{ icon: 'chatbubbles', label: 'Contact support', href: '/contact' }] }],
  },
}
