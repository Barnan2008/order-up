function hoursFromNow(hours) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

export const ORDER_COLUMNS = [
  {
    id: 'todo',
    title: 'To Do',
    subtitle: 'Waiting in the kitchen',
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    subtitle: 'Currently being prepared',
  },
  {
    id: 'served',
    title: 'Served',
    subtitle: 'Successfully completed',
  },
];

export const INITIAL_CHEFS = [
  {
    id: 'chef-barnan',
    name: 'Barnan',
    role: 'Frontend & Design Lead',
    initials: 'BM',
    color: '#FF9E64',
  },
  {
    id: 'chef-vaibhav',
    name: 'Vaibhav',
    role: 'Operations & Logistics',
    initials: 'VK',
    color: '#FFC857',
  },
  {
    id: 'chef-krithik',
    name: 'Krithik',
    role: 'Media & Content Chef',
    initials: 'KR',
    color: '#7DD3FC',
  },
  {
    id: 'chef-ananya',
    name: 'Ananya',
    role: 'Outreach & Sponsorships',
    initials: 'AN',
    color: '#86EFAC',
  },
  {
    id: 'chef-rohan',
    name: 'Rohan',
    role: 'Problem Setter & Tech',
    initials: 'RD',
    color: '#C4B5FD',
  },
];

export function createSampleOrders() {
  return [
    {
      id: 'ORD-101',
      title: 'Design Event Posters & Banners',
      description:
        'Create the main A3 poster, standee layout, and digital banners for the CodeChef VIT overnight hackathon.',
      chefId: 'chef-barnan',
      deadline: hoursFromNow(-6),
      priority: 'HIGH',
      status: 'todo',
    },
    {
      id: 'ORD-102',
      title: 'Confirm Auditorium AV Booking',
      description:
        'Finalize Anna Auditorium booking sheet, wireless mics, projector calibration, and backup power line.',
      chefId: 'chef-vaibhav',
      deadline: hoursFromNow(14),
      priority: 'HIGH',
      status: 'todo',
    },
    {
      id: 'ORD-103',
      title: 'Draft Sponsor Pitch Deck',
      description:
        'Polish tier benefits, previous footfall metrics, and branding placement slides for tech partners.',
      chefId: 'chef-ananya',
      deadline: hoursFromNow(48),
      priority: 'MEDIUM',
      status: 'todo',
    },
    {
      id: 'ORD-104',
      title: 'Prepare Registration Desk Checklist',
      description:
        'Print QR check-in sheets, ID badge lanyards, and volunteer rotation schedule for Gate 1.',
      chefId: 'chef-vaibhav',
      deadline: hoursFromNow(72),
      priority: 'LOW',
      status: 'todo',
    },
    {
      id: 'ORD-105',
      title: 'Edit Teaser Instagram Reel',
      description:
        'Cut 30-second high-energy hype reel with speaker clips, captions, and event reveal countdown.',
      chefId: 'chef-krithik',
      deadline: hoursFromNow(18),
      priority: 'HIGH',
      status: 'in-progress',
    },
    {
      id: 'ORD-106',
      title: 'Build Live Event Microsite',
      description:
        'Assemble responsive landing page with schedule timeline, FAQs, and team registration CTA.',
      chefId: 'chef-barnan',
      deadline: hoursFromNow(30),
      priority: 'MEDIUM',
      status: 'in-progress',
    },
    {
      id: 'ORD-107',
      title: 'Test DSA Contest Problem Set',
      description:
        'Verify constraints, corner-case test files, and editorials for the preliminary coding round.',
      chefId: 'chef-rohan',
      deadline: hoursFromNow(26),
      priority: 'HIGH',
      status: 'in-progress',
    },
    {
      id: 'ORD-108',
      title: 'Finalize Faculty Approval Letter',
      description:
        'Collected signed permission letter from DSW and faculty coordinator for late-night venue access.',
      chefId: 'chef-vaibhav',
      deadline: hoursFromNow(-24),
      priority: 'HIGH',
      status: 'served',
    },
    {
      id: 'ORD-109',
      title: 'Publish Volunteer Recruitment Form',
      description:
        'Launched Google Form across club WhatsApp channels and closed initial 42 volunteer responses.',
      chefId: 'chef-ananya',
      deadline: hoursFromNow(-12),
      priority: 'LOW',
      status: 'served',
    },
    {
      id: 'ORD-110',
      title: 'Set Up Discord Event Channels',
      description:
        'Configured announcement, mentor-help, team-finder, and submission bot channels with roles.',
      chefId: 'chef-rohan',
      deadline: hoursFromNow(-4),
      priority: 'MEDIUM',
      status: 'served',
    },
  ];
}
