# SmartOR AI – Multi-Surgery CSP Scheduler

## 📖 Project Overview

**SmartOR AI** is a full-stack application that schedules **multiple surgeries simultaneously** using a true **Constraint Satisfaction Problem (CSP)** solver.

The user adds multiple patients, surgeries, doctors, and operating rooms via the UI. The CSP engine assigns every surgery to a `(Surgeon, Operating Room, Time Slot)` triple that satisfies all hard constraints and produces a conflict-free schedule.

### CSP Heuristics Applied

| Order | Heuristic | Purpose |
|-------|-----------|---------|
| 1 | **MRV** (Minimum Remaining Values) | Pick the surgery with the fewest feasible assignments first |
| 2 | **Degree Heuristic** | Break MRV ties by choosing the surgery involved in the most constraints |
| 3 | **LCV** (Least Constraining Value) | Order values so the chosen assignment eliminates the fewest options for other surgeries |
| 4 | **Forward Checking** | After each assignment, prune incompatible values from neighbouring domains |
| 5 | **Backtracking** | Depth-first search; backs up when a domain becomes empty |
| 6 | **AC-3** *(optional)* | Full arc-consistency preprocessing before search begins |

---

## 🏗️ Architecture

```
AiProject/
├─ Frontend/               # React + Vite (http://localhost:5173)
│   └─ src/
│       ├─ pages/Scheduler/SchedulerPage.jsx   ← Multi-surgery UI (main change)
│       ├─ components/scheduler/
│       │   ├─ SchedulerFormSection.jsx         ← Patient / surgery staging form
│       │   └─ SchedulerResultPanel.jsx         ← Renders all scheduled surgeries
│       ├─ constants/schedulerOptions.js        ← Form defaults + algorithm list
│       └─ services/scheduleService.js          ← API wrapper
│
├─ Backend/                # Express (http://localhost:5000)
│   └─ src/
│       ├─ algorithms/
│       │   ├─ problemBuilder.js    ← Builds CSP from payload (dynamic, not static)
│       │   ├─ schedulerEngine.js   ← Orchestrates the full CSP pipeline
│       │   ├─ backtracking.js      ← Recursive search + heuristic dispatch
│       │   ├─ mrv.js               ← Minimum Remaining Values
│       │   ├─ degreeHeuristic.js   ← Degree tie-breaker
│       │   ├─ lcv.js               ← Least Constraining Value ordering
│       │   ├─ forwardChecking.js   ← Domain pruning after assignment
│       │   ├─ ac3.js               ← Arc-Consistency 3
│       │   └─ constraints.js       ← All hard-constraint functions
│       ├─ services/scheduleService.js  ← Returns ALL scheduled surgeries
│       ├─ validators/inputValidator.js ← Accepts multi-surgery payload
│       └─ data/                    ← Seed data (fallback doctors/rooms)
│
└─ README.md
```

---

## ⚙️ How the CSP Solver Works (end-to-end)

### 1. User Input
The UI collects:
- **Multiple surgeries** (patient name, surgery type, duration, priority, equipment, preferred date/time, optional surgeon/room preference)
- **Custom doctors** (name, specialization, working hours) — these **add to** the seed doctors, they don't replace them
- **Custom rooms** (room number, equipment list) — same additive approach
- **Algorithm** selection (global, applies to all surgeries)

### 2. Payload Sent to Backend
```json
{
  "doctors":   [{ "id": "doc-1001", "name": "Dr. Aris Thorne", "specialization": "General Surgery", "availability": true, "workingHours": { "start": "07:00", "end": "15:00" } }],
  "rooms":     [{ "id": "room-4001", "roomNumber": "OR-01", "equipment": ["Heart Monitor", "Anesthesia Machine"], "availability": true, "workingHours": { "start": "07:00", "end": "19:00" } }],
  "patients":  [{ "id": "p1", "name": "Jane Doe", "age": 45 }],
  "surgeries": [
    { "patientId": "p1", "patientName": "Jane Doe", "surgeryType": "Laparoscopic Appendectomy", "estimatedDuration": 90, "priority": "Urgent", "equipment": ["Heart Monitor", "Anesthesia Machine"], "preferredDate": "2026-08-01", "preferredTime": "09:00" }
  ],
  "algorithm": "mrv"
}
```

### 3. Problem Construction (`problemBuilder.js`)
- Creates one **CSP variable** per surgery request.
- For each variable builds a **domain** = cross-product of feasible `(doctor, room, timeSlot)` triples that pass all hard constraints against already-booked schedules.
- Builds a **constraint graph**: an edge between two variables means at least one pair of their domain values would conflict (shared surgeon, room, or equipment at the same time).
- **Priority-sorts** variables so Emergency surgeries are tackled first (better MRV starting point).

### 4. Search (`backtracking.js`)
```
While unassigned variables remain:
  1. Select variable  → MRV (smallest domain), tie → Degree (most edges)
  2. Order values     → LCV (fewest removals from neighbour domains)
  3. Assign value     → if compatible with current assignment
  4. Propagate        → Forward Checking prunes neighbour domains
  5. If domain empty  → Backtrack
  6. Recurse
```

### 5. Validation (`constraints.js → validateCompleteAssignment`)
After a complete assignment every pair of scheduled surgeries is re-checked:
- No shared surgeon at the same time
- No shared room at the same time
- No shared equipment at the same time
- All hard constraints satisfied individually

### 6. Response
```json
{
  "schedules": [
    { "patient": {...}, "surgeon": {...}, "room": {...}, "timeSlot": {...}, "equipment": [...], "notes": [...] },
    { "patient": {...}, "surgeon": {...}, "room": {...}, "timeSlot": {...}, "equipment": [...], "notes": [...] }
  ],
  "statistics": {
    "algorithmUsed": "mrv",
    "executionTime": 12.4,
    "nodesExplored": 47,
    "backtracks": 3,
    ...
  }
}
```

---

## ❓ FAQ

### What patient information do I need to enter?
Only what is needed by the CSP solver:
| Field | Required? | Notes |
|-------|-----------|-------|
| Full Name | Yes | Any name, e.g. `Jane Doe` or `Patient-001` |
| Patient ID | Yes | Any unique string, e.g. `PX-001` |
| Age | Yes | Used for logging only, not a constraint |
| Medical Condition | Yes | Free text |
| Surgery Type | Yes | Drives the catalog lookup for specialization / equipment |
| Duration (minutes) | Yes | Used to fit the surgery into a valid time slot |
| Priority | Yes | `Routine / Urgent / Emergency` |
| Preferred Date | Yes | Used to determine which date to schedule on |
| Preferred Time | Yes | Soft preference; CSP may pick a nearby slot |
| Surgeon (optional) | No | Leave blank = CSP picks the best available surgeon |
| Room (optional) | No | Leave blank = CSP picks the best available room |
| Equipment | Yes | Must match what the surgery type requires |

### Do I need to add doctors and rooms manually?
**No.** The seed data (`Backend/src/data/doctors.js` and `operatingRooms.js`) is automatically loaded and used. The "Additional Doctors" and "Additional Rooms" sections let you *add more* on top of the seed data.

### How do I schedule multiple surgeries?
1. Fill in the patient/surgery form.
2. Click **"Add to Surgery List"** — the surgery is staged.
3. Repeat for every surgery.
4. Click **"Generate AI Schedule"** — all staged surgeries are sent together.

### What is the difference between the algorithms?
| Algorithm | When to use |
|-----------|-------------|
| MRV | Best general-purpose choice; fast for most datasets |
| Backtracking | Pure depth-first without heuristics; correct but slower |
| Forward Checking | Good for densely-constrained problems |
| Constraint Propagation | Most thorough; uses AC-3 + forward checking + LCV |

---

## 🚀 Getting Started

```bash
# 1. Install dependencies
cd Backend  && npm install
cd ../Frontend && npm install

# 2. Configure environment (copy .env.example or create .env)
# Backend/.env
PORT=5000
CORS_ORIGIN=http://localhost:5173

# Frontend/.env
VITE_API_BASE_URL=http://localhost:5000/api

# 3. Start backend
cd Backend && npm start        # http://localhost:5000

# 4. Start frontend
cd Frontend && npm run dev     # http://localhost:5173
```

Open the scheduler at `http://localhost:5173/schedule`, add at least one surgery, then click **Generate AI Schedule**.

---

## 📂 Key Files Reference

| File | Role |
|------|------|
| `Backend/src/algorithms/problemBuilder.js` | Converts payload into CSP problem (variables, domains, graph) |
| `Backend/src/algorithms/schedulerEngine.js` | Entry point: builds problem → runs search → validates → returns schedule |
| `Backend/src/algorithms/backtracking.js` | Recursive search dispatching MRV, Degree, LCV, Forward Checking |
| `Backend/src/algorithms/constraints.js` | All 11 hard-constraint functions + conflict detection |
| `Backend/src/validators/inputValidator.js` | Validates both multi-surgery and legacy single-surgery payloads |
| `Backend/src/services/scheduleService.js` | Calls engine, stores and returns **all** scheduled surgeries |
| `Frontend/src/pages/Scheduler/SchedulerPage.jsx` | Multi-surgery UI: doctor list, room list, surgery list, generate button |
| `Frontend/src/components/scheduler/SchedulerResultPanel.jsx` | Renders one result card per scheduled surgery |

---

*Happy scheduling!*
