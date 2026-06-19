# Antique Beats — Vintage Virtual Drum Kit

"Antique Beats" is a premium, virtual drum kit web application wrapped in an elegant, Victorian-era instrument studio. Play 26 custom-synthesized historical percussion cylinders, record sequences, and climb the global rankings.

---

## 🎻 Architectural & Design Theme

The system captures the luxury of 19th-century craftsmanship:
- **Aesthetic Elements**: Polished mahogany boards, custom gold filigrees, and visual grid osciloscopes.
- **Palette**: Deep Black (`#0D0D0D`), Antique Gold (`#D4AF37`), and Ivory White (`#F8F5E9`).
- **Typography**: Google Fonts **Cinzel** (serif headers) & **Lora** (premium UI body text).

---

## 🎹 Keyboard Resonator Map

Every key from `A` to `Z` corresponds to a physical percussion synthesis routine:

- `A` → Kick Drum
- `B` → Snare Drum
- `C` → Closed Hi-Hat
- `D` → Open Hi-Hat
- `E` → Crash Cymbal
- `F` → Ride Cymbal
- `G` → Floor Tom
- `H` → Mid Tom
- `I` → High Tom
- `J` → Clap
- `K` → Rim Shot
- `L` → Cowbell
- `M` → Tambourine
- `N` → Shaker
- `O` → Conga
- `P` → Bongo
- `Q` → Electronic Kick
- `R` → Electronic Snare
- `S` → Synth Clap
- `T` → Percussion Hit
- `U` → Reverse Cymbal
- `V` → Vinyl Scratch
- `W` → Wood Block
- `X` → Triangle
- `Y` → Chime
- `Z` → Bell

---

## 🛠️ Installation & Local Setup

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org) (v18+ recommended) installed.

### 2. Install Dependencies
Clone the repository, enter the directory, and run:
```bash
npm install
```

### 3. Environment Variables
Duplicate `.env.example` to `.env.local` and insert your credentials:
```bash
cp .env.example .env.local
```
Configure:
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase API endpoint.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase public API client key.

### 4. Run Development Server
```bash
npm run dev
```
Open `http://localhost:3000` to play!

---

## 🗄️ Supabase Database Architecture

The application requires PostgreSQL tables and automated triggers. Run the SQL schema found in `supabase/migrations/20260619000000_initial_schema.sql` within your Supabase SQL Editor:

### Schema Summary
1. **`public.users`**: Syncs automatically with Supabase Auth to store usernames and custom avatars.
2. **`public.recordings`**: Stores array coordinates of recorded keys and play offset millisecond intervals.
3. **`public.leaderboard`**: Keeps track of composer standing scores.

### Database Triggers
- **`on_auth_user_created`**: Executes `handle_new_user()` to copy profiles into `public.users` on signups.
- **`on_recording_change_trigger`**: Automatically increments or decrements user standings scores upon recording insertions or deletions. Score formula:
  $$\text{Score} = (\text{Recordings Count} \times 50) + \lfloor\text{Total Duration (seconds)}\rfloor$$

### Row Level Security (RLS)
- **`users`**: Select is public. Updates require owning profile ID checks.
- **`recordings`**: Select is public (allowing sharing). Creation/Updates/Deletions require owner checks.
- **`leaderboard`**: Read-only policies are public. Writes are restricted to system-level function executions.

---

## 🚀 Vercel Deployment

Prepare the project for Vercel deployment:

1. Push your repository to **GitHub**.
2. Connect your GitHub account to **Vercel** (`https://vercel.com`).
3. Import the project.
4. Set up the Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Vercel will automatically read `vercel.json` and deploy.
