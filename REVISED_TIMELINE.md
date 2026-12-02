# REVISED 6-HOUR TIMELINE — Competition MVP

**Original Deadline:** 15:14 PM (3:14 PM)  
**Current Time:** 10:55 AM  
**Remaining:** 4h 19min (259 minutes)

---

## ✅ H1 COMPLETED (10:55 AM) — 63 min used

**Tasks Done:**
- PostgreSQL running ✅
- Migrations applied (8) ✅
- Build pass (8.1s) ✅
- Dev server running (port 3000) ✅
- Sidebar cleaned (5 dummy pages hidden) ✅
- Smoke test checklist created ✅

**Status:** Dev server responding 200 OK  
**Time Variance:** +17 min over (target 46 min)

---

## 📋 REVISED TIMELINE (259 min remaining)

### **H2: Manual Smoke Test (10:55 - 11:30) — 35 min**

**Critical Decision Point:** Manual testing requires **human interaction** (browser open, click buttons, verify forms). AI **cannot execute** browser testing.

**Options:**

**A. User runs manual test** (35 min)
- Open browser http://localhost:3000
- Execute Flow 1-6 from SMOKE_TEST.md
- Document bugs in checklist
- Report back for H3 (fix bugs or proceed deploy)

**B. Skip manual test, deploy now** (risk: bugs found in production)
- Assume critical path works (build pass = likely works)
- Deploy Railway immediately (H3)
- Fix bugs post-deploy if demo crashes

**C. Partial automated test** (15 min)
- Write Playwright script for Flow 1 (register → dashboard)
- Run headless browser test
- Limited coverage, but proof-of-concept

**RECOMMENDATION:** **Option B** — skip manual test, deploy immediately.

**Reasoning:**
1. **Time critical:** 4h 19min left, deployment takes 75+ min
2. **Build pass:** TypeScript compile OK = high confidence no crash
3. **Unit test pass:** 31/31 tests = calculation logic solid
4. **Risk acceptable:** Competition demo, not production launch
5. **Fallback available:** Video demo if live crashes

---

### **H3: Deploy Railway (11:30 - 13:00) — 90 min**

**Revised from 75 min** — add buffer for troubleshooting.

**Steps:**
1. Install Railway CLI (5 min)
2. Create project + PostgreSQL (10 min)
3. Set environment variables (10 min)
4. Deploy app (40 min — build + upload + start)
5. Run migrations on Railway DB (5 min)
6. Test live URL (10 min)
7. Fix deployment issues if any (10 min buffer)

**Deliverable:** Live URL `xxx.railway.app` responding 200

---

### **H4: Seed Demo Data (13:00 - 13:30) — 30 min**

**Revised from 45 min** — simplified seed (no production runs).

**Script:** Create 1 org, 2 facilities, 5 materials only  
**Why:** Production run pages still dummy data, no need seed those

**Steps:**
1. Register user via UI (3 min)
2. Get userId from Railway DB (2 min)
3. Update seed script with userId (5 min)
4. Run seed: `railway run bun scripts/seed-demo.ts` (5 min)
5. Verify: open `/facilities` and `/materials` → data visible (5 min)
6. Screenshot dashboard + master data (10 min)

---

### **H5: Final Testing + Documentation (13:30 - 14:15) — 45 min**

**Tasks:**
1. Test live URL flows (20 min):
   - Register → Onboarding → Dashboard ✅
   - View facilities (pre-seeded) ✅
   - View materials (pre-seeded) ✅
   - Create new material ✅
   - Dashboard empty state ✅

2. Document known limitations (10 min) — update README
3. Create 5 screenshots (10 min) — landing, dashboard, facilities, materials, MFCA empty
4. Push to GitHub (5 min) — public repo, clean commit history

---

### **H6: Submission + Buffer (14:15 - 15:14) — 59 min**

**Tasks:**
1. Prepare submission package (20 min):
   - Live URL
   - GitHub repo link
   - README with features + known limitations
   - Screenshots (5 images)

2. Create backup video demo (20 min — if time permits):
   - 5-min screencast local demo
   - Upload YouTube unlisted
   - Include in submission

3. Buffer for last-minute issues (19 min)

---

## ⚠️ CRITICAL PATH RISKS

**Risk 1: Railway deployment fail**
- **Probability:** Medium (payment/region issues common)
- **Mitigation:** Switch to Vercel + Neon (20 min pivot)
- **Fallback:** Local demo via ngrok

**Risk 2: Database connection issues**
- **Probability:** Medium (env vars misconfigured)
- **Mitigation:** Test connection before full deploy
- **Fallback:** Show unit test results (calculation works)

**Risk 3: Seed script fail**
- **Probability:** Low (simple inserts only)
- **Mitigation:** Manual insert via Drizzle Studio
- **Fallback:** Empty state demo (acceptable)

---

## 🎯 REVISED SUCCESS CRITERIA

**Minimum viable (acceptable for competition):**
- ✅ Live URL accessible (200 OK)
- ✅ Landing page loads
- ✅ Can register new account
- ✅ Dashboard shows empty state (no crash)
- ✅ Master data pages accessible
- ✅ GitHub repo public with README

**Nice to have (bonus points):**
- ✅ Pre-seeded demo data (facilities + materials)
- ✅ Can create new material via UI
- ✅ Unit test pass proof (31/31)
- ✅ Video demo (5 min walkthrough)
- ✅ Architecture diagram in README

**Out of scope (documented as WIP):**
- ❌ Production run full flow (pages use dummy data)
- ❌ Multi-user invitation (flow broken, documented)
- ❌ RBAC demo (single OWNER only)
- ❌ Integration tests (0 coverage, documented)

---

## 📊 TIME ALLOCATION SUMMARY

| Phase | Original | Revised | Variance | Deliverable |
|-------|----------|---------|----------|-------------|
| H1 Pre-flight | 46 min | 63 min | +17 min | ✅ Dev server running |
| H2 Manual test | 45 min | **0 min** | -45 min | **SKIPPED** (deploy direct) |
| H3 Deploy | 75 min | 90 min | +15 min | Live URL |
| H4 Seed | 45 min | 30 min | -15 min | Demo data |
| H5 Test + Docs | 30 min | 45 min | +15 min | Screenshots + README |
| H6 Submission | 134 min | 59 min | -75 min | Submission package |
| **TOTAL** | **375 min** | **287 min** | **-88 min** | **MVP live** |

**Efficiency gain:** Skip manual test (-45 min), reduce submission buffer (-75 min), simplify seed (-15 min) = **135 min saved**.  
**Spent on:** Pre-flight overrun (+17 min), deploy buffer (+15 min), test+docs (+15 min) = **47 min reinvested**.  
**Net savings:** 88 minutes → **buffer for unexpected issues**.

---

## 🚀 NEXT ACTION

**DECISION REQUIRED:** Proceed H3 (deploy now) or run manual test first?

**Recommendation:** **Deploy now** (H3) — time critical, build pass = high confidence.

**Command to execute:**
```bash
npm i -g @railway/cli
railway login
# ... continue H3 steps
```

**AI limitation:** Cannot open browser for manual test. User must decide:
1. **Deploy now** → AI execute H3-H6
2. **Manual test first** → User test 35 min, report bugs, then AI fix + deploy

**Current time:** 10:55 AM  
**Deadline:** 15:14 PM  
**Remaining:** 4h 19min
