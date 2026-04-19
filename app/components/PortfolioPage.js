'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const ThreeScene = dynamic(() => import('./ThreeScene'), { ssr: false });

const PROJECTS = [
  {
    num: '01',
    name: 'NightOwl',
    tags: ['Swift', 'SwiftUI', 'CoreML'],
    desc: 'AI-powered sleep tracker for iOS. Real-time motion analysis, personalized sleep score, and adaptive alarms that learn your schedule.',
    href: '#',
  },
  {
    num: '02',
    name: 'Void Dashboard',
    tags: ['Next.js', 'TypeScript', 'Supabase'],
    desc: 'Real-time analytics platform for indie developers. Live event streams, funnel visualizations, and zero-config setup via a 3-line SDK.',
    href: '#',
  },
  {
    num: '03',
    name: 'Prism',
    tags: ['Swift', 'ARKit', 'RealityKit'],
    desc: "Spatial photo organization for Apple Vision Pro. Cluster memories by location, face, and mood. Featured in Apple \"Apps We Love\" editorial.",
    href: '#',
  },
];

const SKILLS = [
  'Swift', 'SwiftUI', 'UIKit', 'Next.js', 'React', 'TypeScript',
  'Node.js', 'PostgreSQL', 'Supabase', 'CoreML', 'ARKit', 'Figma',
  'Swift', 'SwiftUI', 'UIKit', 'Next.js', 'React', 'TypeScript',
  'Node.js', 'PostgreSQL', 'Supabase', 'CoreML', 'ARKit', 'Figma',
];

const NAME = 'KEFKA';

export default function PortfolioPage() {
  const cursorRef = useRef(null);
  const ringRef = useRef(null);
  const navRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    // ── Cursor ──
    let ringX = 0, ringY = 0, curX = 0, curY = 0, raf;
    const onMouseMove = (e) => {
      curX = e.clientX; curY = e.clientY;
      if (cursorRef.current) {
        cursorRef.current.style.left = curX + 'px';
        cursorRef.current.style.top = curY + 'px';
      }
    };
    const animRing = () => {
      ringX += (curX - ringX) * 0.12;
      ringY += (curY - ringY) * 0.12;
      if (ringRef.current) {
        ringRef.current.style.left = ringX + 'px';
        ringRef.current.style.top = ringY + 'px';
      }
      raf = requestAnimationFrame(animRing);
    };
    animRing();
    window.addEventListener('mousemove', onMouseMove);

    // ── Scroll: nav + progress bar ──
    const onScroll = () => {
      const scrollY = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const p = total > 0 ? scrollY / total : 0;

      if (navRef.current) navRef.current.classList.toggle('scrolled', scrollY > 50);
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // ── Intersection observer: reveal + project cards ──
    const reveals = document.querySelectorAll('.reveal, .project-card');
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.08, rootMargin: '0px 0px -50px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <ThreeScene />

      {/* Scroll progress bar */}
      <div className="scroll-progress" ref={progressRef} style={{ width: '100%' }} />

      {/* Cursors */}
      <div className="cursor" ref={cursorRef} />
      <div className="cursor-ring" ref={ringRef} />

      {/* Nav */}
      <nav className="nav" ref={navRef}>
        <a href="#" className="nav-logo">
          KFK<em>.</em>
        </a>
        <ul className="nav-links">
          <li><a href="#projects">Work</a></li>
          <li><a href="#contact">Contact</a></li>
          <li>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </li>
        </ul>
      </nav>

      <div className="portfolio-content">

        {/* ── HERO ── */}
        <section className="hero" id="home">
          <div className="hero-inner">

            <div className="hero-eyebrow">
              <span className="hero-eyebrow-line" />
              Available for work · 2026
            </div>

            {/* Letter-by-letter flip animation */}
            <h1 className="hero-name" aria-label="Kefka">
              {NAME.split('').map((letter, i) => (
                <span
                  key={i}
                  className="hero-letter"
                  style={{ animationDelay: `${0.3 + i * 0.075}s` }}
                >
                  {letter}
                </span>
              ))}
            </h1>

            <p className="hero-role">
              <strong>Full-Stack Developer</strong> — Swift · Next.js<br />
              Building products that live in your pocket and your browser.
            </p>

            <div className="hero-actions">
              <a href="#projects" className="btn-accent">
                View Work →
              </a>
              <a href="#contact" className="btn-glass">
                Contact
              </a>
            </div>
          </div>

          <div className="hero-scroll">
            <span className="scroll-dot" />
            <span className="scroll-label">Scroll</span>
          </div>
        </section>

        {/* ── SKILLS STRIP ── */}
        <div className="skills-strip">
          <div className="skills-track">
            {SKILLS.map((s, i) => (
              <div key={i} className="skill-item">
                <span className="skill-pip" />
                {s}
              </div>
            ))}
          </div>
        </div>

        {/* ── PROJECTS ── */}
        <section id="projects">
          <div className="reveal">
            <div className="section-tag">
              <span>02</span> Selected Work
            </div>
            <h2 className="section-heading">
              Things<br />I've shipped.
            </h2>
          </div>

          <div className="projects-grid">
            {PROJECTS.map((p, i) => (
              <a
                key={p.num}
                href={p.href}
                className="project-card"
                style={{ transitionDelay: `${i * 0.1}s` }}
              >
                <div className="project-header">
                  <span className="project-num">{p.num}</span>
                  <div className="project-arrow">↗</div>
                </div>
                <div className="project-name">{p.name}</div>
                <div className="project-desc">{p.desc}</div>
                <div className="project-tags">
                  {p.tags.map((t) => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ── CONTACT ── */}
        <section id="contact">
          <div className="contact-inner reveal">
            <div className="section-tag">
              <span>03</span> Contact
            </div>
            <div className="contact-headline">
              Let's build<br />
              <span className="outline">something</span><br />
              great.
            </div>
            <div className="contact-email-wrap">
              <a href="mailto:erosimcity@gmail.com" className="contact-email">
                erosimcity@gmail.com
                <span>→</span>
              </a>
            </div>
            <div className="social-row">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-link">
                ↗ GitHub
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link">
                ↗ Twitter
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-link">
                ↗ LinkedIn
              </a>
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer>
          <p>© 2026 Kefka</p>
          <p>Swift · Next.js · Three.js</p>
        </footer>

      </div>
    </>
  );
}
