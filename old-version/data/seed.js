// Starter data – used only the first time the server runs (creates data/db.json).
// Edit or delete these courses from the admin panel.
// NOTE: these are SAMPLE courses. Lesson videos are placeholders (Zed Plus YouTube videos) — replace with the real lesson videos and prices.
const now = new Date().toISOString();
const yt = id => `https://www.youtube.com/watch?v=${id}`;
const V1 = yt('evgZJUg3Ubg'), V2 = yt('ZxDYvxvLtK0'), V3 = yt('ykS5ljKnWXU');

module.exports = {
  users: [], purchases: [], orders: [], enquiries: [], settings: {},
  clients: [
    {
      "id": "cl-sehwag",
      "name": "Virender Sehwag",
      "designation": "Former Indian international cricketer",
      "breed": "",
      "service": "",
      "testimonial": "",
      "photo": "",
      "order": 1,
      "featured": true,
      "published": true
    },
    {
      "id": "cl-anuj",
      "name": "Anuj Chaudhary",
      "designation": "SP, Uttar Pradesh Police",
      "breed": "",
      "service": "",
      "testimonial": "",
      "photo": "",
      "order": 2,
      "featured": true,
      "published": true
    }
  ],
  courses: [
    {
      id: 'c-puppy-foundation', /*tags:c-puppy-foundation*/ tags: ["Puppy","Pet Parents","Obedience","Socialisation"], slug: 'puppy-foundation-for-pet-parents', published: true, createdAt: now,
      title: 'Puppy Foundation for Pet Parents',
      subtitle: 'Raise a confident, well-mannered puppy from day one.',
      category: 'Pet Parents', level: 'Beginner', language: 'Hindi / English', instructor: 'Arun Kumar',
      price: 1499, mrp: 2499, thumbnail: '/img/gsd-pair.jpg', baseStudents: 0,
      description: 'A practical, step-by-step programme for new puppy parents. Learn how to socialise your puppy, build the first commands, set up crate training and house manners, and solve the everyday challenges every puppy parent faces.\n\nEvery lesson is filmed with real Zed Plus KENNEL puppies, so you see exactly what good timing, rewards and handling look like.',
      outcomes: ['Socialisation and environmental exposure plan', 'Recall, sit, down, place and heel foundations', 'Crate training and house manners', 'Fixing leash pulling and mouthing', 'Building a consistent home routine'],
      lessons: [
        { id: 'l1', title: 'Welcome — How Puppies Learn', duration: '', summary: 'Our philosophy and what you will achieve in this course.', videoUrl: V1 },
        { id: 'l2', title: 'Socialisation & Environmental Exposure', duration: '', summary: 'Safe exposure to people, sounds, surfaces and places.', videoUrl: V2 },
        { id: 'l3', title: 'Name, Recall and Sit', duration: '', summary: 'Your first reliable commands using rewards.', videoUrl: V3 },
        { id: 'l4', title: 'Crate Training & House Manners', duration: '', summary: 'A calm crate routine and toilet training.', videoUrl: V1 },
        { id: 'l5', title: 'Leash Walking Without Pulling', duration: '', summary: 'Teach loose-leash walking step by step.', videoUrl: V2 },
      ],
    },
    {
      id: 'c-training-foundations', /*tags:c-training-foundations*/ tags: ["Marker Training","Motivation","Trainer Education"], slug: 'dog-training-foundations', published: true, createdAt: now,
      title: 'Dog Training Foundations',
      subtitle: 'Marker training, motivation and the science of how dogs learn.',
      category: 'Trainer Education', level: 'Intermediate', language: 'Hindi / English', instructor: 'Arun Kumar',
      price: 2999, mrp: 4999, thumbnail: '/img/training-heel.jpg', baseStudents: 0,
      description: 'For pet parents who want to go deeper and for aspiring trainers. Understand markers, reward timing, motivation, lure training, reinforcement and correct equipment use — with practical demonstrations and case studies from our kennel.',
      outcomes: ['Marker training and reward timing', 'Motivation and reward systems', 'Lure training and shaping', 'Reinforcement and punishment concepts', 'Equipment selection and correct use', 'Session planning and behaviour observation'],
      lessons: [
        { id: 'l1', title: 'Introduction to Marker Training', duration: '', summary: 'What a marker is and why timing matters.', videoUrl: V2 },
        { id: 'l2', title: 'Motivation: Food, Toys and Play', duration: '', summary: 'Find what your dog will work for.', videoUrl: V3 },
        { id: 'l3', title: 'Lure Training & Fading the Lure', duration: '', summary: 'Getting behaviour, then removing the help.', videoUrl: V1 },
        { id: 'l4', title: 'Reinforcement Explained', duration: '', summary: 'Learning principles in plain language.', videoUrl: V2 },
        { id: 'l5', title: 'Equipment: Collars, Leads and Tools', duration: '', summary: 'Choosing and using equipment correctly.', videoUrl: V3 },
        { id: 'l6', title: 'Planning a Training Session', duration: '', summary: 'Structure, duration and record keeping.', videoUrl: V1 },
      ],
    },
    {
      id: 'c-working-dog-handler', /*tags:c-working-dog-handler*/ tags: ["Working Dogs","Tracking","Decoy & Handler"], slug: 'working-dog-handler-education', published: true, createdAt: now,
      title: 'Working-Dog Handler Education',
      subtitle: 'Engagement, drive, tracking foundations and decoy-to-handler teamwork.',
      category: 'Working Dogs', level: 'Advanced', language: 'Hindi / English', instructor: 'Arun Kumar',
      price: 4999, mrp: 7999, thumbnail: '/img/decoy-2.jpg', baseStudents: 0,
      description: 'Practical learning for people developing canine-handling skills and working-dog foundations. Taught by a PSA-certified decoy, this course covers engagement, controlled drive development, tracking foundations, environmental confidence and the decoy-handler relationship — with safety and control at the centre.',
      outcomes: ['Engagement and obedience foundations', 'Controlled drive development', 'Tracking and scent-work foundations', 'Reading canine body language', 'Decoy and handler responsibilities', 'Control, safety and teamwork'],
      lessons: [
        { id: 'l1', title: 'What Makes a Working Dog', duration: '', summary: 'Temperament, drive and selection.', videoUrl: V3 },
        { id: 'l2', title: 'Engagement & Focus', duration: '', summary: 'Building a dog that wants to work with you.', videoUrl: V1 },
        { id: 'l3', title: 'Controlled Drive Development', duration: '', summary: 'Channeling energy into control.', videoUrl: V2 },
        { id: 'l4', title: 'Tracking Foundations', duration: '', summary: 'First tracks and scent motivation.', videoUrl: V3 },
        { id: 'l5', title: 'Decoy-to-Handler Communication', duration: '', summary: 'Roles, timing and safety on the field.', videoUrl: V1 },
      ],
    },
  ],
};
