import { DatabaseSchema } from "@/types/news";
import { hashPassword } from "./auth";

export function createInitialSeedData(): DatabaseSchema {
  const defaultCreds = hashPassword("admin123");
  const now = new Date().toISOString();
  const hoursAgo = (h: number) =>
    new Date(Date.now() - h * 3600 * 1000).toISOString();

  return {
    admin: {
      email: "admin@vwebnews.com",
      passwordHash: defaultCreds.hash,
      salt: defaultCreds.salt,
      name: "Chief Editor",
    },
    settings: {
      siteName: "VWEB NEWS",
      tagline: "Fast. Fearless. Factual Digital Journalism.",
      logoText: "VWEB NEWS",
      logoUrl: "",
      contactEmail: "editorial@vwebnews.com",
      contactPhone: "+91 98765 43210",
      address: "Media House, Sector 18, New Delhi - 110001, India",
      socialLinks: {
        facebook: "https://facebook.com",
        twitter: "https://x.com",
        youtube: "https://youtube.com",
        instagram: "https://instagram.com",
        whatsapp: "https://whatsapp.com",
      },
      footerText:
        "© 2026 VWEB NEWS Digital Media Network. All Rights Reserved. Independent Digital Journalism & Video Broadcast.",
      breakingTickerEnabled: true,
      globalHeaderScripts: "",
      globalFooterScripts: "",
      adsTxt:
        "# Add your Google AdSense publisher line below\n# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0",
      adsensePublisherId: "",
      robotsTxt:
        "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: http://localhost:3000/sitemap.xml",
      googleVerificationMeta: "",
      commentModerationMode: "auto",
      liveTvEnabled: true,
      liveTvTitle: "VWEB NEWS 24×7 Live Digital Broadcast",
      liveTvUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      accentColor: "red",
      defaultTheme: "system",
      showVideoSectionOnHome: true,
      mostReadCount: 5,
    },
    categories: [
      { id: "cat_national", name: "National", slug: "national", order: 1, showInNav: true, description: "Top national stories across India" },
      { id: "cat_politics", name: "Politics", slug: "politics", order: 2, showInNav: true, description: "Parliament, policy, and elections" },
      { id: "cat_business", name: "Business", slug: "business", order: 3, showInNav: true, description: "Markets, economy, and startups" },
      { id: "cat_sports", name: "Sports", slug: "sports", order: 4, showInNav: true, description: "Cricket, athletics, and global sports" },
      { id: "cat_entertainment", name: "Entertainment", slug: "entertainment", order: 5, showInNav: true, description: "Cinema, OTT, music, and culture" },
      { id: "cat_technology", name: "Technology", slug: "technology", order: 6, showInNav: true, description: "AI, gadgets, and digital innovation" },
      { id: "cat_state", name: "State/Local", slug: "state-local", order: 7, showInNav: true, description: "Regional & civic updates" },
    ],
    authors: [
      {
        id: "auth_1",
        name: "Aarav Sharma",
        role: "Senior National Affairs Editor",
        bio: "Covers governance, digital public infrastructure, and national policy from New Delhi with over 12 years of newsroom experience.",
        avatarUrl: "",
        email: "aarav@vwebnews.com",
        twitter: "https://x.com",
      },
      {
        id: "auth_2",
        name: "Meera Nair",
        role: "Markets & Economy Bureau Chief",
        bio: "Tracks Indian equity benchmarks, RBI policy, semiconductor supply chains, and startup capital flows from Mumbai.",
        avatarUrl: "",
        email: "meera@vwebnews.com",
        twitter: "https://x.com",
      },
      {
        id: "auth_3",
        name: "Vikramaditya Rao",
        role: "Principal Sports Correspondent",
        bio: "Reports on international cricket, domestic tournaments, and Olympic athletics across India.",
        avatarUrl: "",
        email: "vikram@vwebnews.com",
        twitter: "https://x.com",
      },
      {
        id: "auth_4",
        name: "Ananya Deshmukh",
        role: "Technology & AI Editor",
        bio: "Writes on artificial intelligence, sovereign models, cybersecurity, and deep-tech innovation in Bengaluru & Hyderabad.",
        avatarUrl: "",
        email: "ananya@vwebnews.com",
        twitter: "https://x.com",
      },
    ],
    subscribers: [
      {
        id: "sub_1",
        email: "reader.digest@example.com",
        subscribedAt: hoursAgo(12),
      },
    ],
    articles: [
      {
        id: "art_1",
        title: "India Unveils Next-Gen Digital Public Infrastructure Mission for Smart Cities & Rural Connectivity",
        slug: "india-unveils-next-gen-digital-public-infrastructure-mission",
        category: "national",
        subCategory: "Governance",
        tags: ["Digital India", "Infrastructure", "Smart Cities", "Policy"],
        excerpt:
          "The Union Government announced a landmark ₹45,000 crore roadmap integrating high-speed fiber, AI-assisted civic portals, and unified state governance grids across 500 districts.",
        content: `<p><strong>NEW DELHI:</strong> In a sweeping push toward next-generation governance, the Union Cabinet today approved the Digital Public Infrastructure (DPI) 2.0 Mission aimed at connecting every gram panchayat and Tier-2 urban municipality to a resilient, high-throughput digital backbone.</p>
<p>Speaking at the national briefing, senior policy officials emphasized that the initiative builds directly on the success of unified payment and identity rails, expanding into real-time healthcare records, localized weather alerts for farmers, and automated municipal grievance resolution.</p>
<h2>Key Highlights of the Mission</h2>
<ul>
<li><strong>500 Districts Covered:</strong> Phase 1 prioritizes rapid fiber redundancy and 5G small-cell deployment across aspirational districts.</li>
<li><strong>Open API Standards:</strong> State governments and startups will gain sandboxed access to civic datasets for building regional language services.</li>
<li><strong>Cyber Resilience:</strong> Dedicated regional Security Operations Centres (SOCs) will guard critical public databases.</li>
</ul>
<blockquote>"Our goal is simple: whether a citizen lives in a metropolitan hub or a remote Himalayan block, public services should arrive in seconds, in their own language." — Mission Director, DPI 2.0</blockquote>
<p>Industry analysts expect the rollout to catalyze private investment in data centers, edge computing nodes, and regional SaaS platforms over the next 36 months.</p>`,
        featuredImage: "/images/cover-national.svg",
        author: "Aarav Sharma",
        isBreaking: true,
        isFeatured: true,
        status: "published",
        views: 14820,
        seoTitle: "India Unveils Next-Gen Digital Public Infrastructure Mission | VWEB NEWS",
        seoDescription:
          "Union Cabinet approves DPI 2.0 Mission integrating fiber, AI civic portals, and state governance grids across 500 districts.",
        publishedAt: hoursAgo(1),
        updatedAt: hoursAgo(1),
      },
      {
        id: "art_2",
        title: "Sensex & Nifty Hit Fresh Record Highs as Banking and Semiconductor Stocks Rally",
        slug: "sensex-nifty-hit-fresh-record-highs-banking-semiconductor-rally",
        category: "business",
        subCategory: "Markets",
        tags: ["Stock Market", "Sensex", "Economy", "Semiconductors"],
        excerpt:
          "Benchmark indices surged over 1.4% in late afternoon trade led by strong quarterly earnings from private lenders and domestic chip manufacturing announcements.",
        content: `<p><strong>MUMBAI:</strong> Indian equity benchmarks scaled new all-time peaks on Wednesday as institutional inflows and robust Q3 corporate numbers lifted investor sentiment across banking, IT, and electronics manufacturing counters.</p>
<p>The BSE Sensex climbed more than 980 points during intraday trading while the NSE Nifty comfortably crossed key psychological resistance levels with broad participation from mid-cap and small-cap indices.</p>
<h2>What Drove Today's Market Surge?</h2>
<ul>
<li>Stronger-than-expected net interest margins reported by leading private sector banks.</li>
<li>Fresh capital expenditure commitments in domestic semiconductor packaging units.</li>
<li>Stable crude oil prices and easing retail inflation commentary.</li>
</ul>
<p>Market strategists advise long-term investors to stay focused on fundamentals and earnings visibility as global central bank commentary continues to guide foreign portfolio flows.</p>`,
        featuredImage: "/images/cover-business.svg",
        author: "Meera Nair",
        isBreaking: true,
        isFeatured: false,
        status: "published",
        views: 9430,
        seoTitle: "Sensex & Nifty Hit Fresh Record Highs | VWEB NEWS",
        seoDescription: "Banking and semiconductor stocks drive benchmark Indian indices to new highs.",
        publishedAt: hoursAgo(2),
        updatedAt: hoursAgo(2),
      },
      {
        id: "art_3",
        title: "Parliament Winter Session: Key Bills on Clean Energy Transition and Data Protection Tabled",
        slug: "parliament-winter-session-clean-energy-data-protection-bills",
        category: "politics",
        subCategory: "Parliament",
        tags: ["Parliament", "Clean Energy", "Legislation", "Politics"],
        excerpt:
          "Lawmakers debated sweeping green hydrogen incentives alongside streamlined compliance norms for digital newsrooms and domestic cloud providers.",
        content: `<p><strong>NEW DELHI:</strong> Proceedings in Parliament saw brisk legislative activity today as two flagship bills covering renewable energy grid storage and digital data governance were introduced for floor debate.</p>
<p>Members across party lines sought clarifications on state-level subsidy sharing and small-business compliance timelines, with the standing committee expected to submit supplementary recommendations next week.</p>
<blockquote>"Clean energy and sovereign digital infrastructure are twin pillars of our next decade of economic security," stated the bill's sponsor during the afternoon session.</blockquote>`,
        featuredImage: "/images/cover-politics.svg",
        author: "Raghavendra Singh",
        isBreaking: false,
        isFeatured: false,
        status: "published",
        views: 7210,
        publishedAt: hoursAgo(4),
        updatedAt: hoursAgo(4),
      },
      {
        id: "art_4",
        title: "India Clinches Thrilling Last-Over Victory in T20 Series Decider at Eden Gardens",
        slug: "india-clinches-thrilling-last-over-victory-t20-eden-gardens",
        category: "sports",
        subCategory: "Cricket",
        tags: ["Cricket", "Team India", "T20", "Eden Gardens"],
        excerpt:
          "A clinical death-bowling spell and an unbeaten 68-run knock sealed a memorable 3-2 series triumph in front of a packed Kolkata crowd.",
        content: `<p><strong>KOLKATA:</strong> Under electric floodlights at a roaring Eden Gardens, Team India defended 11 runs in the final over to register a nail-biting victory and clinch the five-match T20 international series 3-2.</p>
<p>Chasing 189 on a lively surface, the visitors looked poised to cross the finish line until pinpoint yorkers turned the match upside down in the 19th and 20th overs.</p>
<h2>Match Turning Points</h2>
<ul>
<li>Explosive 74-run powerplay partnership set the platform for India's competitive total.</li>
<li>Middle-overs spin squeeze dried up boundaries between overs 9 and 14.</li>
<li>Final-over composure with two wickets in three deliveries sealed the trophy.</li>
</ul>`,
        featuredImage: "/images/cover-sports.svg",
        author: "Vikramaditya Rao",
        isBreaking: true,
        isFeatured: false,
        status: "published",
        views: 18650,
        publishedAt: hoursAgo(5),
        updatedAt: hoursAgo(5),
      },
      {
        id: "art_5",
        title: "AI Chips & Sovereign Language Models: How Indian Startups Are Building Edge Intelligence",
        slug: "ai-chips-sovereign-language-models-indian-startups",
        category: "technology",
        subCategory: "Artificial Intelligence",
        tags: ["AI", "Startups", "Tech", "LLM"],
        excerpt:
          "Bengaluru and Hyderabad deep-tech teams are shrinking multimodal voice models to run smoothly on budget smartphones without constant cloud connectivity.",
        content: `<p><strong>BENGALURU:</strong> A quiet revolution is underway inside India's deep-tech incubators. Rather than competing purely on massive cloud-hosted models, engineering teams are optimizing compact 2B and 4B parameter AI models capable of running directly on entry-level devices.</p>
<p>With support for 18 regional Indian languages, these offline-capable voice assistants are already piloting in rural health clinics, agritech advisories, and vernacular e-commerce workflows.</p>
<h3>Why On-Device AI Matters</h3>
<p>Lower latency, stronger user privacy, and near-zero inference costs per query make edge AI uniquely suited for mass-market adoption across emerging digital economies.</p>`,
        featuredImage: "/images/cover-tech.svg",
        author: "Ananya Deshmukh",
        isBreaking: false,
        isFeatured: false,
        status: "published",
        views: 11290,
        publishedAt: hoursAgo(7),
        updatedAt: hoursAgo(7),
      },
      {
        id: "art_6",
        title: "Regional Cinema Crosses ₹1,200 Crore Global Box Office Milestone This Quarter",
        slug: "regional-cinema-crosses-global-box-office-milestone",
        category: "entertainment",
        subCategory: "Cinema & OTT",
        tags: ["Cinema", "Box Office", "OTT", "Entertainment"],
        excerpt:
          "Content-driven thrillers and pan-Indian musical dramas fueled record theatrical occupancy alongside surging international streaming rights.",
        content: `<p><strong>HYDERABAD & CHENNAI:</strong> Indian regional film industries have posted their strongest quarter on record, buoyed by word-of-mouth hits that resonated equally in domestic multiplexes and diaspora markets across North America, Europe, and Southeast Asia.</p>
<p>Trade analysts attribute the surge to tighter screenplays, high technical production values, and simultaneous multi-language theatrical releases.</p>`,
        featuredImage: "/images/cover-entertainment.svg",
        author: "Kavya Menon",
        isBreaking: false,
        isFeatured: false,
        status: "published",
        views: 6410,
        publishedAt: hoursAgo(10),
        updatedAt: hoursAgo(10),
      },
      {
        id: "art_7",
        title: "Metro Phase-3 Corridor Connects Airport Express Line to IT Hub in Record 22 Minutes",
        slug: "metro-phase-3-corridor-connects-airport-express-it-hub",
        category: "state-local",
        subCategory: "Urban Mobility",
        tags: ["Metro", "Smart Mobility", "State News", "Transport"],
        excerpt:
          "Commuters welcomed the automated driverless metro stretch featuring solar-powered stations and integrated e-bus feeder loops.",
        content: `<p><strong>LUCKNOW / NCR:</strong> Thousands of daily commuters experienced faster, greener transit today as the newly inaugurated Phase-3 elevated metro corridor opened to full passenger operations.</p>
<p>Equipped with regenerative braking and rooftop solar arrays generating 40% of station electricity demand, the corridor cuts peak-hour road travel time by nearly an hour.</p>`,
        featuredImage: "/images/cover-state.svg",
        author: "Saurabh Verma",
        isBreaking: false,
        isFeatured: false,
        status: "published",
        views: 5190,
        publishedAt: hoursAgo(14),
        updatedAt: hoursAgo(14),
      },
    ],
    videos: [
      {
        id: "vid_1",
        title: "VWEB Special Report: Inside India's High-Speed Digital Corridor & Smart Grid",
        slug: "vweb-special-report-high-speed-digital-corridor",
        videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        videoType: "youtube",
        thumbnailUrl: "https://img.youtube.com/vi/aqz-KE-bpKQ/hqdefault.jpg",
        category: "national",
        description:
          "Ground report exploring how fiber networks and automated civic centers are transforming district administration.",
        isFeatured: true,
        status: "published",
        views: 4320,
        publishedAt: hoursAgo(3),
      },
      {
        id: "vid_2",
        title: "Market Closing Bell: Top Sectors to Watch After Nifty Record High",
        slug: "market-closing-bell-top-sectors-nifty-record-high",
        videoUrl: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
        videoType: "youtube",
        thumbnailUrl: "https://img.youtube.com/vi/jfKfPfyJRdk/hqdefault.jpg",
        category: "business",
        description:
          "Our financial desk breaks down banking margins, semiconductor capex, and institutional flows.",
        isFeatured: false,
        status: "published",
        views: 2890,
        publishedAt: hoursAgo(6),
      },
      {
        id: "vid_3",
        title: "Post-Match Analysis: How India Nailed the Final Over Thriller at Eden Gardens",
        slug: "post-match-analysis-india-final-over-thriller",
        videoUrl: "https://www.youtube.com/watch?v=LXb3EKWsInQ",
        videoType: "youtube",
        thumbnailUrl: "https://img.youtube.com/vi/LXb3EKWsInQ/hqdefault.jpg",
        category: "sports",
        description:
          "Tactical breakdown of yorker execution, field placements, and turning points in the T20 series decider.",
        isFeatured: false,
        status: "published",
        views: 6150,
        publishedAt: hoursAgo(8),
      },
    ],
    comments: [
      {
        id: "cmt_1",
        articleId: "art_1",
        name: "Rajesh Kulkarni",
        email: "rajesh@example.com",
        content:
          "Regional language access for rural civic services will make a massive difference on the ground. Great coverage by VWEB NEWS!",
        status: "approved",
        createdAt: hoursAgo(1),
      },
      {
        id: "cmt_2",
        articleId: "art_4",
        name: "Siddharth Bose",
        email: "sid@example.com",
        content:
          "What a finish at Eden Gardens! That last-over yorker spell will be remembered for years.",
        status: "approved",
        createdAt: hoursAgo(2),
      },
    ],
    adSlots: {
      headerBanner: {
        key: "headerBanner",
        label: "Header Leaderboard Ad (728x90 / Responsive)",
        description: "Appears right below the navigation bar across pages.",
        enabled: true,
        code: `<div style="text-align:center;padding:12px;border:1px dashed #cbd5e1;border-radius:8px;font-size:12px;color:#64748b;">AdSense Header Banner Slot (728x90 Responsive) — Configure snippet in Admin &gt; Ads &amp; AdSense</div>`,
      },
      sidebarTop: {
        key: "sidebarTop",
        label: "Sidebar Square / Skyscraper Ad (300x250 / 300x600)",
        description: "Displayed in the right sidebar on homepage, category, and article pages.",
        enabled: true,
        code: `<div style="text-align:center;padding:36px 12px;border:1px dashed #cbd5e1;border-radius:8px;font-size:12px;color:#64748b;">AdSense Sidebar Ad Slot (300x250) — Paste AdSense code in Admin Panel</div>`,
      },
      inArticleTop: {
        key: "inArticleTop",
        label: "In-Article Top Ad",
        description: "Appears right above the article body text.",
        enabled: true,
        code: `<div style="text-align:center;padding:14px;border:1px dashed #cbd5e1;border-radius:8px;font-size:12px;color:#64748b;">AdSense In-Article Top Slot</div>`,
      },
      inArticleMiddle: {
        key: "inArticleMiddle",
        label: "In-Article Middle Ad",
        description: "Automatically injected midway inside article paragraphs.",
        enabled: true,
        code: `<div style="text-align:center;padding:16px;border:1px dashed #cbd5e1;border-radius:8px;font-size:12px;color:#64748b;">AdSense In-Article Middle Slot</div>`,
      },
      inArticleBottom: {
        key: "inArticleBottom",
        label: "In-Article Bottom Ad",
        description: "Appears right after the article conclusion.",
        enabled: false,
        code: "",
      },
      footerBanner: {
        key: "footerBanner",
        label: "Footer Leaderboard Ad",
        description: "Appears above the site footer.",
        enabled: true,
        code: `<div style="text-align:center;padding:14px;border:1px dashed #cbd5e1;border-radius:8px;font-size:12px;color:#64748b;">AdSense Footer Banner Slot (970x90)</div>`,
      },
      mobileSticky: {
        key: "mobileSticky",
        label: "Mobile Bottom Sticky Ad (320x50)",
        description: "Sticky bottom anchor ad visible on mobile screens.",
        enabled: false,
        code: "",
      },
    },
    policies: {
      about: {
        slug: "about",
        title: "About Us",
        content: `<h2>About VWEB NEWS</h2>
<p><strong>VWEB NEWS</strong> is an independent, digital-first news portal and multimedia broadcast channel committed to delivering accurate, timely, and public-interest journalism across National Affairs, Politics, Business, Sports, Technology, Entertainment, and Regional Updates.</p>
<h3>Our Mission</h3>
<p>We believe trustworthy journalism empowers citizens. Every story published on VWEB NEWS goes through multi-level editorial verification, primary source cross-checking, and clear separation between news reporting, analysis, and sponsored content.</p>
<h3>Newsroom Leadership & Contact</h3>
<p>For press releases, corrections, or editorial inquiries, contact our newsroom at <strong>editorial@vwebnews.com</strong>.</p>`,
        updatedAt: now,
      },
      contact: {
        slug: "contact",
        title: "Contact Us",
        content: `<h2>Get in Touch with VWEB NEWS</h2>
<p>We welcome reader feedback, news tips, editorial corrections, advertising inquiries, and partnership proposals.</p>
<ul>
<li><strong>Editorial Desk:</strong> editorial@vwebnews.com</li>
<li><strong>Advertising &amp; Partnerships:</strong> ads@vwebnews.com</li>
<li><strong>Phone:</strong> +91 98765 43210</li>
<li><strong>Office Address:</strong> Media House, Sector 18, New Delhi - 110001, India</li>
</ul>
<p>Our editorial team reviews reader messages Monday through Saturday during business hours and responds promptly to urgent correction requests.</p>`,
        updatedAt: now,
      },
      "privacy-policy": {
        slug: "privacy-policy",
        title: "Privacy Policy",
        content: `<h2>Privacy Policy</h2>
<p>At <strong>VWEB NEWS</strong>, accessible from our website, the privacy of our visitors is one of our main priorities. This Privacy Policy document explains the types of information collected and recorded by VWEB NEWS and how we use it.</p>
<h3>Log Files &amp; Cookies</h3>
<p>VWEB NEWS follows standard procedures of using log files and essential cookies to remember reader preferences (such as Dark/Light theme selection) and analyze aggregated traffic trends.</p>
<h3>Google AdSense &amp; Third-Party Advertising</h3>
<p>Google, as a third-party vendor, uses cookies (including the DoubleClick DART cookie) to serve ads based on a user's prior visits to our website or other websites on the Internet. Users may opt out of personalized advertising by visiting Google Ads Settings.</p>
<h3>Consent</h3>
<p>By using our website, you hereby consent to our Privacy Policy and agree to its terms.</p>`,
        updatedAt: now,
      },
      disclaimer: {
        slug: "disclaimer",
        title: "Disclaimer",
        content: `<h2>Website Disclaimer</h2>
<p>All information on <strong>VWEB NEWS</strong> is published in good faith and for general news and informational purposes only. While we strive for complete factual accuracy, VWEB NEWS does not make warranties regarding completeness or reliability of third-party external links.</p>
<p>Any action you take upon the information you find on this website is strictly at your own risk. Market updates, financial commentary, and technology reviews do not constitute personalized financial or legal advice.</p>`,
        updatedAt: now,
      },
      "editorial-policy": {
        slug: "editorial-policy",
        title: "Editorial Policy & Fact-Checking",
        content: `<h2>Editorial Policy &amp; Fact-Checking Standards</h2>
<p><strong>VWEB NEWS</strong> adheres to strict journalistic ethics centered on independence, fairness, attribution, and prompt correction of errors.</p>
<ul>
<li><strong>Source Verification:</strong> All breaking news claims are verified via official statements, accredited correspondents, or multiple independent witnesses before publication.</li>
<li><strong>Corrections Policy:</strong> When an error is identified, we update the article transparently with an editorial note detailing the correction.</li>
<li><strong>Editorial Independence:</strong> Advertisers and commercial partners have zero influence over news selection or editorial conclusions.</li>
</ul>`,
        updatedAt: now,
      },
      terms: {
        slug: "terms",
        title: "Terms & Conditions",
        content: `<h2>Terms and Conditions</h2>
<p>By accessing <strong>VWEB NEWS</strong>, you accept these terms and conditions in full. Do not continue to use VWEB NEWS if you do not accept all terms stated on this page.</p>
<h3>Intellectual Property</h3>
<p>Unless otherwise stated, VWEB NEWS and/or its licensors own the intellectual property rights for all original articles, graphics, and videos published on this site. You may view and share links for personal, non-commercial use with proper attribution.</p>
<h3>User Comments</h3>
<p>Comments posted by readers reflect the views of the respective commenter. VWEB NEWS reserves the right to moderate or remove comments deemed abusive, spam, or unlawful.</p>`,
        updatedAt: now,
      },
    },
  };
}
