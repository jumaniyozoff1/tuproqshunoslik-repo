# QuizGo • Tuproqshunoslik va dehqonchilik

## Ishga tushirish

Node.js 22 yoki 24 va npm o‘rnatilgan kompyuterda QuizGo papkasini VS Code orqali oching. Terminalda ketma-ket bajaring.

```bash
npm ci
npm run dev
```

Terminaldagi Local havolani oching. Telefon va kompyuter bitta Wi-Fi tarmog‘ida bo‘lsa, npm run dev -- --host orqali Network manzilini telefonda ochish mumkin. HTML faylni bevosita ochish o‘rniga HTTP serverdan foydalaning.

## Test va tarqatish

- npm test asosiy hisoblash va guruhlash funksiyalarini tekshiradi.
- npm run build tayyor saytni dist ichiga yig‘adi.
- npm run preview tayyor saytni lokal ko‘rsatadi.
- Vercel’da loyiha papkasini import qiling. Vite, npm run build va dist ni tanlang. Netlify uchun ham shu parametrlar mos. Tayyor dist papkasini statik hostingga ham joylash mumkin.

## Moslash

public/db.json ichida JSON massiv saqlanadi. Har bir elementda takrorlanmas sonli id, question matni, options ichida to‘rtta matn va 0 dan 3 gacha correctIndex kerak. Birinchi javob indeksi 0. 114-savol manba izohiga ko‘ra kosmik omillar haqida aniqlashtirildi. Asl baza original/source.json faylida. Javoblar brauzerga yuklanadi, loyiha mustaqil mashq uchun mo‘ljallangan.

src/core.js ichidagi config.subject fan nomi, config.size qismdagi savollar soni. Sahifa nomi index.html ichida. defaults.delay boshlang‘ich kutish vaqti. Sozlamalarda 1, 2, 3 yoki 5 soniya tanlanadi. Qo‘lda o‘tish ham mavjud. O‘zgartirishlardan keyin qayta build qiling.

Natijalar, xatolar, belgilangan savollar va sozlamalar shu brauzerning localStorage xotirasida saqlanadi. Baza yoki guruh hajmi o‘zgarsa alohida saqlash kaliti ochiladi. Boshqa qurilmaga sinxronlash yo‘q. Har bir rejimning oxirgi seansi saqlanadi. Xatolar to‘plami oxirgi javoblardan hisoblanadi.

1–4 yoki A–D bilan javob tanlang. Escape bilan chiqish oynasini oching. Qo‘lda o‘tish rejimida Enter keyingi savolni ochadi.
