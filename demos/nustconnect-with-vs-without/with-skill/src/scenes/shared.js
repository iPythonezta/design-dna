// Content that more than one scene needs.
export const SERVICES = [
  { g: 0, icon: 'car', name: 'RideShare', text: 'Find or offer a seat' },
  { g: 0, icon: 'calendar', name: 'Trips & Meetups', text: 'Plan a day together' },
  { g: 0, icon: 'map', name: 'Campus Map', text: 'Find any building' },
  { g: 0, icon: 'compass', name: 'Freshie Guide', text: 'First weeks, explained' },
  { g: 1, icon: 'bag', name: 'Marketplace', text: 'Buy and sell on campus' },
  { g: 1, icon: 'users', name: 'SkillSwap', text: 'Teach, learn, team up' },
  { g: 1, icon: 'lost', name: 'Lost & Found', text: 'Matches lost with found' },
  { g: 1, icon: 'receipt', name: 'Bill Splitting', text: 'See who owes what' },
  { g: 2, icon: 'star', name: 'Review Hub', text: 'Teachers, cafes, hostels' },
  { g: 2, icon: 'briefcase', name: 'Opportunities', text: 'Internships and referrals' },
  { g: 2, icon: 'cap', name: 'Alumni', text: 'Graduates to ask' },
  { g: 3, icon: 'help', name: 'Help Box', text: 'Ask anonymously' },
  { g: 3, icon: 'clipboard', name: 'Complaints', text: 'Report and follow' },
  { g: 3, icon: 'bookOpen', name: 'FAQ', text: 'Quick answers' },
  { g: 3, icon: 'heart', name: 'Donations', text: 'Help campus causes' },
];
export const GROUPS = ['Get around', 'Share & trade', 'Learn & grow', 'Support'];

/** Headline box: 96px words in the gradient outline, used at any scale. --g is the strength of outline and paper. */
export const hl = (text, rev) => `<div class="hl ${rev ? 'rev' : ''}"><div class="clip"><span>${text}</span></div></div>`;
