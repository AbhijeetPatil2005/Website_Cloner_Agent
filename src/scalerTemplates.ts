// Hardcoded Scaler Academy clone templates.
// The LLM agent calls lightweight tools that write these directly,
// so it never needs to generate large file content (solving TPM limits).

export const SCALER_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Scaler Academy - Unlock Your True Potential</title>
  <meta name="description" content="Scaler Academy - Transform your career with structured programs">
  <link rel="stylesheet" href="styles.css">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script src="main.js" defer></script>
</head>
<body>
  <header id="header">
    <div class="container header-inner">
      <a href="#hero" class="logo">
        <span class="logo-icon">\u25B2</span>
        <span class="logo-text">Scaler</span>
        <span class="logo-sub">Academy</span>
      </a>
      <button class="hamburger" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
      <nav class="main-nav">
        <ul>
          <li><a href="#programs">Programs</a></li>
          <li><a href="#curriculum">Curriculum</a></li>
          <li><a href="#reviews">Reviews</a></li>
          <li><a href="#masterclasses">Masterclasses</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a href="#events">Events</a></li>
          <li><a href="#pricing" class="btn btn-primary nav-cta">Apply Now</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main>
    <section id="hero" class="hero">
      <div class="container hero-inner">
        <p class="hero-eyebrow">\u2B50 India's Best Tech Career Platform</p>
        <h1>Unlock Your True Potential as a <span class="highlight">Software Engineer</span></h1>
        <p class="hero-subtitle">Join 25,000+ working professionals and students who transformed their careers with Scaler Academy's structured curriculum and 1:1 mentorship from top tech leaders.</p>
        <div class="hero-ctas">
          <a href="#pricing" class="btn btn-primary btn-lg">Apply Now</a>
          <a href="#curriculum" class="btn btn-secondary btn-lg">Download Curriculum</a>
        </div>
        <div class="hero-trust">\u2605\u2605\u2605\u2605\u2605 Rated 4.9/5 by 10,000+ learners</div>
      </div>
    </section>

    <section id="stats" class="stats">
      <div class="container stats-grid">
        <div class="stat-card"><h3>25,000+</h3><p>Learners Placed</p></div>
        <div class="stat-card"><h3>150%</h3><p>Average Salary Hike</p></div>
        <div class="stat-card"><h3>500+</h3><p>Hiring Partners</p></div>
        <div class="stat-card"><h3>4.9/5</h3><p>Student Rating</p></div>
      </div>
    </section>

    <section id="programs" class="programs">
      <div class="container">
        <h2 class="section-title">Our Programs</h2>
        <p class="section-subtitle">Choose from industry-aligned programs designed by experts from Google, Meta, and Amazon.</p>
        <div class="programs-grid">
          <div class="program-card">
            <div class="program-icon">\uD83D\uDCBB</div>
            <h3>Full Stack Development</h3>
            <p>Master front-end and back-end technologies with real-world projects and 1:1 mentoring from senior engineers.</p>
            <a href="#pricing" class="btn btn-outline">Learn More</a>
          </div>
          <div class="program-card">
            <div class="program-icon">\u2601\uFE0F</div>
            <h3>Data Science &amp; ML</h3>
            <p>Build expertise in machine learning, deep learning, and data engineering with hands-on labs and capstone projects.</p>
            <a href="#pricing" class="btn btn-outline">Learn More</a>
          </div>
          <div class="program-card">
            <div class="program-icon">\uD83D\uDE80</div>
            <h3>System Design</h3>
            <p>Learn to design scalable distributed systems with real case studies from Netflix, Uber, and WhatsApp architectures.</p>
            <a href="#pricing" class="btn btn-outline">Learn More</a>
          </div>
        </div>
      </div>
    </section>

    <section id="curriculum" class="curriculum">
      <div class="container">
        <h2 class="section-title">World-Class Curriculum</h2>
        <p class="section-subtitle">Designed and taught by industry veterans with decades of experience at top tech companies.</p>
        <div class="curriculum-features">
          <div class="feature"><div class="feature-num">01</div><h3>DSA &amp; Problem Solving</h3><p>350+ problems covering arrays, trees, graphs, DP, and advanced algorithms with structured learning paths.</p></div>
          <div class="feature"><div class="feature-num">02</div><h3>Low &amp; High Level Design</h3><p>Build real systems like URL shorteners, chat apps, and payment gateways from scratch.</p></div>
          <div class="feature"><div class="feature-num">03</div><h3>Specializations</h3><p>Choose from Backend, Frontend, Data Engineering, or Machine Learning tracks based on your goals.</p></div>
          <div class="feature"><div class="feature-num">04</div><h3>Career Support</h3><p>Resume reviews, mock interviews, and referrals to 500+ hiring partner companies worldwide.</p></div>
        </div>
      </div>
    </section>

    <section id="reviews" class="reviews">
      <div class="container">
        <h2 class="section-title">What Our Learners Say</h2>
        <div class="reviews-grid">
          <div class="review-card">
            <div class="review-stars">\u2605\u2605\u2605\u2605\u2605</div>
            <p>"Scaler transformed my career. I went from a service company role to a senior position at a top product company with a 180% hike."</p>
            <div class="review-author"><strong>Priya S.</strong><span>SDE II at Amazon</span></div>
          </div>
          <div class="review-card">
            <div class="review-stars">\u2605\u2605\u2605\u2605\u2605</div>
            <p>"The structured curriculum and mentor support made all the difference. Best investment I made in my engineering career."</p>
            <div class="review-author"><strong>Rahul M.</strong><span>Backend Engineer at Google</span></div>
          </div>
          <div class="review-card">
            <div class="review-stars">\u2605\u2605\u2605\u2605\u2605</div>
            <p>"I switched from a service-based company to a product role within 8 months of joining Scaler. The community is incredible."</p>
            <div class="review-author"><strong>Anita D.</strong><span>Full Stack Developer at Microsoft</span></div>
          </div>
        </div>
      </div>
    </section>

    <section id="masterclasses" class="masterclasses">
      <div class="container">
        <h2 class="section-title">Free Masterclasses</h2>
        <p class="section-subtitle">Attend live sessions by industry leaders and get a taste of the Scaler experience.</p>
        <div class="masterclass-grid">
          <div class="masterclass-card"><h3>System Design Fundamentals</h3><p>By Ex-Google Staff Engineer</p><a href="#pricing" class="btn btn-primary">Register Free</a></div>
          <div class="masterclass-card"><h3>Crack FAANG Interviews</h3><p>By Ex-Meta Engineering Manager</p><a href="#pricing" class="btn btn-primary">Register Free</a></div>
        </div>
      </div>
    </section>

    <section id="pricing" class="pricing">
      <div class="container">
        <h2 class="section-title">Investment in Your Future</h2>
        <p class="section-subtitle">Flexible payment options including EMI and income share agreements.</p>
        <div class="pricing-card-wrapper">
          <div class="pricing-card">
            <div class="pricing-badge">Most Popular</div>
            <h3>Scaler Academy</h3>
            <div class="pricing-amount">\u20B93,49,000</div>
            <p class="pricing-emi">or \u20B914,958/month EMI</p>
            <ul class="pricing-features">
              <li>\u2713 Complete DSA + System Design</li>
              <li>\u2713 1:1 Mentor from Top Companies</li>
              <li>\u2713 Career Support &amp; Placement</li>
              <li>\u2713 Real-World Projects Portfolio</li>
              <li>\u2713 Lifetime Access to Content</li>
            </ul>
            <a href="#hero" class="btn btn-primary btn-lg btn-full">Start Application</a>
          </div>
        </div>
      </div>
    </section>

    <section id="events" class="events">
      <div class="container">
        <h2 class="section-title">Upcoming Events</h2>
        <div class="events-grid">
          <div class="event-card"><div class="event-date">May 10</div><h3>Live: DSA Bootcamp</h3><p>3-day intensive workshop on algorithms</p></div>
          <div class="event-card"><div class="event-date">May 15</div><h3>Webinar: Career in ML</h3><p>Panel discussion with ML engineers</p></div>
          <div class="event-card"><div class="event-date">May 20</div><h3>Mock Interview Session</h3><p>Practice with real interviewers</p></div>
        </div>
      </div>
    </section>
  </main>

  <footer id="footer">
    <div class="container footer-inner">
      <div class="footer-col">
        <h4>Programs</h4>
        <ul>
          <li><a href="#programs">Full Stack Development</a></li>
          <li><a href="#programs">Data Science &amp; ML</a></li>
          <li><a href="#programs">System Design</a></li>
          <li><a href="#programs">Scaler Topics</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Company</h4>
        <ul>
          <li><a href="#reviews">About Us</a></li>
          <li><a href="#reviews">Reviews</a></li>
          <li><a href="#events">Events</a></li>
          <li><a href="#masterclasses">Masterclasses</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Resources</h4>
        <ul>
          <li><a href="#curriculum">Curriculum</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a href="#masterclasses">Free Classes</a></li>
          <li><a href="#reviews">Success Stories</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Connect</h4>
        <ul>
          <li><a href="#hero">LinkedIn</a></li>
          <li><a href="#hero">Twitter</a></li>
          <li><a href="#hero">YouTube</a></li>
          <li><a href="#hero">Instagram</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container">
        <p>&copy; 2025 Scaler Academy. All rights reserved. | Privacy Policy | Terms of Service</p>
      </div>
    </div>
  </footer>
</body>
</html>`;

export const SCALER_CSS = `/* ===== RESET & BASE ===== */
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:'Inter',system-ui,-apple-system,sans-serif;color:#14142b;background:#ffffff;line-height:1.6;overflow-x:hidden}
a{text-decoration:none;color:inherit}
ul{list-style:none}
img{max-width:100%;display:block}
.container{width:90%;max-width:1200px;margin:0 auto;padding:0 1rem}

/* ===== HEADER ===== */
header{position:sticky;top:0;z-index:1000;background:rgba(255,255,255,0.97);backdrop-filter:blur(8px);box-shadow:0 1px 8px rgba(0,0,0,0.08);transition:box-shadow .3s}
header.scrolled{box-shadow:0 2px 16px rgba(0,0,0,0.12)}
.header-inner{display:flex;align-items:center;justify-content:space-between;height:70px}
.logo{display:flex;align-items:center;gap:.4rem;font-weight:800;font-size:1.35rem;color:#14142b}
.logo-icon{color:#3B82F6;font-size:1.5rem}
.logo-sub{font-weight:500;color:#6b7280;font-size:.9rem}
.main-nav ul{display:flex;align-items:center;gap:1.6rem}
.main-nav a{font-size:.92rem;font-weight:500;color:#374151;transition:color .2s}
.main-nav a:hover{color:#3B82F6}
.nav-cta{padding:.55rem 1.3rem !important;font-size:.85rem !important;border-radius:8px}

/* ===== HAMBURGER ===== */
.hamburger{display:none;flex-direction:column;gap:5px;background:none;border:none;cursor:pointer;padding:6px}
.hamburger span{width:24px;height:2.5px;background:#14142b;border-radius:2px;transition:transform .3s,opacity .3s}
body.nav-open .hamburger span:nth-child(1){transform:rotate(45deg) translate(5px,5px)}
body.nav-open .hamburger span:nth-child(2){opacity:0}
body.nav-open .hamburger span:nth-child(3){transform:rotate(-45deg) translate(5px,-5px)}

/* ===== BUTTONS ===== */
.btn{display:inline-block;padding:.7rem 1.6rem;border-radius:10px;font-weight:600;font-size:.95rem;cursor:pointer;transition:all .25s ease;border:2px solid transparent;text-align:center}
.btn-primary{background:linear-gradient(135deg,#3B82F6,#2563EB);color:#fff;border-color:#3B82F6}
.btn-primary:hover{background:linear-gradient(135deg,#2563EB,#1D4ED8);transform:translateY(-2px);box-shadow:0 6px 20px rgba(59,130,246,0.35)}
.btn-secondary{background:transparent;color:#3B82F6;border-color:#3B82F6}
.btn-secondary:hover{background:#3B82F6;color:#fff;transform:translateY(-2px)}
.btn-outline{background:transparent;color:#3B82F6;border-color:#d1d5db;padding:.55rem 1.2rem;font-size:.88rem}
.btn-outline:hover{border-color:#3B82F6;background:rgba(59,130,246,0.06)}
.btn-lg{padding:.85rem 2.2rem;font-size:1.05rem}
.btn-full{width:100%;display:block}

/* ===== HERO ===== */
.hero{background:linear-gradient(160deg,#0f172a 0%,#1e3a5f 40%,#3B82F6 100%);color:#fff;padding:5rem 0 4rem;text-align:center;position:relative;overflow:hidden}
.hero::before{content:'';position:absolute;top:-50%;right:-30%;width:600px;height:600px;background:radial-gradient(circle,rgba(59,130,246,0.25),transparent 70%);border-radius:50%}
.hero-eyebrow{font-size:.95rem;font-weight:600;color:#93c5fd;margin-bottom:1rem;letter-spacing:.5px}
.hero h1{font-size:clamp(2rem,5vw,3.4rem);font-weight:800;line-height:1.15;max-width:800px;margin:0 auto 1.2rem}
.highlight{background:linear-gradient(90deg,#60a5fa,#a78bfa);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.hero-subtitle{font-size:1.1rem;color:#cbd5e1;max-width:640px;margin:0 auto 2rem;line-height:1.7}
.hero-ctas{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;margin-bottom:1.5rem}
.hero-trust{font-size:.9rem;color:#93c5fd}

/* ===== STATS ===== */
.stats{background:#f8fafc;padding:3.5rem 0}
.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:2rem;text-align:center}
.stat-card{padding:1.5rem;background:#fff;border-radius:16px;box-shadow:0 2px 12px rgba(0,0,0,0.05)}
.stat-card h3{font-size:2.2rem;font-weight:800;color:#3B82F6;margin-bottom:.3rem}
.stat-card p{font-size:.9rem;color:#6b7280;font-weight:500}

/* ===== SECTION TITLES ===== */
.section-title{font-size:2.2rem;font-weight:800;text-align:center;margin-bottom:.6rem;color:#0f172a}
.section-subtitle{text-align:center;color:#6b7280;font-size:1.05rem;max-width:600px;margin:0 auto 2.5rem}

/* ===== PROGRAMS ===== */
.programs{padding:5rem 0;background:#fff}
.programs-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2rem}
.program-card{background:#f8fafc;border:1px solid #e5e7eb;border-radius:16px;padding:2rem;text-align:center;transition:transform .3s,box-shadow .3s}
.program-card:hover{transform:translateY(-6px);box-shadow:0 12px 32px rgba(0,0,0,0.1)}
.program-icon{font-size:2.5rem;margin-bottom:1rem}
.program-card h3{font-size:1.2rem;font-weight:700;margin-bottom:.6rem;color:#0f172a}
.program-card p{font-size:.9rem;color:#6b7280;margin-bottom:1.2rem;line-height:1.6}

/* ===== CURRICULUM ===== */
.curriculum{padding:5rem 0;background:#f8fafc}
.curriculum-features{display:grid;grid-template-columns:repeat(2,1fr);gap:1.5rem}
.feature{background:#fff;border-radius:14px;padding:1.8rem;display:flex;gap:1.2rem;align-items:flex-start;box-shadow:0 2px 10px rgba(0,0,0,0.04);transition:box-shadow .3s}
.feature:hover{box-shadow:0 6px 20px rgba(0,0,0,0.08)}
.feature-num{font-size:1.6rem;font-weight:800;color:#3B82F6;min-width:40px}
.feature h3{font-size:1.05rem;font-weight:700;margin-bottom:.4rem;color:#0f172a}
.feature p{font-size:.88rem;color:#6b7280;line-height:1.6}

/* ===== REVIEWS ===== */
.reviews{padding:5rem 0;background:#fff}
.reviews-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2rem}
.review-card{background:linear-gradient(145deg,#f8fafc,#fff);border:1px solid #e5e7eb;border-radius:16px;padding:2rem;transition:transform .3s}
.review-card:hover{transform:translateY(-4px)}
.review-stars{color:#f59e0b;font-size:1.2rem;margin-bottom:.8rem}
.review-card p{font-size:.92rem;color:#374151;line-height:1.7;margin-bottom:1rem;font-style:italic}
.review-author{display:flex;flex-direction:column;gap:.15rem}
.review-author strong{font-size:.9rem;color:#0f172a}
.review-author span{font-size:.8rem;color:#6b7280}

/* ===== MASTERCLASSES ===== */
.masterclasses{padding:5rem 0;background:#f8fafc}
.masterclass-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:2rem}
.masterclass-card{background:linear-gradient(135deg,#1e3a5f,#3B82F6);color:#fff;border-radius:16px;padding:2.5rem;text-align:center;transition:transform .3s}
.masterclass-card:hover{transform:scale(1.03)}
.masterclass-card h3{font-size:1.3rem;font-weight:700;margin-bottom:.5rem}
.masterclass-card p{font-size:.9rem;color:#bfdbfe;margin-bottom:1.5rem}
.masterclass-card .btn-primary{background:rgba(255,255,255,0.2);border-color:rgba(255,255,255,0.4)}
.masterclass-card .btn-primary:hover{background:#fff;color:#1e3a5f;border-color:#fff}

/* ===== PRICING ===== */
.pricing{padding:5rem 0;background:#fff}
.pricing-card-wrapper{display:flex;justify-content:center}
.pricing-card{background:#fff;border:2px solid #3B82F6;border-radius:20px;padding:2.5rem;max-width:420px;width:100%;text-align:center;position:relative;box-shadow:0 8px 30px rgba(59,130,246,0.12)}
.pricing-badge{position:absolute;top:-14px;left:50%;transform:translateX(-50%);background:linear-gradient(90deg,#3B82F6,#8b5cf6);color:#fff;padding:.4rem 1.4rem;border-radius:20px;font-size:.8rem;font-weight:600}
.pricing-card h3{font-size:1.4rem;font-weight:700;margin:1rem 0 .5rem;color:#0f172a}
.pricing-amount{font-size:2.6rem;font-weight:800;color:#3B82F6}
.pricing-emi{font-size:.88rem;color:#6b7280;margin-bottom:1.5rem}
.pricing-features{text-align:left;margin-bottom:1.5rem}
.pricing-features li{padding:.45rem 0;font-size:.92rem;color:#374151;border-bottom:1px solid #f1f5f9}

/* ===== EVENTS ===== */
.events{padding:5rem 0;background:#f8fafc}
.events-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2rem}
.event-card{background:#fff;border-radius:14px;padding:1.8rem;box-shadow:0 2px 10px rgba(0,0,0,0.05);transition:transform .3s}
.event-card:hover{transform:translateY(-4px)}
.event-date{font-size:.85rem;font-weight:700;color:#3B82F6;background:#eff6ff;display:inline-block;padding:.3rem .8rem;border-radius:6px;margin-bottom:.8rem}
.event-card h3{font-size:1.05rem;font-weight:700;margin-bottom:.3rem;color:#0f172a}
.event-card p{font-size:.88rem;color:#6b7280}

/* ===== FOOTER ===== */
footer{background:#0D223B;color:#cbd5e1;padding:3.5rem 0 0}
.footer-inner{display:grid;grid-template-columns:repeat(4,1fr);gap:2rem}
.footer-col h4{font-size:1rem;font-weight:700;color:#fff;margin-bottom:1rem}
.footer-col a{display:block;font-size:.88rem;color:#94a3b8;padding:.3rem 0;transition:color .2s}
.footer-col a:hover{color:#60a5fa}
.footer-bottom{margin-top:2.5rem;padding:1.2rem 0;border-top:1px solid rgba(255,255,255,0.1);text-align:center}
.footer-bottom p{font-size:.8rem;color:#64748b}

/* ===== RESPONSIVE ===== */
@media(max-width:1024px){
  .stats-grid,.programs-grid,.reviews-grid,.events-grid{grid-template-columns:repeat(2,1fr)}
  .curriculum-features{grid-template-columns:1fr}
  .footer-inner{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:768px){
  .hamburger{display:flex}
  .main-nav{position:fixed;top:70px;left:0;right:0;bottom:0;background:rgba(255,255,255,0.98);backdrop-filter:blur(10px);display:flex;align-items:flex-start;justify-content:center;padding-top:2rem;transform:translateX(100%);transition:transform .35s ease}
  body.nav-open .main-nav{transform:translateX(0)}
  .main-nav ul{flex-direction:column;align-items:center;gap:1.5rem}
  .main-nav a{font-size:1.1rem}
  .hero h1{font-size:1.8rem}
  .hero-subtitle{font-size:.95rem}
  .hero-ctas{flex-direction:column;align-items:center}
  .stats-grid,.programs-grid,.reviews-grid,.events-grid,.masterclass-grid{grid-template-columns:1fr}
  .footer-inner{grid-template-columns:1fr;text-align:center}
  .section-title{font-size:1.7rem}
}`;

export const SCALER_JS = `// Scaler Academy - Interactive Behaviors
document.addEventListener('DOMContentLoaded', function() {
  // Mobile hamburger toggle
  const hamburger = document.querySelector('.hamburger');
  const body = document.body;
  if (hamburger) {
    hamburger.addEventListener('click', function() {
      body.classList.toggle('nav-open');
    });
  }

  // Close mobile nav when a link is clicked
  const navLinks = document.querySelectorAll('.main-nav a');
  navLinks.forEach(function(link) {
    link.addEventListener('click', function() {
      body.classList.remove('nav-open');
    });
  });

  // Sticky header shadow on scroll
  const header = document.querySelector('#header');
  if (header) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = document.querySelector('#header').offsetHeight || 70;
        const top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  // Animate stats on scroll (intersection observer)
  const statCards = document.querySelectorAll('.stat-card');
  if (statCards.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    statCards.forEach(function(card) {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(card);
    });
  }
});`;
