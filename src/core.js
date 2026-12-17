export const config = { subject: "Tuproqshunoslik va dehqonchilik", size: 50, url: "/db.json" };
export const defaults = {
  shuffle: true,
  random: false,
  auto: true,
  delay: 2,
  sound: false,
  dark: false,
};
export function validate(data) {
  if (!Array.isArray(data) || !data.length) throw Error("Savollar topilmadi.");
  const seen = new Set(),
    bad = [];
  data.forEach((q, i) => {
    if (
      !Number.isInteger(q?.id) ||
      seen.has(q.id) ||
      typeof q.question !== "string" ||
      !q.question.trim() ||
      !Array.isArray(q.options) ||
      q.options.length !== 4 ||
      q.options.some((t) => typeof t !== "string" || !t.trim()) ||
      ![0, 1, 2, 3].includes(q.correctIndex)
    )
      bad.push(q?.id ?? "№" + (i + 1));
    seen.add(q?.id);
  });
  if (bad.length) throw Error("Xato savollar — " + bad.join(", "));
  return data;
}
export function groups(data) {
  return Array.from({ length: Math.ceil(data.length / config.size) }, (_, i) =>
    data.slice(i * config.size, (i + 1) * config.size),
  );
}
export function mix(list, on = true) {
  const a = [...list];
  if (on)
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
  return a;
}
export function create(ids, p) {
  return {
    ids: mix(ids, p.random),
    orders: ids.map(() => mix([0, 1, 2, 3], p.shuffle)),
    answers: [],
    updated: Date.now(),
  };
}
export const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
export const score = (s, map) =>
  s
    ? s.answers.filter((v, i) => map.get(s.ids[i]).correctIndex === v).length
    : 0;
export const empty = () => ({
  sessions: {},
  marks: [],
  latest: {},
  best: {},
  attempts: 0,
  prefs: { ...defaults },
});
export function submit(state, key, index, value, map) {
  const s = state.sessions[key];
  if (index !== s.answers.length || index >= s.ids.length) return state;
  const next = { ...s, answers: [...s.answers, value], updated: Date.now() };
  const best = { ...state.best };
  if (next.answers.length === s.ids.length)
    best[key] = Math.max(best[key] || 0, pct(score(next, map), s.ids.length));
  return {
    ...state,
    best,
    attempts: state.attempts + 1,
    latest: { ...state.latest, [s.ids[index]]: value },
    sessions: { ...state.sessions, [key]: next },
  };
}
