import React, { useState as use, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Settings,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  Layers,
  Shuffle,
  RotateCcw,
  Trophy,
  BookOpen,
  Play,
  Triangle,
  Diamond,
  Circle,
  Square,
  ChevronRight,
  Flag,
} from "lucide-react";
import {
  config,
  defaults,
  validate,
  groups,
  mix,
  create,
  pct,
  score,
  empty,
  submit,
} from "./core";
import "./style.css";
const root = createRoot(document.getElementById("root"));
root.render(<main>Yuklanmoqda…</main>);
async function load() {
  try {
    const res = await fetch(config.url);
    if (!res.ok) throw Error("db.json topilmadi.");
    const data = validate(await res.json());
    const hash = Array.from(JSON.stringify([config.size, data])).reduce(
      (a, c) => Math.imul(a ^ c.codePointAt(0), 16777619),
      1,
    );
    root.render(<App data={data} storage={"quizgo:v1:" + hash} />);
  } catch (e) {
    root.render(
      <main>
        {e instanceof SyntaxError ? "db.json formati xato." : e.message}
        <button onClick={load}>Qayta urinish</button>
      </main>,
    );
  }
}
load();
function read(storage) {
  try {
    const d = JSON.parse(localStorage.getItem(storage));
    if (
      d &&
      typeof d.latest === "object" &&
      d.latest &&
      Array.isArray(d.marks) &&
      d.best &&
      d.prefs &&
      d.sessions &&
      Object.values(d.sessions).every(
        (s) =>
          Array.isArray(s.ids) &&
          s.ids.length &&
          Array.isArray(s.answers) &&
          s.answers.length <= s.ids.length &&
          s.orders.length === s.ids.length &&
          s.orders.every((a) => Array.isArray(a) && a.length === 4),
      )
    )
      return d;
  } catch {}
  return empty();
}
let audio;
function beep(ok) {
  try {
    audio ??= new AudioContext();
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = ok ? 770 : 220;
    g.gain.value = 0.08;
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.24);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.25);
  } catch {}
}
function Bar({ n }) {
  return (
    <div className="bar">
      <i style={{ width: n + "%" }} />
    </div>
  );
}
function Modal({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-label="Boshqaruv"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>{children}</section>
    </dialog>
  );
}
const partial = (s) => s && s.answers.length < s.ids.length;
const letters = "ABCD";
const colors = ["#7141ed", "#2464d7", "#c95b09", "#078278"];
const icons = [Triangle, Diamond, Circle, Square];
function App({ data, storage }) {
  const map = React.useMemo(() => new Map(data.map((q) => [q.id, q])), [data]);
  const parts = React.useMemo(() => groups(data), [data]);
  const [d, set] = use(() => read(storage)),
    [warn, warning] = use(false),
    [page, show] = use("home"),
    [key, select] = use(""),
    [modal, popup] = use(""),
    [feedback, flash] = use(false),
    [filter, choose] = use(0);
  useEffect(() => {
    const k = history.state?.session;
    if (k && d.sessions[k]) {
      select(k);
      show(partial(d.sessions[k]) ? "quiz" : "result");
    }
  }, []);
  const lock = useRef(false),
    panel = useRef(null);
  const p = d.prefs,
    s = d.sessions[key],
    n = s?.answers.length || 0,
    index = n - Number(feedback),
    id = s?.ids[index],
    q = map.get(id),
    answer = s?.answers[index],
    ok = answer === q?.correctIndex,
    right = score(s, map);
  const ids = data.map((x) => x.id),
    wrong = ids.filter(
      (i) => d.latest[i] != null && d.latest[i] !== map.get(i).correctIndex,
    ),
    done = Object.keys(d.latest).length;
  const modes = [
    ["all", "Barcha savollar", Layers, ids],
    ["wrong", "Xatolar ustida ishlash", RotateCcw, wrong],
    ["saved", "Saqlangan savollar", Bookmark, d.marks],
    [
      "random",
      "Tasodifiy " + Math.min(20, ids.length) + " ta test",
      Shuffle,
      ids.slice(0, 20),
    ],
  ];
  function save(v) {
    set(v);
    try {
      localStorage.setItem(storage, JSON.stringify(v));
    } catch {
      warning(true);
    }
  }
  function mark(i) {
    return (
      <button
        aria-label="Saqlash"
        aria-pressed={d.marks.includes(i)}
        onClick={() =>
          save({
            ...d,
            marks: d.marks.includes(i)
              ? d.marks.filter((x) => x !== i)
              : [...d.marks, i],
          })
        }
      >
        <Bookmark fill={d.marks.includes(i) ? "currentColor" : "none"} />
      </button>
    );
  }
  function go(v) {
    show(v);
    popup("");
    window.scrollTo(0, 0);
  }
  function start(k, list, resume = false) {
    if (!resume) {
      if (k === "random") list = mix(ids).slice(0, 20);
      if (!list?.length) return;
      save({
        ...d,
        sessions: {
          ...d.sessions,
          [k]: { ...create(list, p), previousBest: d.best[k] },
        },
      });
    }
    if (page === "home") history.pushState({ quiz: true }, "", "#test");
    history.replaceState({ quiz: true, session: k }, "", "#test");
    select(k);
    flash(false);
    lock.current = false;
    go("quiz");
  }
  function home() {
    flash(false);
    go("home");
    if (history.state?.quiz) history.back();
  }
  function next() {
    if (!lock.current) return;
    lock.current = false;
    flash(false);
    if (n === s.ids.length) go("result");
    window.scrollTo(0, 0);
  }
  function pick(v) {
    if (lock.current || feedback || modal || !q) return;
    lock.current = true;
    save(submit(d, key, index, v, map));
    flash(true);
    if (p.sound) beep(v === q.correctIndex);
  }
  useEffect(() => {
    if (!feedback || modal || page !== "quiz") return;
    panel.current?.scrollIntoView({
      block: "nearest",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    if (p.auto) {
      const t = setTimeout(next, p.delay * 1000);
      return () => clearTimeout(t);
    }
  }, [feedback, modal, page]);
  useEffect(() => {
    function back() {
      if (page === "home") {
        popup("");
        return;
      }
      history.pushState({ quiz: true, session: key }, "", "#test");
      if (modal) popup("");
      else if (page === "quiz") popup("exit");
      else if (page === "review") go("result");
      else home();
    }
    function keyboard(e) {
      if (modal || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Escape" && page !== "home") {
        e.preventDefault();
        history.back();
        return;
      }
      if (page !== "quiz") return;
      const k = e.key.toUpperCase(),
        i = ["1", "2", "3", "4", "A", "B", "C", "D"].indexOf(k);
      if (i >= 0) pick(s.orders[index][i % 4]);
      if (e.key === "Enter" && feedback && !p.auto) {
        e.preventDefault();
        next();
      }
    }
    window.addEventListener("popstate", back);
    window.addEventListener("keydown", keyboard);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("keydown", keyboard);
    };
  });
  function card(k, title, list, Icon, i, group) {
    const a = d.sessions[k],
      count = a?.answers.length || 0,
      total = a?.ids.length || list.length,
      r = score(a, map),
      percent = pct(count, total),
      active = partial(a);
    return (
      <article key={k} style={{ "--accent": colors[i % 4] }}>
        <div className="row">
          <span className="tile">
            <Icon />
          </span>
          <div className="grow">
            <strong>{title}</strong>
            <small>
              {group ? list[0] + "–" + list.at(-1) + "-savollar · " : ""}
              {list.length} ta savol
            </small>
          </div>
          {group && <b>{percent}%</b>}
        </div>
        {(group || active) && (
          <>
            <Bar n={percent} />
            <div className="row tiny">
              <span className="green">✓ {r} to‘g‘ri</span>
              <span className="red">× {count - r} xato</span>
              <span>
                {active ? count + "/" + total : a ? "Yakunlangan" : "Yangi"}
              </span>
            </div>
          </>
        )}
        {d.best[k] != null && <small>Eng yaxshi natija — {d.best[k]}%</small>}
        <div className="row">
          <button
            className="primary"
            disabled={!active && !list.length}
            onClick={() => start(k, list, active)}
          >
            {active
              ? "Davom ettirish"
              : !list.length
                ? "Hozircha savol yo‘q"
                : a
                  ? "Qayta ishlash"
                  : "Boshlash"}
            <ArrowRight />
          </button>
          {active && list.length > 0 && (
            <button
              aria-label="Qayta boshlash"
              onClick={() => popup({ k, list })}
            >
              <RotateCcw />
            </button>
          )}
        </div>
      </article>
    );
  }
  const mistakes =
    s?.ids.filter((v, i) => s.answers[i] !== map.get(v).correctIndex) || [];
  const percent = pct(right, n);
  const change = (k, v) => save({ ...d, prefs: { ...p, [k]: v } });
  return (
    <div className={p.dark ? "app dark" : "app"}>
      <main className={page}>
        {warn && (
          <p role="alert">Natijalar faqat sahifa ochiq turganda saqlanadi.</p>
        )}
        {page === "home" && (
          <>
            <header>
              <img width="42" src="/logo.svg" alt="" />
              <div className="grow">
                <strong>QuizGo</strong>
                <small>O‘rgan. Takrorla. Yodla.</small>
              </div>
              <button aria-label="Sozlamalar" onClick={() => popup("settings")}>
                <Settings />
              </button>
            </header>
            <div className="hero">
              <img src="/plant.svg" alt="" />
              <small>Bugun nimani o‘rganamiz?</small>
              <h1>{config.subject}</h1>
              <span>{data.length} ta savol</span>
              <div className="row">
                {pct(done, ids.length)}%<Bar n={pct(done, ids.length)} />
              </div>
            </div>
            <section className="stats">
              {["Ishlangan", "To‘g‘ri", "Xatolar"].map((t, i) => (
                <div key={t}>
                  <strong className={["", "green", "red"][i]}>
                    {[done, done - wrong.length, wrong.length][i]}
                  </strong>
                  <small>{t}</small>
                </div>
              ))}
            </section>
            <h2>Testlarni tanlang</h2>
            <div className="grid">
              {parts.map((g, i) =>
                card(
                  "" + i,
                  i + 1 + "-qism",
                  g.map((v) => v.id),
                  [BookOpen, Layers, Flag][i % 3],
                  i,
                  true,
                ),
              )}
            </div>
            <h2>Qo‘shimcha mashqlar</h2>
            <div className="grid extras">
              {modes.map(([k, t, I, l], i) => card(k, t, l, I, i, false))}
            </div>{" "}
            {partial(d.sessions.retry) && (
              <button
                className="primary"
                style={{ marginTop: 14 }}
                onClick={() => start("retry", [], true)}
              >
                Xatolar mashqini davom ettirish
              </button>
            )}
            <footer>Jami javoblar — {d.attempts}</footer>
          </>
        )}
        {page === "quiz" && (
          <>
            <header>
              <button aria-label="Chiqish" onClick={() => popup("exit")}>
                <ArrowLeft />
              </button>
              <strong>
                {index + 1} / {s.ids.length}
              </strong>
              {mark(id)}
            </header>
            <Bar n={pct(n, s.ids.length)} />
            <div className="row counters">
              <b className="green">✓ To‘g‘ri {right}</b>
              <b className="red">× Xato {n - right}</b>
            </div>
            <section className="question" key={index}>
              <b>{id}-savol</b>
              <h2>{q.question}</h2>
            </section>
            <div
              className={
                "answers " +
                (q.options.some((v) => v.length > 90) ? "long" : "")
              }
            >
              {s.orders[index].map((v, i) => {
                const Icon = icons[i],
                  correct = v === q.correctIndex,
                  chosen = answer === v;
                return (
                  <button
                    key={id + "-" + i}
                    className={
                      "option " +
                      (feedback
                        ? correct
                          ? "yes"
                          : chosen
                            ? "no"
                            : "dim"
                        : "")
                    }
                    disabled={feedback}
                    onClick={() => pick(v)}
                  >
                    <span>
                      {letters[i]}
                      <Icon size={13} fill="currentColor" />
                    </span>
                    <div className="grow">{q.options[v]}</div>
                    {feedback && (correct ? <Check /> : chosen ? <X /> : null)}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite" ref={panel}>
              {feedback && (
                <section className={"feedback " + (ok ? "green" : "red")}>
                  <strong>
                    {ok ? "✓ To‘g‘ri javob!" : "× Noto‘g‘ri javob"}
                  </strong>
                  {!ok && (
                    <p className="green">
                      To‘g‘ri javob — {q.options[q.correctIndex]}
                    </p>
                  )}
                  {!p.auto && (
                    <button className="primary" onClick={next}>
                      {n === s.ids.length ? "Natijalar" : "Keyingi savol"}
                      <ChevronRight />
                    </button>
                  )}
                </section>
              )}
            </div>
          </>
        )}
        {page === "result" && (
          <section>
            <Trophy
              size={54}
              color="#e69908"
              className={percent === 100 ? "win" : ""}
            />
            <h2>
              {percent === 100
                ? "Mukammal! Barcha savollarni to‘g‘ri topdingiz!"
                : percent >= 90
                  ? "Ajoyib natija! Juda yaxshi tayyorlangansiz!"
                  : percent >= 70
                    ? "Yaxshi natija! Yana ozgina mashq qiling."
                    : percent >= 50
                      ? "Yaxshi urinish! Xatolarni takrorlab chiqing."
                      : "Mashq qilishda davom eting. Siz albatta uddalaysiz!"}
            </h2>
            <div className="ring" style={{ "--value": percent + "%" }}>
              <strong>{percent}%</strong>
            </div>
            <p>
              {n} ta savoldan <b className="green">{right} ta to‘g‘ri</b> ·{" "}
              <b className="red">{n - right} ta xato</b>
            </p>
            <small>Eng yaxshi natija — {d.best[key]}%</small>
            {s.previousBest != null && (
              <small>Oldingi eng yaxshi natija — {s.previousBest}%</small>
            )}
            <button
              className="primary"
              disabled={!mistakes.length}
              onClick={() => start("retry", mistakes)}
            >
              Xatolar ustida ishlash ({mistakes.length})
            </button>
            <button
              onClick={() => {
                choose(0);
                go("review");
              }}
            >
              Javoblarni ko‘rish
            </button>
            <button onClick={() => start(key, s.ids)}>Qayta ishlash</button>
            {parts[+key + 1] && (
              <button
                onClick={() =>
                  start(
                    String(+key + 1),
                    parts[+key + 1].map((x) => x.id),
                    partial(d.sessions[+key + 1]),
                  )
                }
              >
                Keyingi qism
              </button>
            )}
            <button onClick={home}>Bosh sahifa</button>
          </section>
        )}
        {page === "review" && (
          <>
            <header>
              <button aria-label="Natijalar" onClick={() => go("result")}>
                <ArrowLeft />
              </button>
              <h2>Javoblar</h2>
            </header>
            <div className="row">
              {["Barchasi", "To‘g‘ri", "Xato"].map((v, i) => (
                <button
                  key={i}
                  className={filter === i ? "primary" : "grow"}
                  onClick={() => choose(i)}
                >
                  {v}
                </button>
              ))}
            </div>
            {s.ids.map((v, i) => {
              const item = map.get(v),
                a = s.answers[i],
                yes = a === item.correctIndex;
              return (
                (!filter || filter === (yes ? 1 : 2)) && (
                  <section key={v}>
                    <div className="row">
                      <b>{v}-savol</b>
                      {mark(v)}
                    </div>
                    <h3>{item.question}</h3>
                    <p className={yes ? "green" : "red"}>
                      {yes ? "✓" : "×"} Sizning javobingiz — {item.options[a]}
                    </p>
                    {!yes && (
                      <p className="green">
                        To‘g‘ri javob — {item.options[item.correctIndex]}
                      </p>
                    )}
                  </section>
                )
              );
            })}
            {((filter === 1 && !right) ||
              (filter === 2 && !mistakes.length)) && (
              <p>Bu bo‘limda javoblar yo‘q.</p>
            )}
          </>
        )}
        {modal && (
          <Modal close={() => popup("")}>
            {modal === "settings" ? (
              <>
                <div className="row">
                  <strong>Sozlamalar</strong>
                  <button aria-label="Yopish" onClick={() => popup("")}>
                    <X />
                  </button>
                </div>
                {Object.entries({
                  shuffle: "Javoblarni aralashtirish",
                  random: "Savollarni aralashtirish",
                  auto: "Avtomatik o‘tish",
                  sound: "Ovoz effektlari",
                  dark: "Tungi rejim",
                }).map(([k, t]) => (
                  <label key={k}>
                    {t}
                    <input
                      type="checkbox"
                      checked={p[k]}
                      onChange={() => change(k, !p[k])}
                    />
                  </label>
                ))}
                <label>
                  Javobni ko‘rsatish davomiyligi
                  <select
                    disabled={!p.auto}
                    value={p.delay}
                    onChange={(e) => change("delay", +e.target.value)}
                  >
                    {[1, 2, 3, 5].map((i) => (
                      <option key={i} value={i}>
                        {i} soniya
                      </option>
                    ))}
                  </select>
                </label>
                <small>Aralashtirish yangi mashqlarga qo‘llanadi.</small>
                <button className="red" onClick={() => popup("clear")}>
                  Natijalarni tozalash
                </button>
              </>
            ) : (
              <>
                <h2>
                  {modal === "exit"
                    ? "Testdan chiqmoqchimisiz?"
                    : modal === "clear"
                      ? "Barcha natijalar va saqlangan savollar o‘chirilsinmi?"
                      : "Qayta boshlaysizmi?"}
                </h2>
                <p>
                  {modal === "exit"
                    ? "Natijalaringiz saqlanadi. Keyinchalik shu joydan davom ettirishingiz mumkin."
                    : modal === "clear"
                      ? "Bu amalni bekor qilib bo‘lmaydi."
                      : "Ushbu mashq boshidan boshlanadi."}
                </p>
                <button className="primary" onClick={() => popup("")}>
                  {modal === "exit" ? "Davom etish" : "Bekor qilish"}
                </button>
                <button
                  className="red"
                  onClick={() => {
                    if (modal === "exit") home();
                    else if (modal === "clear") {
                      save({ ...empty(), prefs: p });
                      popup("");
                    } else start(modal.k, modal.list);
                  }}
                >
                  {modal === "exit"
                    ? "Chiqish"
                    : modal === "clear"
                      ? "Tozalash"
                      : "Qayta boshlash"}
                </button>
              </>
            )}
          </Modal>
        )}
      </main>
    </div>
  );
}
