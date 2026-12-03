/* ============================================================
   STEELDUST CREATIVE — SITE CONTENT
   This is the only file you need to touch to update the site.
   Save, refresh, done.
   ============================================================ */

window.SITE = {

  settings: {
    showTagline: true,        // "SHOOT · EDIT · POST · GROW" under the header logo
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
     thumb: 16:9 still, no text baked in (1920x1080, saved ~1200px wide)
     featured: true puts it in the Home page grid (aim for 6-9) */
  projects: [
    // { title: "Project name", client: "Client", category: "Sports",
    //   video: "https://vimeo.com/123456789", thumb: "assets/work/project.jpg", featured: true },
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
