// King Spa Virginia: content for the design round (TTR-3733). Words, prices, hours and photos come from the live
// site https://virginia.kingspa.com as it was on Dec 7, 2026, trimmed to the client's rules in the TTR OS brain
// (no "first Korean spa in the US" until the client confirms it, no health claims in King Spa's own voice, no
// bathhouse or locker room photos, Virginia photos only). Prices change often: check /price/ before the full build.
import type { Img, Site } from "./types";

const img = (src: string, w: number, h: number, alt: string): Img => ({ src: `/photos/${src}.jpg`, w, h, alt });
const P = {
  steam: img("outdoor-pool-steam", 1024, 683, "Steam rising over the outdoor bade pool and its Korean pavilion at King Spa Virginia"),
  pool: img("outdoor-pool", 1024, 683, "The heated outdoor bade pool at King Spa Virginia"),
  palms: img("outdoor-pool-palms", 1024, 683, "Palm trees and the bridge over the outdoor pool deck"),
  lounge: img("lounge", 1024, 683, "Recliners in the main relaxation lounge"),
  saunaDoor: img("sauna-door", 1024, 683, "The entrance to the Bul Han Jing Mak sauna"),
  hall: img("hall-domes", 1024, 683, "The sauna hall with its domed sauna rooms and staircase"),
  gold: img("gold-sauna", 1024, 683, "The gold pyramid sauna"),
  aqua: img("aqua-pool", 1024, 683, "The indoor aqua pool with its rock wall"),
  aqua2: img("aqua-pool-2", 1024, 683, "Rock wall and water at the indoor aqua pool"),
  scrubGold: img("scrub-gold-aroma", 1800, 1200, "A guest receiving a Gold Aroma body scrub"),
  scrubMen: img("scrub-men", 1024, 683, "A men's Korean body scrub with a scrub mitt"),
  mitt: img("scrub-mitt", 1378, 886, "A therapist's green Korean scrub mitt during a body scrub"),
  bubble: img("couples-bubble", 689, 443, "The couple's bubble body scrub"),
  robe: img("guest-robe", 1214, 812, "A guest in a King Spa robe on the stairs"),
  exterior: img("exterior", 1024, 683, "The King Spa sign on the building in Chantilly"),
  aerial: img("aerial", 852, 930, "King Spa Virginia from above, with the rooftop pools"),
  couples: img("couples-massage", 541, 621, "A couple during a side-by-side treatment"),
  chairs: img("lounge-chairs", 553, 327, "Lounge chairs in a quiet rest area"),
  buddha: img("buddha", 1024, 683, "A stone Buddha statue in the spa's entry hall"),
};

const DAY_PASS = "https://ticket-virginia.kingspa.com/Admission/AdmissionList";
const WEEKDAY = "https://ticket-virginia.kingspa.com/Admission/AdmissionDetail?Id=ITMNBR1MDB7OGQ8C";
const WEEKEND = "https://ticket-virginia.kingspa.com/Admission/AdmissionDetail?Id=ITMMAA17PYLOKZMT";
const GIFT = "https://ticket-virginia.kingspa.com/GiftCard/GiftCardList";

export const site: Site = {
  key: "ksva",
  name: "King Spa Virginia",
  brand: "KING SPA",
  place: "Virginia",
  liveUrl: "https://virginia.kingspa.com",
  tagline: "Come to Heal & Feel. A Korean day spa, sauna and bathhouse in Chantilly, open 365 days a year.",
  phone: "(703) 957-3010",
  tel: "+17039573010",
  address: {
    street: "25330 Eastern Marketplace Plaza",
    city: "Chantilly",
    region: "VA",
    zip: "20152",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=King+Spa+25330+Eastern+Marketplace+Plaza+Chantilly+VA+20152",
  },
  hours: [
    { label: "Sunday to Thursday", value: "9 AM to 11 PM" },
    { label: "Friday and Saturday", value: "9 AM to midnight" },
    { label: "Outdoor pool", value: "Sun to Thu 10 AM to 10 PM, Fri and Sat 10 AM to 11 PM" },
  ],
  hoursSpec: [
    { days: ["Su", "Mo", "Tu", "We", "Th"], opens: "09:00", closes: "23:00" },
    { days: ["Fr", "Sa"], opens: "09:00", closes: "23:59" },
  ],
  social: [
    { label: "Instagram", url: "https://www.instagram.com/kingspavirginia/" },
    { label: "Facebook", url: "https://www.facebook.com/kingspava" },
    { label: "YouTube", url: "https://www.youtube.com/channel/UCoT-UlLYxxuk7q1bMEqrA2g" },
  ],
  nav: [
    { label: "Explore", href: "/explore/" },
    { label: "Treatments", href: "/treatments/" },
    { label: "Body Scrub", href: "/body-scrub/" },
    { label: "Pricing", href: "/price/" },
    { label: "Day Pass", href: "/day-pass/" },
    { label: "FAQ", href: "/about/faq/" },
    { label: "Blog", href: "/blog/" },
  ],
  primary: { label: "Buy a day pass", href: "/day-pass/", event: "buy_day_pass" },
  notice: "Outdoor pools, including the aqua pool, close early due to weather: Mon to Thu 8 PM, Fri and Sat 9 PM.",
  rating: { value: "4.4", count: "2,700+" },
  looks: [
    { key: "a", name: "Daylight", idea: "Light and airy, like the rooftop pools at noon. Cream and soft teal, an elegant serif, photos framed beside the words. Calm and upscale, easy to read.", marker: "ksva-a-v1" },
    { key: "b", name: "Evening", idea: "Dark and glowing, like the pools after sunset. Full-screen photos with the words on top, big serif headings, rounded buttons. More dramatic and immersive.", marker: "ksva-b-v1" },
  ],
  theme: {
    a: { "--accent": "#1f7a86", "--accent-deep": "#164a52", "--accent-soft": "#9fd3db" },
    b: { "--accent": "#7fd0d8", "--accent-deep": "#0f3a40", "--accent-soft": "#7fd0d8" },
  },
  home: {
    seoTitle: "Korean Day Spa in Chantilly, VA | KING SPA Virginia",
    description: "King Spa Virginia is a Korean day spa in Chantilly with ten saunas, indoor and outdoor bade pools, Korean body scrubs, massages and facials. Open 365 days a year.",
    hero: {
      eyebrow: "Korean day spa in Chantilly, VA",
      title: "Come to heal and feel at King Spa",
      body: "Ten saunas, indoor and rooftop bade pools, Korean body scrubs, facials and massage, all under one roof in Chantilly. Voted Best Day Spa by Northern Virginia Magazine three years running.",
      img: P.steam,
      ctas: [
        { label: "Buy a day pass", href: "/day-pass/", event: "buy_day_pass" },
        { label: "Plan your visit", href: "#visit" },
      ],
    },
    facts: [
      { label: "Open", value: "365 days a year" },
      { label: "Today", value: "9 AM to 11 PM (midnight Fri and Sat)" },
      { label: "Day pass", value: "From $60 on weekdays (sale)" },
      { label: "Find us", value: "Chantilly, VA 20152" },
    ],
    blocks: [
      {
        t: "intro",
        eyebrow: "Welcome to King Spa",
        title: "A family-owned sanctuary rooted in Korean tradition",
        body: [
          "King Spa is a Korean day spa, or jjimjilbang, where you can spend the whole day: move between saunas, pools and lounges at your own pace, then add a body scrub, facial or massage.",
          "Day passes cover the saunas, bade pools, hot tubs, lounges, spa uniform and towels. Treatments, food and drinks are extra and are booked on site when you arrive.",
        ],
        img: P.hall,
      },
      {
        t: "cards",
        eyebrow: "Explore",
        title: "Explore our sanctuary of healing",
        items: [
          { title: "Saunas", text: "Ten traditional Korean saunas and the base rock room, from charcoal and yellow mud to the Bul Han Jing Mak dome.", img: P.saunaDoor, href: "/explore/saunas-therapy-rooms/" },
          { title: "Rooftop bade pool", text: "The heated outdoor bade pool, with palm trees and a bridge. Bring a swimsuit.", img: P.pool, href: "/explore/korean-bath-spa/outdoor-bade-pool/" },
          { title: "Indoor aqua pool", text: "A warm indoor pool set against a rock wall, with jets and seats.", img: P.aqua, href: "/explore/korean-bath-spa/aqua-pool/" },
          { title: "Gold pyramid sauna", text: "Warm up in our 23k gold sauna, one of ten rooms in the sauna hall.", img: P.gold, href: "/explore/saunas-therapy-rooms/" },
          { title: "Relaxation areas", text: "Lounges, a media room and quiet corners for resting between saunas.", img: P.lounge, href: "/explore/" },
          { title: "Three floors to explore", text: "About 65,000 square feet over three floors, with an elevator to every floor.", img: P.robe, href: "/explore/" },
        ],
      },
      {
        t: "split",
        eyebrow: "Spa treatments",
        title: "Korean body scrubs, facials and massage",
        body: [
          "Our signature Korean body scrubs leave skin smooth and refreshed. Facials, massages, couples treatments and V-Steam round out the menu.",
          "All treatments are booked on site, first come, first served. Arrive early on weekends, when the spa is busiest.",
        ],
        bullets: ["Women's and men's Korean body scrubs", "Facials, from basic to 24k gold", "Swedish, deep tissue, hot stone and CBD oil massage", "Couple's bubble body scrub"],
        img: P.scrubGold,
        cta: { label: "See the body scrubs", href: "/body-scrub/" },
      },
      {
        t: "steps",
        eyebrow: "How it works",
        title: "How to enjoy King Spa",
        items: [
          { title: "Get your day pass", text: "Buy online ahead of time or at the front desk. Weekday passes are on sale Monday to Thursday." },
          { title: "Check in and change", text: "Bring a photo ID and a swimsuit for the pools. We give you a spa uniform, towels and toiletries." },
          { title: "Saunas and pools", text: "Move between ten saunas, the bade pools and the lounges. Stay as long as you like; there is no re-entry." },
          { title: "Book a treatment", text: "Body scrubs, facials and massage are booked on site when you arrive, first come, first served." },
        ],
      },
      { t: "rating", score: "4.4", text: "Rated 4.4 by more than 2,700 guests on Google.", link: { label: "Read the reviews", href: "/reviews/" } },
      {
        t: "faq",
        title: "Questions first-time guests ask",
        items: [
          { q: "Do I need an appointment?", a: "No. You don't need an appointment to visit King Spa and enjoy the saunas, pools and relaxation areas. Treatments are booked on site, first come, first served." },
          { q: "What should I bring?", a: "A valid government-issued photo ID (pictures of IDs and foreign driver's licenses are not accepted) and a swimsuit if you plan to use the bade pools. We provide a spa uniform, towels and toiletries." },
          { q: "Is nudity required?", a: "Only in the gender-separated bathhouses inside the men's and women's locker rooms, and visiting them is optional. Everywhere else you wear the spa uniform we give you." },
          { q: "Can children come?", a: "Children under 12 are not permitted. Minors under 17 must be with a legal guardian of the same gender, up to 3 minors per adult, and need a copy of a school ID or birth certificate." },
          { q: "Is the spa accessible?", a: "Yes. There is elevator access to all three floors. Let our staff know if you need any help during your visit." },
        ],
      },
      { t: "visit", title: "Plan your visit" },
      {
        t: "cta",
        title: "Book your spa day",
        body: "Get your day pass now and come to heal and feel. Gift cards make the same day a present.",
        primary: { label: "Buy a day pass", href: "/day-pass/", event: "buy_day_pass" },
        secondary: { label: "Gift cards", href: GIFT, event: "gift_cards", external: true },
      },
    ],
  },
  pages: [
    {
      kind: "service",
      path: "/body-scrub/",
      crumb: "Body Scrub",
      seoTitle: "Korean Body Scrub in Virginia | KING SPA Virginia",
      description: "Korean body scrubs (seshin) for women, men and couples at King Spa Virginia in Chantilly: classic, Gold Aroma, CBD oil and King body scrubs, booked on site.",
      eyebrow: "Korean body scrub · 세신",
      title: "Reveal your best skin with a Korean body scrub in Virginia",
      lead: "A Korean body scrub, or seshin, is a traditional full-body exfoliation. After a warm soak, a trained attendant uses textured mitts to lift away dead skin, leaving your skin smooth and glowing.",
      img: P.mitt,
      ctas: [
        { label: "Buy a day pass", href: "/day-pass/", event: "buy_day_pass" },
        { label: "See prices", href: "/price/" },
      ],
      blocks: [
        {
          t: "intro",
          eyebrow: "Skincare rooted in ancient tradition",
          title: "What is a Korean body scrub?",
          body: [
            "A Korean body scrub is a traditional exfoliation treatment performed in Korean bathhouses. After a steam or soak, the skin is scrubbed with textured mitts to remove dead skin cells and reveal smooth skin.",
            "It is known for being thorough, and it lets moisturizers soak in better afterwards. At King Spa, we offer an authentic full body scrub experience.",
          ],
          img: P.scrubGold,
        },
        {
          t: "cards",
          eyebrow: "Women",
          title: "Women's body scrubs",
          style: "plain",
          items: [
            { title: "Classic Korean Body Scrub", text: "Our signature scrub, using a traditional exfoliation technique perfected over generations. For anyone who wants a thorough cleanse.", meta: "Signature", href: "/body-scrub/women/classic/" },
            { title: "Gold Aroma Body Scrub", text: "Infused with gold particles and aromatic essential oils. It exfoliates and nourishes, leaving skin soft and glowing.", meta: "Nourishing" },
            { title: "CBD Oil Body Scrub", text: "A scrub with CBD oil for deep hydration. A good choice for sensitive or dry skin.", meta: "Sensitive skin", href: "/body-scrub/women/cbd-oil/" },
          ],
        },
        {
          t: "split",
          eyebrow: "Men",
          title: "Men's body scrubs",
          body: [
            "The Classic Korean Body Scrub for men uses the same traditional technique to deeply cleanse and refresh the skin.",
            "The CBD Oil Body Scrub adds a calming, hydrating oil, and the King Body Scrub, for men only, pairs deep exfoliation with special oil treatments.",
          ],
          bullets: ["Men's Classic Body Scrub", "Men's CBD Oil Scrub", "Men's King Body Scrub"],
          img: P.scrubMen,
          flip: true,
          cta: { label: "Men's body scrubs", href: "/body-scrub/men/" },
        },
        {
          t: "split",
          eyebrow: "Couples",
          title: "Couple's bubble body scrub",
          body: [
            "Enjoy the bubble body scrub together in the privacy of a dedicated room: the exfoliation of a Korean body scrub with the soft foam of a Turkish bubble bath.",
            "Couple's bubble body scrubs are booked at the second-floor kiosk.",
          ],
          img: P.bubble,
          cta: { label: "Couples treatments", href: "/treatments/couples/" },
        },
        {
          t: "steps",
          eyebrow: "How to book",
          title: "How to book your body scrub",
          intro: "Treatments at King Spa Virginia are booked on site, first come, first served. There is no online booking for body scrubs.",
          items: [
            { title: "Buy a day pass", text: "Online or at the door, so you can enter the spa." },
            { title: "Check in and change", text: "Head to the locker room, where the bathhouse is." },
            { title: "Book in the locker room", text: "Speak with a staff member there, or at the second-floor kiosk for couples." },
            { title: "Soak first", text: "Arrive 15 minutes early to soak in the hot tubs. Your attendant will find you there." },
          ],
        },
        {
          t: "faq",
          title: "Body scrub questions",
          items: [
            { q: "Can I book a body scrub online?", a: "No. All treatments are booked on site when you arrive, first come, first served." },
            { q: "Where does the scrub happen?", a: "Women's and men's scrubs take place in the gender-separated bathhouse inside the locker rooms, where nudity is customary. The couple's bubble body scrub is in a private room." },
            { q: "How much does it cost?", a: "Prices change from time to time, so please check our pricing page for current rates." },
          ],
        },
        {
          t: "cta",
          title: "Ready for your first Korean body scrub?",
          body: "Buy a day pass, then book the scrub in person when you arrive.",
          primary: { label: "Buy a day pass", href: "/day-pass/", event: "buy_day_pass" },
          secondary: { label: "See prices", href: "/price/" },
        },
      ],
    },
    {
      kind: "booking",
      path: "/day-pass/",
      crumb: "Day Pass",
      seoTitle: "Spa Day Pass | KING SPA Virginia",
      description: "Buy your King Spa Virginia day pass online: weekday and weekend admission to the saunas, bade pools, hot tubs and lounges in Chantilly, VA.",
      eyebrow: "Daily admission",
      title: "Spa day pass",
      lead: "One pass, the whole day: saunas, indoor and outdoor bade pools, hot tubs, cold plunge and lounges. Buy online now and use it right away.",
      img: P.palms,
      ctas: [
        { label: "Buy weekday pass", href: WEEKDAY, event: "weekday_pass_click", external: true },
        { label: "Buy weekend pass", href: WEEKEND, event: "weekend_pass_click", external: true },
      ],
      blocks: [
        {
          t: "prices",
          eyebrow: "Limited-time sale",
          title: "Choose your pass",
          intro: "Prices are for daily entry. Food, drinks and treatments are extra.",
          items: [
            { name: "Weekday pass (Mon to Thu)", price: "$60", was: "$80", note: "Daily admission, Monday to Thursday only.", cta: { label: "Buy weekday pass", href: WEEKDAY, event: "weekday_pass_click", external: true } },
            { name: "Weekend and holiday pass (Fri to Sun)", price: "$70", was: "$90", note: "Daily admission, Friday to Sunday and peak holidays.", cta: { label: "Buy weekend pass", href: WEEKEND, event: "weekend_pass_click", external: true } },
            { name: "Gift cards", price: "Any amount", note: "Gift cards are used on site. E-gift cards work 48 hours after purchase.", cta: { label: "Buy a gift card", href: GIFT, event: "gift_cards", external: true } },
          ],
          notes: [
            "Passes expire 2 years after purchase. Rates are subject to change.",
            "Must be 18 or older to enter alone, valid ID required.",
            "Full refunds on unused online orders up to 90 days. Please check our terms and conditions.",
          ],
        },
        {
          t: "list",
          title: "What your day pass includes",
          items: [
            "Locker room and steam rooms",
            "Saunas and the base rock room",
            "Outdoor and indoor bade pools",
            "Jacuzzis and cold plunge pool",
            "Media room and indoor lounges",
            "Spa uniform, towels and toiletries",
          ],
          img: P.aqua2,
        },
        {
          t: "steps",
          eyebrow: "Your visit",
          title: "From pass to pool in four steps",
          items: [
            { title: "Buy online", text: "Pick a weekday or weekend pass on our secure ticket site." },
            { title: "Bring ID and a swimsuit", text: "A government photo ID is required. Cotton and denim swimwear are not allowed in the water." },
            { title: "Check in", text: "Show your pass at the front desk and get your locker and spa uniform." },
            { title: "Stay all day", text: "There is no re-entry, so bring everything you need before you go in." },
          ],
        },
        {
          t: "faq",
          title: "Day pass questions",
          items: [
            { q: "Do I need a reservation?", a: "No. We are first come, first served." },
            { q: "Which holidays are peak?", a: "Peak holidays use the weekend price, including New Year's Eve and Day, MLK Day, Memorial Day, Juneteenth, Independence Day, Labor Day, Thanksgiving Thursday and Friday, and Christmas Eve and Day." },
            { q: "Do you offer group rates or memberships?", a: "No. We don't offer memberships, group discounts or packages at the moment." },
          ],
        },
        { t: "visit", title: "Hours and directions" },
      ],
    },
    {
      kind: "post",
      path: "/blog/benefits-of-korean-body-scrubs/",
      crumb: "Benefits of Korean Body Scrubs",
      category: { label: "Body Scrubs", href: "/blog/category/blog/body-scrubs/" },
      seoTitle: "Benefits of Korean Body Scrubs: Complete Local Guide | KING SPA Virginia",
      description: "What a Korean body scrub does for your skin, what a session at King Spa Virginia looks like, how to book it and how to care for your skin afterwards.",
      title: "Benefits of Korean body scrubs: a complete local guide",
      dek: "What a Korean body scrub does, what a session at King Spa Virginia looks like, and how to make the glow last.",
      published: "2026-08-04",
      updated: "2026-11-08",
      readMinutes: 7,
      author: {
        name: "Sophia Kim",
        role: "Esthetician and massage therapist",
        href: "/about/sophia-kim/",
        bio: "Sophia Kim is an esthetician (licensed 2019) and massage therapist (licensed 2026) at King Spa Virginia in Chantilly. She has been part of King Spa Virginia since planning began in 2020 and focuses on skincare, facials and sauna and heat therapy.",
      },
      img: P.scrubGold,
      sections: [
        {
          h2: "Why guests ask about Korean body scrubs",
          paras: [
            "Many guests arrive curious about smoother skin and a lasting glow. Local reviews and guest feedback at King Spa Virginia often mention skin that feels new and soft after a single session.",
            "A Korean body scrub is best understood as a ritual: a warm soak, a firm but controlled exfoliation, a rinse, then moisturizer. Separate men's and women's menus are available, with rates on our pricing page.",
          ],
        },
        {
          h2: "What a session looks like",
          paras: ["At King Spa Virginia many guests pair their scrub with a day pass, so they can move through the saunas and pools before and after."],
          steps: [
            "Soak in a hot bath or steam to soften the skin",
            "Your attendant scrubs with a textured mitt",
            "Rinse and get a hydrating oil or lotion",
            "Rest in a warm lounge, or alternate sauna and cold plunge",
          ],
        },
        {
          h2: "Professional scrub or at-home scrub?",
          paras: [
            "The difference is depth, technique and care. At King Spa, experienced attendants use textured mitts with steady pressure and a set soak, scrub and rinse sequence.",
            "One local reviewer wrote \"GET THE KING BODY SCRUB.\" A few guests mention that the open, shared scrub area feels less private than a closed room, which is part of the traditional Korean format. If privacy matters to you, ask about the couple's bubble body scrub in a private room.",
          ],
          bullets: ["Technique: trained staff, textured mitts, steady pressure", "Depth: more buildup lifted in one session than most home scrubs", "Aftercare: hydration and oils right away"],
        },
        {
          h2: "How to book this at King Spa",
          paras: [
            "Treatments at King Spa Virginia are booked on site, first come, first served. There is no online booking for body scrubs or other spa treatments.",
            "Men's and women's scrubs are booked inside the locker rooms, where the bathhouses are. Couple's bubble body scrubs are booked at the second-floor kiosk.",
          ],
          steps: ["Buy a day pass first, online or at the door", "Check in and change in the locker room", "Book in the locker room or at the second-floor kiosk", "Arrive 15 minutes early to soak in the hot tubs"],
        },
        {
          h2: "Before and after your scrub",
          paras: ["A little care before and after helps the smooth feeling last longer."],
          bullets: [
            "Arrive hydrated and skip heavy lotions before the soak",
            "Avoid shaving the same day",
            "Plan 90 to 180 minutes if you will use the saunas too",
            "Afterwards, moisturize and use sunscreen on exposed skin",
          ],
        },
        {
          h2: "Who should wait",
          paras: [
            "Vigorous exfoliation is not for every skin. If you have active eczema, open wounds, a flare of rosacea or a fresh tan, wait until your provider says it's fine. If you are pregnant or have heart concerns, ask your doctor about the sauna and scrub ritual first.",
          ],
        },
      ],
      aside: { title: "Ready for your first scrub?", text: "Buy a day pass, then book the scrub in person when you arrive.", cta: { label: "Buy a day pass", href: "/day-pass/", event: "buy_day_pass" } },
      related: [
        { title: "Korean body scrubs at King Spa", text: "Every scrub on our menu, for women, men and couples.", img: P.mitt, href: "/body-scrub/", meta: "Treatments" },
        { title: "Can a body scrub remove dark spots?", text: "What exfoliation can and can't do for uneven skin.", img: P.scrubMen, href: "/blog/can-body-scrub-remove-dark-spots-king-spa-va/", meta: "Blog" },
        { title: "Spa day pass", text: "Weekday and weekend admission, and what it includes.", img: P.pool, href: "/day-pass/", meta: "Plan your visit" },
      ],
      faq: [
        { q: "How often should I get a body scrub?", a: "Every 4 to 8 weeks is common. For sensitive skin, every 8 to 12 weeks. Avoid daily physical exfoliation." },
        { q: "Can I book a scrub online?", a: "No. All treatments are booked on site, first come, first served." },
      ],
      cta: {
        title: "Come to heal and feel",
        body: "Buy a day pass, then book your body scrub in person when you arrive. Gift cards are an easy way to send someone the same visit.",
        primary: { label: "Buy a day pass", href: "/day-pass/", event: "buy_day_pass" },
        secondary: { label: "Gift cards", href: GIFT, event: "gift_cards", external: true },
      },
    },
  ],
  footerNote: "© King Spa & Sauna. Staging preview by TTR Digital Marketing: hidden from Google, not the live site.",
};
