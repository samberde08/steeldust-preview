/* ============================================================
   STEELDUST CREATIVE — SITE CONTENT
   This is the only file you need to touch to update the site.
   Save, refresh, done.
   ============================================================ */

window.SITE = {

  settings: {
    showTagline: false,       // "SHOOT · EDIT · POST · GROW" under the header logo (off per McConnell, Dec 2)
    showServices: false,      // turns the Services page on in the nav
    playIntro: true,          // horse logo intro, once per visit
    email: "mcconnell@steeldustcreative.com",
    emailSubject: "Steeldust Creative Inquiry",
    instagram: "https://www.instagram.com/mcconn3ll/",
    instagramHandle: "@mcconn3ll",
    youtube: "",              // TO COME
    vimeo: "",                // optional
    location: "Houston & DFW"
  },

  /* Showreel. Leave src empty until the file is ready.
     src       = 16:9 MP4 (H.264, no audio, compressed)
     srcMobile = optional vertical cut for phones
     poster    = 1920x1080 JPG shown while it loads */
  reel: {
    src: "",
    srcMobile: "",
    poster: ""
  },

  /* Filters on the Work page, in order. */
  categories: ["Sports", "Brands", "Music & Events", "Businesses"],

  /* PORTFOLIO — add a project by copying one block.
     video: an MP4 path, a Vimeo link or a YouTube link
     loop: optional short muted clip that plays on hover / on screen (4:5)
     thumb: 4:5 still, no text baked in (800x1000)
     featured: true puts it in the Home page grid (aim for 6-9) */
  projects: [
    { title: "Football Media Days", client: "Big 12 Conference", category: "Sports",
      video: "assets/work/big12-media-days.mp4", loop: "assets/work/big12-media-days-loop.mp4", thumb: "assets/work/big12-media-days.jpg", featured: true },
    { title: "Festival Recap", client: "Breakaway", category: "Music & Events",
      video: "assets/work/breakaway.mp4", loop: "assets/work/breakaway-loop.mp4", thumb: "assets/work/breakaway.jpg", featured: true },
    { title: "Argentina", client: "COSM", category: "Businesses",
      video: "assets/work/cosm-argentina.mp4", loop: "assets/work/cosm-argentina-loop.mp4", thumb: "assets/work/cosm-argentina.jpg", featured: true },
    { title: "Week 2", client: "Houston", category: "Sports",
      video: "assets/work/houston-week2.mp4", loop: "assets/work/houston-week2-loop.mp4", thumb: "assets/work/houston-week2.jpg", featured: true },
    { title: "Full Recap", client: "Yes Chef Tailgates", category: "Brands",
      video: "assets/work/yes-chef.mp4", loop: "assets/work/yes-chef-loop.mp4", thumb: "assets/work/yes-chef.jpg", featured: true },
    { title: "Shaq", client: "Shaq", category: "Music & Events",
      video: "assets/work/shaq.mp4", loop: "assets/work/shaq-loop.mp4", thumb: "assets/work/shaq.jpg", featured: true },
    { title: "Teaser", client: "Crown Golf", category: "Sports",
      video: "assets/work/crown-golf.mp4", loop: "assets/work/crown-golf-loop.mp4", thumb: "assets/work/crown-golf.jpg", featured: true },
    { title: "Recap 11.20.26", client: "DOD", category: "Music & Events",
      video: "assets/work/dod-recap.mp4", loop: "assets/work/dod-recap-loop.mp4", thumb: "assets/work/dod-recap.jpg", featured: true },
    { title: "Backyard Build", client: "Buzz Cutters", category: "Businesses",
      video: "assets/work/buzzcutters.mp4", loop: "assets/work/buzzcutters-loop.mp4", thumb: "assets/work/buzzcutters.jpg", featured: true },
    { title: "Outdoor Living", client: "Buzz Cutters", category: "Businesses",
      video: "assets/work/reel-05.mp4", loop: "assets/work/reel-05-loop.mp4", thumb: "assets/work/reel-05.jpg" },
    { title: "Dallas Backyard", client: "Buzz Cutters", category: "Businesses",
      video: "assets/work/reel-04-dallas.mp4", loop: "assets/work/reel-04-dallas-loop.mp4", thumb: "assets/work/reel-04-dallas.jpg" },
    { title: "Pool Service", client: "Safari", category: "Businesses",
      video: "assets/work/reel-02.mp4", loop: "assets/work/reel-02-loop.mp4", thumb: "assets/work/reel-02.jpg" },
    { title: "September Social", client: "Safari", category: "Businesses",
      video: "assets/work/sept-social.mp4", loop: "assets/work/sept-social-loop.mp4", thumb: "assets/work/sept-social.jpg" },
    { title: "Live Set", client: "[client to come]", category: "Music & Events",
      video: "assets/work/ig-clip-2.mp4", loop: "assets/work/ig-clip-2-loop.mp4", thumb: "assets/work/ig-clip-2.jpg" },
    { title: "Live Session", client: "[client to come]", category: "Music & Events",
      video: "assets/work/ig-clip-3.mp4", loop: "assets/work/ig-clip-3-loop.mp4", thumb: "assets/work/ig-clip-3.jpg" },
  ],

  /* TRUSTED BY — logo = transparent PNG/SVG in assets/clients/.
     Without a logo file the name shows as text.
     hidden: true keeps a client off the site. */
  clients: [
    { name: "Big 12 Conference", logo: "assets/clients/big-12.png" },
    { name: "Bruce Bolt",        logo: "assets/clients/bruce-bolt.png" },
    { name: "Oklahoma Sooners",  logo: "assets/clients/oklahoma-sooners.png" },
    { name: "Breakaway",         logo: "assets/clients/breakaway.svg" },
    { name: "Nike",              logo: "assets/clients/nike.svg" },
    { name: "Crown Golf",        logo: "" },
    { name: "Scarlett",          logo: "" },
    { name: "BIG3",              logo: "assets/clients/big3.png" },
    { name: "Warner Bros.",      logo: "", hidden: true }, // PENDING agency approval
    { name: "Lionsgate",         logo: "", hidden: true }  // PENDING agency approval
  ]
};
