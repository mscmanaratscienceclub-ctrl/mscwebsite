import type { FormField } from '@/models/Schema';

export const site = {
  name: 'Manarat Science Club',
  shortName: 'MSC',
  tagline: 'Where curiosity meets creativity.',
  school: 'Manarat Dhaka International School & College',
  address: 'Gulshan, Dhaka-1212',
  email: 'info@manaratscience.club',
  metrics: [
    { value: '300+', key: 'metric_members' },
    { value: '43', key: 'metric_projects' },
    { value: '18', key: 'metric_accolades' },
  ],
  divisions: [
    {
      slug: 'activity',
      name: 'Activity',
      art: 'activity',
      tone: 'red',
      lead: { name: 'Omama Salehin', role: 'Activity HOD' },
    },
    {
      slug: 'media',
      name: 'Media',
      art: 'media',
      tone: 'blue',
      lead: { name: 'Aarina Moitry', role: 'Media HOD' },
    },
    {
      slug: 'academic',
      name: 'Academic',
      art: 'academic',
      tone: 'yellow',
      lead: { name: 'Sazid Hasan Safwan', role: 'Academics HOD' },
    },
    {
      slug: 'it',
      name: 'IT',
      art: 'it',
      tone: 'blue',
      lead: { name: 'Abrar Jawad', role: 'IT HOD' },
    },
    {
      slug: 'engineering',
      name: 'Engineering and Innovation',
      art: 'engineering',
      tone: 'yellow',
      lead: { name: 'Mohammad Tahiad Islam', role: 'Engineering & Innovation HOD' },
    },
    {
      slug: 'creative',
      name: 'Creative',
      art: 'creative',
      tone: 'blue',
      lead: { name: 'Shafe Islam Alfe', role: 'Creative Director' },
    },
  ],
  leadership: [
    ['Mohammad Ajmain Faieq', 'President'],
    ['Nafisa Nawar', 'Vice President'],
    ['Yasa Rahman', 'General Secretary'],
    ['Zarifah Tasnim', 'General Secretary'],
  ],
} as const;

export const starterEvents = [
  {
    title: 'Radio Telescope Open Night',
    description:
      'An evening under the dish: live demonstrations of our radio telescope, short talks on signals from space, and hot drinks on the lawn.',
    location: 'School Observatory Lawn',
    category: 'Showcase',
    startsAt: new Date('2026-12-05T18:00'),
    endsAt: new Date('2026-12-05T20:30'),
    status: 'published',
  },
  {
    title: 'Winter Science Fair',
    description:
      'Forty student projects across physics, chemistry, biology, and computing, judged by alumni and open to every family in the school.',
    location: 'Main Hall & Grounds',
    category: 'Fair',
    startsAt: new Date('2026-12-12T10:00'),
    endsAt: new Date('2026-12-12T16:00'),
    status: 'published',
  },
  {
    title: 'Python for Scientists',
    description:
      'A hands-on introduction to plotting data and fitting models in Python, aimed at members preparing their first research write-up.',
    location: 'IT Lab 2',
    category: 'Workshop',
    startsAt: new Date('2027-01-09T14:00'),
    endsAt: new Date('2027-01-09T16:00'),
    status: 'published',
  },
  {
    title: 'Astrophotography Walk',
    description:
      'A guided rooftop session on capturing the night sky with a phone and a tripod, led by the Media division.',
    location: 'Rooftop Garden',
    category: 'Workshop',
    startsAt: new Date('2027-01-17T17:30'),
    endsAt: null,
    status: 'published',
  },
  {
    title: 'Journal Editorial Meeting',
    description:
      'The editorial board reviews submissions for the spring issue and assigns reviewers for the next round of student papers.',
    location: 'Library Seminar Room',
    category: 'Meeting',
    startsAt: new Date('2027-01-24T15:00'),
    endsAt: null,
    status: 'published',
  },
  {
    title: 'Engineering Build Sprint',
    description:
      'A one-day build marathon: teams prototype a working mechanism from a shared kit and demo it to the club at closing.',
    location: 'Maker Space',
    category: 'Workshop',
    startsAt: new Date('2027-02-07T10:00'),
    endsAt: new Date('2027-02-07T15:00'),
    status: 'published',
  },
] as const;

export const starterPosts = [
  {
    title: 'The science of asking better questions',
    slug: 'asking-better-questions',
    excerpt: 'Curiosity becomes research when we learn how to make a question testable.',
    content:
      'Science begins with attention. At MSC, questions become experiments, evidence, and conversations worth sharing.',
  },
  {
    title: 'Inside our robotics workshop',
    slug: 'inside-robotics-workshop',
    excerpt: 'A look at the sensors, teamwork, and rapid iterations behind our student builds.',
    content:
      'Robotics is where mechanics, electronics, and patient debugging meet. Every prototype gives us a better next question.',
  },
] as const;

export const volunteerFields = [
  { key: 'fullName', label: 'Full name', type: 'text', required: true },
  {
    key: 'classSection',
    label: 'Class & section',
    type: 'text',
    required: true,
  },
  { key: 'phone', label: 'Phone number', type: 'tel', required: true },
  {
    key: 'reason',
    label: 'Why would you like to volunteer?',
    type: 'textarea',
    required: true,
  },
] satisfies FormField[];
