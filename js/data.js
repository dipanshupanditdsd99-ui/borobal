/* ==========================================================================
   BOROBAL — friend data
   --------------------------------------------------------------------------
   HOW TO EDIT: everything below is plain data. Change the text freely.
   To use real photos, drop a file named "<id>.jpg" into assets/photos/
   (e.g. assets/photos/taklu.jpg). If the photo is missing, the site
   automatically falls back to a gradient avatar with the initials.
   ========================================================================== */

window.BORBAL_DATA = {
  group: {
    name: 'BOROBAL',
    tagline: 'The crew',
    since: 2021
  },

  /* --------------------------------------------------------------------------
     CREW PHOTO — the group shot on the "Meet the crew" page.
     Every person is a hot spot on the photo. Click one to open their profile.

     HOW TO EDIT
       image  : path to the photo
       people : one entry per face
                x / y  : centre of the face in % of the image (0-100)
                r     : radius of the marker in % of the image
                id    : the friend's id from the friends list below
                name  : shown on hover
     -------------------------------------------------------------------------- */
  crewPhoto: {
    image: 'assets/crew/crew.jpg',
    caption: 'The whole crew, PEAK 2nd Year',
    people: [
      { slot: 1,  x: 6.0,  y: 38, r: 7.0, id: 'taklu',      name: 'Taklu' },
      { slot: 2,  x: 20.0, y: 42, r: 6.6, id: 'pandu-ranga', name: 'Pandu Ranga' },
      { slot: 3,  x: 29.0, y: 31, r: 6.2, id: 'bali',       name: 'Bali' },
      { slot: 4,  x: 38.0, y: 50, r: 8.0, id: 'pandit',     name: 'Pandit' },
      { slot: 5,  x: 47.8, y: 27, r: 6.4, id: 'sanjoy-da',  name: 'Sanjoy Da' },
      { slot: 6,  x: 55.0, y: 13, r: 4.6, id: 'hujjo',      name: 'Hujjo' },
      { slot: 7,  x: 61.0, y: 35, r: 6.2, id: 'chotu',      name: 'Chotu' },
      { slot: 8,  x: 69.0, y: 42, r: 6.2, id: 'kalu',       name: 'Kalu' },
      { slot: 9,  x: 74.0, y: 50, r: 6.6, id: 'rahul-bara', name: 'Rahul Bara' },
      { slot: 10, x: 84.0, y: 24, r: 8.6, id: 'motu',       name: 'Motu' }
    ]
  },

  friends: [
    {
      id: 'taklu',
      name: 'Taklu',
      nickname: 'Tak',
      initials: 'TK',
      role: 'The Strategist',
      tagline: 'Plans the trip, cancels the plan, books another one.',
      bio: 'Taklu treats every hangout like a military operation — spreadsheet included. He knows the best biryani in a 5 km radius, always has a spare charger, and has never once been early. Surprisingly good at keeping secrets, terrible at keeping playlists.',
      photo: '', // ← set to 'assets/photos/taklu.jpg' when you add the photo
      accent: '#60a5fa',
      accent2: '#3b82f6',
      tags: ['Planner', 'Night owl', 'Biryani scout', 'Has a spare charger'],
      facts: [
        { k: 'Nickname', v: 'Tak / Boss' },
        { k: 'Joined', v: '2021' },
        { k: 'Home town', v: 'Kolkata' },
        { k: 'Superpower', v: 'Finding hidden gems' },
        { k: 'Weakness', v: 'Group chats' },
        { k: 'Contact', v: 'Reachable 24/7' }
      ],
      stats: [
        { n: 184, label: 'Memes sent' },
        { n: 47, label: 'Road trips' },
        { n: 23, label: 'Plans survived' },
        { n: 99, label: 'Chaos %' }
      ],
      timeline: [
        { date: 'March 2021', text: 'Joined the group with a single message: "who is this group" — and never left.' },
        { date: 'August 2021', text: 'Organised the legendary first road trip to Goa. 6 people, 1 car, 4 playlists.' },
        { date: 'June 2022', text: 'Banned everyone from suggesting restaurants. Nobody listened.' },
        { date: 'December 2023', text: 'Lost a bet, dressed up as a tree for one entire day.' },
        { date: 'October 2025', text: 'Became the official trip planner. Nobody dared object.' }
      ],
      gallery: ['Goa 2021', 'Rooftop', 'Biryani run', 'Bike trip']
    },

    {
      id: 'pandu-ranga',
      name: 'Pandu Ranga',
      nickname: 'Ranga',
      initials: 'PR',
      role: 'The Loud One',
      tagline: 'Volume: 11/10. Volume knob: broken.',
      bio: 'Pandu Ranga has two settings: silent and legendary. He arrives late, apologises loudly, and then out-dances everybody. His laugh can be heard from the third floor and his playlists are somehow always better than yours.',
      photo: '', // ← set to 'assets/photos/pandu-ranga.jpg' when you add the photo
      accent: '#3b82f6',
      accent2: '#6366f1',
      tags: ['DJ of the group', 'Bad dancer', 'Great hugs', 'Always late'],
      facts: [
        { k: 'Nickname', v: 'Ranga / Machine' },
        { k: 'Joined', v: '2021' },
        { k: 'Home town', v: 'Delhi' },
        { k: 'Superpower', v: 'Filling silence' },
        { k: 'Weakness', v: 'Punctuality' },
        { k: 'Contact', v: 'Voice notes only' }
      ],
      stats: [
        { n: 312, label: 'Voice notes' },
        { n: 58, label: 'Loud nights' },
        { n: 12, label: 'Broken phones' },
        { n: 100, label: 'Volume %' }
      ],
      timeline: [
        { date: 'April 2021', text: 'Introduced himself with a 4-minute voice note. The group has never recovered.' },
        { date: 'January 2022', text: 'DJed a house party until 4 AM. Neighbours sent a formal complaint.' },
        { date: 'May 2023', text: 'Learned to cook one dish — pasta — and refuses to learn another.' },
        { date: 'July 2024', text: 'Woke the whole group at 2 AM to announce he had achieved a personal best.' },
        { date: 'March 2026', text: 'Started a band. It has exactly one original song. It goes hard.' }
      ],
      gallery: ['House party', 'Concert', 'Karaoke', '2 AM call']
    },

    {
      id: 'bali',
      name: 'Bali',
      nickname: '',
      initials: 'BA',
      role: 'The Brain',
      tagline: 'Has an opinion on everything. Usually right.',
      bio: 'Bali is the one the group calls when something is broken — plans, decisions, or hearts. He remembers every birthday, every apology, and every single time someone was rude to him. Quiet until he is not.',
      photo: '', // ← set to 'assets/photos/bali.jpg' when you add the photo
      accent: '#2563eb',
      accent2: '#6366f1',
      tags: ['Organiser', 'Honest one', 'Bookworm', 'Will roast you'],
      facts: [
        { k: 'Nickname', v: 'Bali / The Judge' },
        { k: 'Joined', v: '2021' },
        { k: 'Home town', v: 'Kochi' },
        { k: 'Superpower', v: 'Making it happen' },
        { k: 'Weakness', v: 'Being ignored' },
        { k: 'Contact', v: 'Replies in 2 minutes' }
      ],
      stats: [
        { n: 96, label: 'Events planned' },
        { n: 140, label: 'Birthdays remembered' },
        { n: 31, label: 'Roasts delivered' },
        { n: 88, label: 'Wisdom %' }
      ],
      timeline: [
        { date: 'February 2021', text: 'Founded the group. Named it BOROBAL. Nobody knows why.' },
        { date: 'September 2021', text: 'Turned a rainy trek into the best day of the year. Zero complaints.' },
        { date: 'April 2023', text: 'Delivered the longest voice note ever sent in a group chat. 3:12.' },
        { date: 'November 2024', text: 'Became everybody\'s emergency call when plans fell apart.' },
        { date: 'February 2026', text: 'Started a shared spreadsheet for everything. The group finally feels organised.' }
      ],
      gallery: ['Kochi trip', 'Trek day', 'Board game night', 'Farewell']
    },

    {
      id: 'pandit',
      name: 'Pandit',
      nickname: 'Boss',
      initials: 'PD',
      role: 'The Chiller',
      tagline: 'Has never been stressed. Not once.',
      bio: 'Pandit is the group\'s designated calm in a storm. He arrives late, sits in the corner, and somehow fixes the mood within ten minutes. Also the only one who remembers to bring extra napkins. He is the one who built this site, so he blames the site for everything.',
      photo: '', // ← set to 'assets/photos/pandit.jpg' when you add the photo
      accent: '#60a5fa',
      accent2: '#22d3ee',
      tags: ['Chill', 'Photographer', 'Map reader', 'Napkin guy'],
      facts: [
        { k: 'Nickname', v: 'Boss / Zen Master' },
        { k: 'Joined', v: '2022' },
        { k: 'Home town', v: 'Goa' },
        { k: 'Superpower', v: 'Calming people down' },
        { k: 'Weakness', v: 'Nothing. Apparently.' },
        { k: 'Contact', v: 'Replies in 3 days' }
      ],
      stats: [
        { n: 620, label: 'Photos taken' },
        { n: 29, label: 'Peaceful moments' },
        { n: 11, label: 'Napkin packs' },
        { n: 74, label: 'Chill %' }
      ],
      timeline: [
        { date: 'June 2022', text: 'Joined via a beach photo and a single word: "sup".' },
        { date: 'October 2022', text: 'Took the group\'s first group photo. It is still the wallpaper.' },
        { date: 'March 2024', text: 'Hiked 14 km in the hills and complained exactly zero times.' },
        { date: 'August 2025', text: 'Became official photographer. The group now has 600+ photos of blurry chaos.' },
        { date: 'January 2026', text: 'Meditated during a 3-hour traffic jam. The rest of us nearly quit the group.' }
      ],
      gallery: ['Beach days', 'Hills', 'Film camera', 'Sunset']
    },

    {
      id: 'sanjoy-da',
      name: 'Sanjoy Da',
      nickname: 'Da',
      initials: 'SD',
      role: 'The Heart',
      tagline: 'Will hug you before and after the argument.',
      bio: 'Sanjoy Da is the reason the group still feels like a group. He notices when someone goes quiet, remembers the tiny wins, and turns any random hangout into something worth remembering. His advice is always better than you expected.',
      photo: '', // ← set to 'assets/photos/sanjoy-da.jpg' when you add the photo
      accent: '#3b82f6',
      accent2: '#6366f1',
      tags: ['Caretaker', 'Great hugs', 'Good advice', 'Calls at 3 AM'],
      facts: [
        { k: 'Nickname', v: 'Da / The Heart' },
        { k: 'Joined', v: '2022' },
        { k: 'Home town', v: 'Chennai' },
        { k: 'Superpower', v: 'Knowing what to say' },
        { k: 'Weakness', v: 'People being mean' },
        { k: 'Contact', v: 'Always picking up' }
      ],
      stats: [
        { n: 142, label: 'Good advice' },
        { n: 88, label: 'Hugs given' },
        { n: 54, label: '3 AM calls' },
        { n: 95, label: 'Kindness %' }
      ],
      timeline: [
        { date: 'July 2022', text: 'Joined because a friend vouched for him. Vouched correctly.' },
        { date: 'December 2022', text: 'Talked a friend out of a very bad decision. Classic Da.' },
        { date: 'June 2024', text: 'Organised the surprise birthday that everyone still talks about.' },
        { date: 'February 2025', text: 'Started the tradition of a group hug before every road trip. Never stopped.' },
        { date: 'May 2026', text: 'Became the unofficial keeper of the group\'s memory. He keeps everything.' }
      ],
      gallery: ['Birthday surprise', 'Kochi', 'Group hug', 'Cake wars']
    },

    {
      id: 'hujjo',
      name: 'Hujjo',
      nickname: '',
      initials: 'HJ',
      role: 'The Wildcard',
      tagline: 'Will suggest skydiving. On a Tuesday.',
      bio: 'Hujjo has never had a normal idea and refuses to apologise for it. He learned guitar to impress someone, moved cities for a better sandwich, and once road-tripped alone just to watch a sunrise. The group\'s resident chaos engine.',
      photo: '', // ← set to 'assets/photos/hujjo.jpg' when you add the photo
      accent: '#3b82f6',
      accent2: '#6366f1',
      tags: ['Wildcard', 'Guitarist', 'Sunrise chaser', 'Chaos engine'],
      facts: [
        { k: 'Nickname', v: 'Hujjo / The What-If' },
        { k: 'Joined', v: '2023' },
        { k: 'Home town', v: 'Pune' },
        { k: 'Superpower', v: 'Making it happen on impulse' },
        { k: 'Weakness', v: 'A good sandwich' },
        { k: 'Contact', v: 'Calls back eventually' }
      ],
      stats: [
        { n: 27, label: 'Impulse trips' },
        { n: 9, label: 'Sunrises chased' },
        { n: 4, label: 'Guitars owned' },
        { n: 91, label: 'Chaos %' }
      ],
      timeline: [
        { date: 'January 2023', text: 'Joined with the message: "who wants to go skydiving". Nobody replied. He went anyway.' },
        { date: 'May 2023', text: 'Moved to a new city for what he claims was a better sandwich.' },
        { date: 'February 2024', text: 'Learned guitar in 3 weeks and performed at a café for exactly 45 seconds.' },
        { date: 'September 2025', text: 'Road-tripped alone overnight to watch a sunrise. Sent 47 photos.' },
        { date: 'June 2026', text: 'Proposed the next adventure. The group is afraid and excited.' }
      ],
      gallery: ['Sunrise drive', 'Café gig', 'Skydiving', 'New city']
    },

    {
      id: 'chotu',
      name: 'Chotu',
      nickname: '',
      initials: 'CH',
      role: 'The Quiet One',
      tagline: 'Listening to everything. Judging silently.',
      bio: 'Chotu is the calm voice when the group gets loud. He remembers who had a bad day without being told, pulls up the right song at the right moment, and has never once started an argument he could not finish. The crew runs on his patience.',
      photo: '', // ← set to 'assets/photos/chotu.jpg' when you add the photo
      accent: '#60a5fa',
      accent2: '#2563eb',
      tags: ['Listener', 'Good playlists', 'Early riser', 'Calm'],
      facts: [
        { k: 'Nickname', v: 'Chotu / The Quiet One' },
        { k: 'Joined', v: '2021' },
        { k: 'Home town', v: 'Kochi' },
        { k: 'Superpower', v: 'Reading the room' },
        { k: 'Weakness', v: 'Loud restaurants' },
        { k: 'Contact', v: 'Replies late, replies well' }
      ],
      stats: [
        { n: 74, label: 'Plans survived' },
        { n: 31, label: 'Long drives' },
        { n: 18, label: 'Good suggestions' },
        { n: 92, label: 'Calm %' }
      ],
      timeline: [
        { date: 'March 2021', text: 'Joined silently, contributed everything.' },
        { date: 'July 2021', text: 'Drove the entire Goa trip without a single complaint.' },
        { date: 'April 2023', text: 'Ended a group argument in four words. Nobody remembers what they were.' },
        { date: 'December 2024', text: 'Started the morning playlist nobody asked for and everybody now uses.' },
        { date: 'April 2026', text: 'Became the official peacekeeper. Unpaid, but respected.' }
      ],
      gallery: ['Morning drive', 'Quiet corner', 'Playlist night', 'Backseat DJ']
    },

    {
      id: 'kalu',
      name: 'Kalu',
      nickname: '',
      initials: 'KL',
      role: 'The Foodie',
      tagline: 'Reviews every place like a judge, eats like a champion.',
      bio: 'Kalu has an opinion about every restaurant in a five kilometre radius and the confidence to say it out loud. He is right often enough to be dangerous. The group has stopped arguing about food and simply started following him.',
      photo: '', // ← set to 'assets/photos/kalu.jpg' when you add the photo
      accent: '#3b82f6',
      accent2: '#60a5fa',
      tags: ['Food critic', 'Takes forever to order', 'Knows every stall', 'Never splits the bill'],
      facts: [
        { k: 'Nickname', v: 'Kalu / The Judge of Food' },
        { k: 'Joined', v: '2022' },
        { k: 'Home town', v: 'Pune' },
        { k: 'Superpower', v: 'Finding the good place' },
        { k: 'Weakness', v: 'Free food' },
        { k: 'Contact', v: 'Always hungry' }
      ],
      stats: [
        { n: 156, label: 'Restaurants tried' },
        { n: 43, label: 'Debates won' },
        { n: 22, label: 'Perfect meals' },
        { n: 84, label: 'Chaos %' }
      ],
      timeline: [
        { date: 'August 2022', text: 'Joined by declaring a roadside stall the best in the city. He was right.' },
        { date: 'January 2023', text: 'Organised the legendary food crawl that ended at 2 AM.' },
        { date: 'October 2024', text: 'Banned the group from ordering biryani anywhere else.' },
        { date: 'March 2025', text: 'Found the hostel that became the crew\'s second home.' },
        { date: 'July 2026', text: 'Now decides where the group eats. No appeals accepted.' }
      ],
      gallery: ['Food crawl', 'The good stall', 'Rooftop dinner', 'Midnight chai']
    },

    {
      id: 'rahul-bara',
      name: 'Rahul Bara',
      nickname: 'Bara',
      initials: 'RB',
      role: 'The Tech Guy',
      tagline: 'Fixes the Wi-Fi, the laptop and the plans.',
      bio: 'Rahul Bara is the reason the group can plan, film and upload anywhere in the world. He carries three chargers, one of them for someone else, and knows a shortcut for every route the crew has ever taken. If it has a screen, he has opinions about it.',
      photo: '', // ← set to 'assets/photos/rahul-bara.jpg' when you add the photo
      accent: '#2563eb',
      accent2: '#6366f1',
      tags: ['Coder', 'Carries 3 chargers', 'Shot on the road', 'Has a shortcut'],
      facts: [
        { k: 'Nickname', v: 'Bara / The Fixer' },
        { k: 'Joined', v: '2022' },
        { k: 'Home town', v: 'Hyderabad' },
        { k: 'Superpower', v: 'Making it work' },
        { k: 'Weakness', v: 'Bad cables' },
        { k: 'Contact', v: 'Carries a power bank' }
      ],
      stats: [
        { n: 210, label: 'Videos edited' },
        { n: 49, label: 'Chargers owned' },
        { n: 28, label: 'Plans rescued' },
        { n: 87, label: 'Fix rate %' }
      ],
      timeline: [
        { date: 'September 2022', text: 'Joined by fixing the group Wi-Fi at a cafe in four minutes.' },
        { date: 'May 2023', text: 'Built the first version of the crew photo wall in one night.' },
        { date: 'February 2025', text: 'Filmed the entire road trip on a camera he carried for months.' },
        { date: 'August 2025', text: 'Set up this very site. Nobody thanked him until now.' },
        { date: 'May 2026', text: 'Started a group playlist for every trip. It works.' }
      ],
      gallery: ['Editing night', 'Road trip footage', 'Chargers everywhere', 'Cafe wifi fix']
    },

    {
      id: 'motu',
      name: 'Motu',
      nickname: '',
      initials: 'MT',
      role: 'The Ghost',
      tagline: 'In every photo. Missing from every plan.',
      bio: 'Motu appears exactly when the camera comes out. He is in the frame, in the background, behind the tree — but somehow never in the first message of the plan. The crew has stopped trying to seat him and simply keeps a chair empty.',
      photo: '', // ← set to 'assets/photos/motu.jpg' when you add the photo
      accent: '#60a5fa',
      accent2: '#2563eb',
      tags: ['Background presence', 'Camera magnet', 'Never in the group chat', 'Always hungry'],
      facts: [
        { k: 'Nickname', v: 'Motu / The Ghost' },
        { k: 'Joined', v: '2023' },
        { k: 'Home town', v: 'Kolkata' },
        { k: 'Superpower', v: 'Materialising in photos' },
        { k: 'Weakness', v: 'Being counted' },
        { k: 'Contact', v: 'Replies at 3:07 AM' }
      ],
      stats: [
        { n: 99, label: 'Photos ghosted' },
        { n: 46, label: 'Plans missed' },
        { n: 23, label: 'Miracle arrivals' },
        { n: 88, label: 'Ghost %' }
      ],
      timeline: [
        { date: 'April 2023', text: 'First appeared in a group photo. Nobody remembers meeting him.' },
        { date: 'August 2023', text: 'Was in the background of three separate trips and denied all of them.' },
        { date: 'January 2025', text: 'Turned up an hour late and somehow brought the snacks.' },
        { date: 'June 2025', text: 'Got caught in a photo while holding the tree. Still denies it.' },
        { date: 'August 2026', text: 'Became the official background of the crew photo. Fitting.' }
      ],
      gallery: ['Behind the tree', 'Frame edge', 'Caught in the act', 'The empty chair']
    }
  ]
};
