# Finance Web — หน้าบ้าน

เว็บแอป mobile-first สำหรับระบบรายรับ-รายจ่าย & ผ่อนจ่าย
**React 18 + TypeScript + Vite** · ต่อกับ `finance-api`

## เริ่มใช้งาน

ต้องรัน backend (`finance-api`) ที่ `http://localhost:4000` ก่อน จากนั้น:

```bash
npm install
npm run dev        # เปิด http://localhost:5173
```

ตอน dev มี proxy `/api -> localhost:4000` ให้แล้ว (ดู `vite.config.ts`) จึงไม่ติด CORS
ถ้า backend อยู่คนละที่ ตั้งค่าใน `.env`:

```
VITE_API_URL=https://api.example.com/api/v1
```

build สำหรับ production:
```bash
npm run build      # ออกไฟล์ที่ dist/
npm run preview    # ลองรันไฟล์ที่ build แล้ว
```

## หน้าจอที่มี

| เส้นทาง | หน้า |
|---|---|
| `/` | หน้าหลัก — ยอดคงเหลือเดือนนี้, รายรับ/จ่าย, งวดผ่อนใกล้ครบ, รายการล่าสุด |
| `/transactions` | รายการทั้งหมด |
| `/add` | บันทึกรายรับ-รายจ่าย (เลือกหมวด, ช่องทาง, วันที่, หมายเหตุ) |
| `/installments` | แผนผ่อน จัดกลุ่มตามแหล่ง + ยอดต่อเดือน |
| `/installments/new` | สร้างแผนผ่อนใหม่ |
| `/installments/:id` | ตารางงวด, จ่ายงวด (สร้างรายจ่ายอัตโนมัติ), แชร์ให้ดู |
| `/subscriptions` | ค่าใช้จ่ายประจำ + ยอดรวมต่อเดือน + เพิ่มรายการ |

หน้าเข้าสู่ระบบจะแสดงเองถ้ายังไม่ล็อกอิน (สมัครแล้วระบบจะแจกหมวดหมู่เริ่มต้นให้)

## โครงสร้าง

```
src/
  api/client.ts        fetch wrapper + จัดการ token + auto refresh
  auth/AuthContext.tsx  login / register / me
  components/          Icon (SVG inline), BottomNav
  lib/                 format (เงิน/วันที่ไทย), useFetch
  pages/              แต่ละหน้าจอ
  index.css           design tokens + คอมโพเนนต์ (รองรับโหมดมืด)
  App.tsx             router + auth gate
```

## ดีไซน์
- โทนสี: เขียว=รายรับ, แดง=รายจ่าย, เหลือง=ใกล้ครบกำหนด, indigo=ปุ่มหลัก
- ฟอนต์ IBM Plex Sans Thai (ตัวเลขแบบ tabular อ่านยอดเงินง่าย)
- รองรับโหมดมืดอัตโนมัติตามเครื่อง, โฟกัสคีย์บอร์ด, และ reduced-motion

## ต่อยอด
- หน้าแนบสลิป + OCR (รอ backend endpoint `/slips/scan`)
- ลงทะเบียน Web Push (มี endpoint `/push/*` ใน backend แล้ว)
- หน้า "แผนที่ถูกแชร์มา" (`GET /shared/installment-plans`)
