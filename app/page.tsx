"use client";

import { imageRoot } from "./assets";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Menu,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { contact, links, products, reviews, services, jobs, whatsapp, type Product } from "./data";
import { recommend, type Plan } from "./planner";
import Showcase from "./Showcase";
import type { Panel } from "./Order";

const Order = dynamic(() => import("./Order"));
const storageKey = "forma.plans.v1";
const groups = ["Все", ...new Set(products.map((p) => p.group))];

function Logo() {
  return (
    <a className="logo" href="#top" aria-label="form and oak, на главную">
      f&amp;o
    </a>
  );
}

function SectionTitle({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="section-title">
      <h2>{children}</h2>
      <span>{label}</span>
    </div>
  );
}

function About() {
  return (
    <section className="wrap block about" id="about">
      <SectionTitle label="01 / О компании">
        <em>Внимание к деталям</em>
        <br />
        на каждом этапе
      </SectionTitle>
      <div className="split">
        <div className="photo">
          <Image fill src={imageRoot + "bed.webp"} alt="Изголовье из деревянных реек и прикроватная тумба" />
        </div>
        <div>
          <div className="photo">
            <Image fill src={imageRoot + "detail.webp"} alt="Плетёное сиденье и деревянный каркас крупным планом" />
          </div>
          <p>
            Мы — мебельная мастерская из Павлодара. В своём цехе делаем корпусную мебель для квартир,
            домов и бизнеса.
          </p>
          <p>
            Сначала узнаём, как вы пользуетесь комнатой. Затем планируем, где удобнее поставить технику,
            сколько оставить места для прохода и на какой высоте закрепить полки.
          </p>
          <a className="simple" href="#services">
            Что мы умеем <ArrowDown />
          </a>
        </div>
      </div>
    </section>
  );
}

function Catalog({ open }: { open: (panel: Panel) => void }) {
  const [group, setGroup] = useState("Все");
  const [all, setAll] = useState(false);
  const list = products.filter((p) => group === "Все" || p.group === group);
  return (
    <section className="dark" id="catalog">
      <div className="wrap block">
        <SectionTitle label="02 / Мебель">Каталог мебели</SectionTitle>
        <div className="tabs">
          {groups.map((g) => (
            <button
              type="button"
              key={g}
              aria-pressed={g === group}
              onClick={() => {
                setGroup(g);
                setAll(false);
              }}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="tiles">
          {list.slice(0, all ? undefined : 3).map((p) => (
            <button
              key={group + p.id}
              className="tile"
              onClick={() => open({ type: "product", product: p })}
            >
              <span className="tile-title">
                {p.name}
                <ArrowUpRight />
              </span>
              <span className="tile-material">{p.finish}</span>
              <span className="photo">
                <Image fill src={imageRoot + p.id + ".webp"} alt={p.name} />
              </span>
              <span className="tile-bottom">
                <span>{p.size} см</span>
                <span>
                  Подробнее <ArrowRight />
                </span>
              </span>
            </button>
          ))}
        </div>
        <div className="catalog-end">
          <p>Визуализации проектов. Размеры и отделку подберём для вас.</p>
          {list.length > 3 && (
            <button
              className="pill light"
              onClick={() => {
                setAll(!all);
                if (all) document.getElementById("catalog")?.scrollIntoView();
              }}
            >
              {all ? "Свернуть" : "Вся мебель (" + list.length + ")"} {all ? <ArrowUp /> : <ArrowDown />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Services({ show, order }: { show: (product: Product) => void; order: () => void }) {
  const [index, setIndex] = useState(0);
  const product = products.find((p) => p.id === services[index][2])!;
  return (
    <section className="wrap block" id="services">
      <SectionTitle label="03 / Возможности">Что мы делаем</SectionTitle>
      <div className="split services">
        <button className="photo service-photo" onClick={() => show(product)}>
          <Image key={product.id} fill src={imageRoot + product.id + ".webp"} alt={product.name} />
          <span>
            {product.name} <ArrowUpRight />
          </span>
        </button>
        <div>
          {services.map(([title, body], i) => (
            <div key={title} className="row">
              <button aria-pressed={i === index} onClick={() => setIndex(i)}>
                {title}
                {i === index ? <ArrowRight /> : <Plus />}
              </button>
              {i === index && <p>{body}</p>}
            </div>
          ))}
          {index === 2 ? (
            <a
              className="pill"
              href={whatsapp("Здравствуйте! Хочу заказать детали по своим размерам.")}
              target="_blank"
              rel="noreferrer"
            >
              Обсудить детали <ArrowUpRight />
            </a>
          ) : (
            <button className="pill" onClick={order}>
              Подобрать мебель <ArrowUpRight />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  const [current, setCurrent] = useState(0);
  const count = reviews.length;
  const turn = (n: number) => setCurrent((c) => (c + n + count) % count);
  return (
    <section id="reviews" className="reviews">
      <div className="wrap block">
        <SectionTitle label="04 / Отзывы">Что говорят клиенты</SectionTitle>
        <div className="quotes" aria-live="polite">
          {[0, 1, 2].map((offset) => {
            const i = (current + offset) % count;
            return (
              <article key={current + "-" + i}>
                <header>
                  <span>“</span>
                  {reviews[i][0]}
                </header>
                <p>{reviews[i][1]}</p>
              </article>
            );
          })}
        </div>
        <div className="review-end">
          <p>Краткие пересказы отзывов из 2ГИС</p>
          <div className="arrows">
            <span>
              {String(current + 1).padStart(2, "0")} / {count}
            </span>
            <button aria-label="Предыдущий отзыв" onClick={() => turn(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Следующий отзыв" onClick={() => turn(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Careers() {
  return (
    <section className="wrap block" id="jobs">
      <SectionTitle label="05 / Вакансии">Работа в мастерской</SectionTitle>
      <div className="split careers">
        <p>
          Принимаем резюме в кадровый резерв. Расскажите о своём опыте, и мы сможем связаться с вами,
          когда появится подходящая вакансия.
        </p>
        <div>
          {jobs.map(([title, body]) => (
            <details key={title} className="row">
              <summary>
                {title}
                <Plus />
              </summary>
              <p>{body}</p>
              <a
                className="simple"
                href={"mailto:" + contact.email + "?subject=" + encodeURIComponent("Резюме — " + title)}
              >
                Отправить резюме <ArrowUpRight />
              </a>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [note, setNote] = useState("");
  const order = () => setPanel({ type: "planner" });
  const save = (next: Plan[]) => {
    setPlans(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Private browsing can disable storage. */
    }
  };

  useEffect(() => {
    try {
      const saved: Plan[] = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(saved)) setPlans(saved.filter((p) => recommend(p).result));
    } catch {
      /* Ignore unreadable drafts. */
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) entry.target.classList.add("visible");
          else if (entry.boundingClientRect.top >= window.innerHeight * 0.92) {
            entry.target.classList.remove("visible");
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    const reveal = document.querySelectorAll(
      ".section-title, .about .photo, .about p, .tiles, .service-photo, .services .row, .quotes, .careers > *, .contacts",
    );
    reveal.forEach((node) => {
      node.classList.add("watched");
      observer.observe(node);
    });
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      observer.disconnect();
      window.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <>
      <header className="wrap top" id="top">
        <Logo />
        <nav id="links" className={menu ? "open" : ""}>
          {links.map(([id, name]) => (
            <a key={id} href={"#" + id} onClick={() => setMenu(false)}>
              {name}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            className="bag"
            aria-label={"Моя заявка, проектов " + plans.length}
            onClick={() => {
              setMenu(false);
              setPanel({ type: "bag" });
            }}
          >
            <ShoppingBag />
            {plans.length > 0 && <span>{plans.length}</span>}
          </button>
          <button
            type="button"
            className="menu"
            aria-label="Меню"
            aria-controls="links"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main
        onClick={() => {
          if (menu) setMenu(false);
        }}
      >
        <section className="hero wrap">
          <h1>
            <span>form</span>
            <strong>&amp;oak</strong>
          </h1>
          <div className="tagline">мебельная мастерская</div>
          <Showcase blocked={!!panel || menu} />
          <div className="intro">
            <p>
              Делаем мебель на заказ в Павлодаре. Подберём материалы, снимем размеры и соберём всё на
              месте.
            </p>
            <button className="pill" onClick={order}>
              Заказать мебель <ArrowUpRight />
            </button>
          </div>
          <div className="shortcuts">
            <a href="#catalog">
              <Image src={imageRoot + "living.webp"} width={360} height={360} loading="eager" alt="" />
              Каталог <ArrowUpRight />
            </a>
            <button onClick={order}>
              <Image src={imageRoot + "draw.webp"} width={360} height={360} loading="eager" alt="" />
              Подбор <ArrowUpRight />
            </button>
          </div>
        </section>
        <About />
        <Catalog open={setPanel} />
        <Services show={(product) => setPanel({ type: "product", product })} order={order} />
        <Reviews />
        <Careers />
      </main>
      <footer className="dark" id="contacts">
        <div className="wrap block">
          <SectionTitle label="06 / Контакты">Обсудим проект?</SectionTitle>
          <div className="contacts">
            <div>
              <a href={"tel:+" + contact.phone}>{contact.formatted}</a>
              <a href={"mailto:" + contact.email}>{contact.email}</a>
            </div>
            <div>
              <a
                target="_blank"
                rel="noreferrer"
                href="https://2gis.kz/pavlodar?m=77.007377%2C52.286491%2F18"
              >
                Павлодар, {contact.address} <ArrowUpRight />
              </a>
              <p>{contact.hours}</p>
            </div>
            <a
              className="pill light"
              target="_blank"
              rel="noreferrer"
              href={whatsapp("Здравствуйте! Хочу обсудить мебель на заказ.")}
            >
              Написать в WhatsApp <ArrowUpRight />
            </a>
          </div>
          <div className="bottom">
            <Logo />
            <span>Концепт мебельной мастерской</span>
            <a href="#top" aria-label="Наверх">
              <ArrowUp />
            </a>
          </div>
        </div>
      </footer>
      {panel && <Order {...{ panel, setPanel, plans, save, note, setNote }} />}
    </>
  );
}
