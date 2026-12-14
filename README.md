# 🌿 GREENROOM — Оффисын ургамал, цэцгийн дэлгүүр

**SWE334 · Full-stack веб бүтээгдэхүүн · Бие даалтын төсөл**

GREENROOM нь оффис болон гэрийн орчинд тохирох ургамлыг нэг дороос хайж, сонгож, захиалах боломжтой цахим дэлгүүр юм. Ургамлын мэдээлэл, арчилгааны зөвлөгөө, интерактив тавиур, захиалга болон дэлгүүрийн удирдлагыг нэг системд нэгтгэнэ.

- [Vercel дээрх сайтын хаяг](https://swe-334-plant-store.vercel.app/)
- [Хамгаалалт-2 — QPay хувилбарын эх код](https://github.com/B23FA1882/SWE334_PlantStore/tree/feat/qpay-only-greenroom)
- [Шинэчилсэн дэлгэрэнгүй README](https://github.com/B23FA1882/SWE334_PlantStore/blob/feat/qpay-only-greenroom/SWE334_Project_B23FA1882/README.md)

> **Хувилбарын мэдээлэл:** `main` нь өмнөх Stripe туршилтын хувилбар. Botxon + QPay болон Хамгаалалт-2-ын нэмэлт хөгжүүлэлт `feat/qpay-only-greenroom` салбарт байна. Энэ README нэмэгдсэнээр шинэ төлбөрийн код production-д автоматаар нэгтгэгдэхгүй.

## Төслийн зорилго

- Ургамлын сонголт, мэдээлэл авах, захиалах үйл явцыг хялбарчлах.
- Бүтээгдэхүүн, захиалга, төлбөр, хэрэглэгчийн мэдээллийг нэгдсэн системээр удирдах.
- React болон Supabase ашиглан аюулгүй, responsive full-stack бүтээгдэхүүн хөгжүүлэх.

## Гол боломжууд — Хамгаалалт-2 хувилбар

| Хэрэглэгч | Боломж |
| --- | --- |
| Зочин | Ургамлын интерактив тавиур, каталог, нэр, ангилал, үнэ, огнооны шүүлтүүр, эрэмбэлэлт, хуудаслалт |
| Бүртгэлтэй хэрэглэгч | Бүртгэл, нэвтрэлт, нууц үг сэргээх, сагс, захиалга, QPay QR төлбөр, захиалгын түүх |
| Админ | Бүтээгдэхүүний CRUD, зураг оруулах, захиалга болон хүргэлтийн удирдлага, хэрэглэгч, төлбөр, статистикийн график |

## Ашигласан технологи

| Технологи | Зориулалт |
| --- | --- |
| React, JavaScript, Vite | Frontend, компонент, state, routing |
| Tailwind CSS, Motion | Responsive дизайн, хөдөлгөөнт тавиур |
| Supabase Auth | Бүртгэл, нэвтрэлт, хэрэглэгчийн эрх |
| PostgreSQL, RLS | Өгөгдөл, хүснэгтийн холбоо, хандалтын хамгаалалт |
| Supabase Storage | Бүтээгдэхүүний зураг |
| Supabase Edge Functions | Серверийн үйлдэл, төлбөрийн баталгаажуулалт |
| Botxon + QPay | Шинэ хувилбарын QR нэхэмжлэх, төлбөр шалгах |
| GitHub, Vercel | Хувилбарын удирдлага, байршуулалт |

## Local орчинд ажиллуулах (Windows PowerShell)

Node.js болон Git суулгасан байх шаардлагатай. Шинэ QPay хувилбарыг татах:

```powershell
git clone --branch feat/qpay-only-greenroom https://github.com/B23FA1882/SWE334_PlantStore.git
cd SWE334_PlantStore/SWE334_Project_B23FA1882
npm install
Copy-Item .env.example .env.local
```

`.env.local` файлд өөрийн Supabase төслийн URL болон publishable key-г тохируулна.

```env
VITE_SUPABASE_URL=https://yourproject.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

```powershell
npm run dev
```

[http://localhost:5173](http://localhost:5173) хаягаар нээнэ. Бодит өгөгдлийн сан, Auth болон төлбөр ашиглахын тулд дэлгэрэнгүй README-д заасан SQL, Storage, Edge Function болон серверийн нууц тохиргоог гүйцэтгэнэ.

## Өгөгдлийн сан ба архитектур

Хамгаалалт-2 хувилбар нь 8 үндсэн хүснэгт болон QPay нэхэмжлэхийн нэмэлт хүснэгттэй: `profiles`, `categories`, `products`, `tags`, `product_tags`, `orders`, `order_items`, `payments`, `qpay_invoices`.

Primary key, foreign key, 1:N болон N:M холбоо, RLS ашиглана. Төлбөрийн дүн болон төлөвийг сервер баталгаажуулж, хүргэлтийн төлөвийг тусад нь удирдана.

- [ERD — шинэ хувилбар](https://github.com/B23FA1882/SWE334_PlantStore/blob/feat/qpay-only-greenroom/SWE334_Project_B23FA1882/docs/ERD.md)
- [Wireframe, хэрэглэгчийн урсгал](SWE334_Project_B23FA1882/docs/WIREFRAME.md)
- [Тохиргооны дэлгэрэнгүй заавар](https://github.com/B23FA1882/SWE334_PlantStore/blob/feat/qpay-only-greenroom/SWE334_Project_B23FA1882/README.md)

## QPay төлбөрийн урсгал

React → Supabase Edge Function → Botxon Gateway → QPay QR → банкны апп → webhook эсвэл серверийн төлбөр шалгалт → PostgreSQL.

Админд зориулсан 1,000₮-ийн туршилтын захиалга нь үндсэн борлуулалтын орлогоос тусдаа. Банкны апп дээр зөвшөөрвөл бодит мөнгө шилжиж болзошгүй. Webhook, төлбөрийн баталгаажуулалт болон production байршуулалтыг эцсийн хамгаалалтаас өмнө бүрэн шалгана.

**Аюулгүй байдал:** Botxon API key, webhook secret болон Supabase service_role түлхүүрийг frontend, GitHub эсвэл нийтэд харагдах README-д байрлуулахгүй. Зөвхөн серверийн Secrets ашиглана. Туршилтын нэвтрэх мэдээллийг багшид тусад нь өгнө.

## Vercel байршуулалт

- Root Directory: `SWE334_Project_B23FA1882`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment Variables: Supabase URL, publishable key

## Хамгаалалт-2

Шинэчилсэн код, ERD, wireframe, төлбөрийн туршилтын заавар болон хүлээлгэн өгөх checklist-ийг [дэлгэрэнгүй README](https://github.com/B23FA1882/SWE334_PlantStore/blob/feat/qpay-only-greenroom/SWE334_Project_B23FA1882/README.md)-ээс харна уу.

**Оюутны код:** B23FA1882 · **Хичээл:** SWE334 · 2026

Дизайны санаа: 21st.dev-ийн интерактив тавиурын загвар; ургамлын SVG дүрслэл болон агуулгыг төслийн сэдэвт тохируулсан.
