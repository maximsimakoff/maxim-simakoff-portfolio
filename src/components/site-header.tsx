"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { portfolioContent } from "@/content/portfolio";
import { Arrow, Monogram } from "./marks";
import styles from "./site-header.module.css";

const links = portfolioContent.nav;

export function SiteHeader() {
  const [active, setActive] = useState("#home");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = links.map(({ href }) => document.querySelector(href));
    function onScroll() {
      const nearEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const current = sections.reduce((index, section, i) => {
        if (section && section.getBoundingClientRect().top <= window.innerHeight * .36) return i;
        return index;
      }, -1);
      setScrolled(window.scrollY > 40);
      setActive(nearEnd ? "#contact" : links[current]?.href ?? "#home");
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header
      className={styles.header}
      data-solid={scrolled || open}
      data-open={open}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menu.current?.focus();
        }
      }}
    >
      <div className={styles.inner}>
        <a className={styles.logo} aria-label={`${portfolioContent.person.name}, home`} href="#home" onClick={() => setOpen(false)}>
          <Monogram /> <span>{portfolioContent.person.name}</span>
        </a>
        <Link href="/resume" prefetch={false} className={styles.resume}>
          Résumé <Arrow size={17} />
        </Link>
        <button
          className={styles.toggle}
          type="button"
          aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-controls="primary-nav"
          ref={menu}
          onClick={() => setOpen(!open)}
        >
          <span /><span />
        </button>
        <nav id="primary-nav" className={styles.nav} aria-label="Main">
          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              aria-current={active === href ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
