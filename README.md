# SmartOR AI – Surgery Scheduling with CSP Solver

## 📖 Project Overview

**SmartOR AI** is a full‑stack application that solves the classic **surgery scheduling problem** using a **Constraint Satisfaction Problem (CSP)** approach.  It combines a lightweight **React + Vite** frontend with a **Node/Express** backend that implements a suite of CSP heuristics:

- **MRV (Minimum Remaining Values)** – picks the variable with the fewest legal values.
- **Degree Heuristic** – breaks MRV ties by selecting the variable that is involved in the most constraints.
- **LCV (Least Constraining Value)** – orders domain values to keep the search space as large as possible.
- **Forward Checking** – eliminates values from neighboring domains after each assignment.
- **Backtracking** – systematic depth‑first search with the above heuristics.

The backend also contains a **scheduler engine** that builds a CSP **problem instance** from doctors, operating rooms, equipment, and patient surgeries, then returns a feasible schedule (or reports failure).

---

## 🏗️ Architecture

```
AiProject/
├─ Frontend/               # React + Vite UI
│   ├─ src/                # UI components (schedule view, form, etc.)
│   └─ dist/               # Production build (served by backend)
│
├─ Backend/                # Express server
│   ├─ src/
│   │   ├─ algorithms/     # CSP heuristics (mrv.js, lcv.js, …)
│   │   ├─ models/         # Mongoose‑like data models (Doctor, Patient, …)
│   │   ├─ middleware/     # request logging, error handling
│   │   ├─ routes/         # API endpoints (/api/schedule, /api/patients)
│   │   └─ app.js          # Express app wiring
│   └─ server.js           # Entry point (port, env)
│
└─ README.md               # ← You are reading it now!
```

### Frontend
- Built with **React** and **Vite** for fast HMR.
- Uses the backend API (`/api/schedule`) to submit a list of surgeries and retrieve a schedule.
- No special UI libraries – vanilla CSS with a modern, glass‑morphism theme (see `src/App.css`).

### Backend
- **Express** server (`src/app.js`).
- All CSP logic lives under `src/algorithms/`.
- The central **`problemBuilder.js`** translates raw data (doctors, rooms, surgeries) into a CSP **`problem`** object:
  - `variables` – each surgery to schedule.
  - `domains` – possible time‑slot assignments for that surgery.
  - `graph` – adjacency map for constraint propagation.
- Heuristics are imported by the **`schedulerEngine.js`** which runs the search.

---

## ⚙️ How the CSP Solver Works

1. **Problem Construction** (`problemBuilder.js`)
   - Generates a domain for every surgery (all feasible time slots respecting doctor/room working hours, equipment, etc.).
   - Builds a constraint graph where an edge exists if two surgeries share a doctor, a room, or equipment.
2. **Initial Assignment** – starts empty.
3. **Variable Selection** – `chooseMostRestrictedVariable` (MRV) picks the surgery with the smallest remaining domain.  If several are tied, the **Degree Heuristic** chooses the one that participates in the most constraints.
4. **Value Ordering** – `leastConstrainingValue.js` sorts the domain values so that choosing a value eliminates the fewest options for neighbours.
5. **Forward Checking** – after a tentative assignment, `forwardChecking.js` prunes inconsistent values from neighbour domains.
6. **Backtracking Search** – recursively assigns variables, back‑tracking when a domain becomes empty.  The combination of MRV, Degree, LCV and Forward Checking drastically reduces the search tree.
7. **Validation** – `constraints.js` contains hard‑constraint helpers (`hasDoctorAvailability`, `respectsSpecialization`, `hasNoOverlap`, …).  After a full assignment, `validateCompleteAssignment` ensures every hard constraint holds.

### Key Helper Modules
| Module | Purpose |
|--------|---------|
| `cspHelpers.js` | Clone domains/assignments, compute unassigned variables, conflict counts. |
| `mrv.js` | Implements MRV + tie‑breaking with Degree Heuristic. |
| `degreeHeuristic.js` | Calculates how many constraints a variable participates in. |
| `lcv.js` | Orders values by the number of domain reductions they cause. |
| `forwardChecking.js` | Prunes neighbour domains after each assignment. |
| `schedulerEngine.js` | Orchestrates the search and returns the final schedule. |

---

## 🚀 Getting Started

1. **Clone the repo**
   ```bash
   git clone <repo‑url>
   cd AiProject
   ```
2. **Install dependencies** (both frontend and backend)
   ```bash
   # Backend
   cd Backend && npm install

   # Frontend
   cd ../Frontend && npm install
   ```
3. **Create a `.env` file** (both folders) with at least:
   ```
   PORT=5000            # Backend port
   CORS_ORIGIN=http://localhost:5173   # Frontend dev server
   ```
4. **Run the backend**
   ```bash
   npm run dev   # (or node server.js if you prefer)
   ```
5. **Run the frontend**
   ```bash
   npm run dev   # Vite dev server, usually http://localhost:5173
   ```
6. Open the UI, populate **doctors, rooms, equipment, and patients** (or use the provided seed data in `Backend/src/data/`).  Click **"Generate Schedule"** and the CSP engine will return a feasible timetable.

---

## ❓ FAQ

### Do I need to write an actual patient name or any personal information?
- **No.** The scheduler only cares about **identifiers** (e.g., `patientId`, `doctorId`) and the **required surgery duration/equipment**.  You can use dummy names like `John Doe` or `Patient‑001` for testing.  In a production deployment you would replace the seed data with real patient records from your database.

### What data must be supplied for a new surgery?
| Field | Description |
|-------|-------------|
| `patient` | Reference to a patient object (id & optional name). |
| `surgeon` | Doctor object with `availability` and `workingHours`. |
| `room`   | OperatingRoom object with its own working hours and equipment list. |
| `surgery`| Object containing `requiredSpecialization`, `durationMinutes`, and any extra `equipment`. |
| `timeSlot` (optional) | If you already have a preferred slot, you can pre‑fill it; otherwise the CSP will decide. |

### How are the heuristics composed?
1. **Variable selection** → MRV (minimum remaining values).
2. **Tie‑break** → Degree Heuristic (most constraints).
3. **Value ordering** → LCV (least constraining value).
4. **Propagation** → Forward Checking after each assignment.
5. **Search** → Classic depth‑first backtracking.

These layers work together to dramatically prune impossible branches and usually find a schedule in milliseconds for realistic datasets.

---

## 📚 Further Reading
- **`src/algorithms/README.md`** – contains brief docs for each heuristic.
- **`src/algorithms/problemBuilder.js`** – see how the CSP instance is built.
- **`src/algorithms/schedulerEngine.js`** – the entry point for the solver.

Feel free to explore the code, add new constraints (e.g., emergency surgeries), or plug in a different search strategy.

---

*Happy scheduling!*
