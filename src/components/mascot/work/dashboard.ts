import type { WorkState } from "./states";

/** Draws the fictional Papr dashboard shown on the laptop. Sample figures only, no real data. */

export const SCREEN_W = 1024;
export const SCREEN_H = 640;

const C = {
  bg: "#0b0c10",
  panel: "#15171e",
  panel2: "#1b1e27",
  line: "rgba(255,255,255,0.07)",
  text: "#f2f3f6",
  muted: "#8d92a0",
  red: "#ed2830",
  green: "#2fcf84",
  amber: "#f2b84b",
  blue: "#5b7cff",
};

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};

function plane(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, -s);
  g.fillStyle = C.red;
  g.beginPath();
  g.moveTo(-0.62, 0.18);
  g.lineTo(0.7, 0.72);
  g.lineTo(0.08, 0.06);
  g.closePath();
  g.fill();
  g.fillStyle = "#f4f4f6";
  g.beginPath();
  g.moveTo(0.7, 0.72);
  g.lineTo(0.08, 0.06);
  g.lineTo(0.22, -0.55);
  g.closePath();
  g.fill();
  g.restore();
}

const BARS = [0.42, 0.55, 0.48, 0.66, 0.6, 0.78, 0.72, 0.9];
const ROWS = [
  { name: "Studio Nova", id: "INV-1042", amt: "₹24,500", st: "Paid" },
  { name: "Kareliya Equipments", id: "INV-1041", amt: "₹58,200", st: "Pending" },
  { name: "Shreedhar Spacecraft", id: "INV-1040", amt: "₹1,12,000", st: "Paid" },
  { name: "Arc & Anvil", id: "INV-1039", amt: "₹18,750", st: "Overdue" },
];

/**
 * `mode` follows the mascot's state: the dashboard idles while working, shows a draft being written while
 * thinking, and celebrates a payment landing on success. `t` is seconds in the current mode.
 */
export function drawDashboard(g: CanvasRenderingContext2D, time: number, mode: WorkState, t: number) {
  const W = SCREEN_W;
  const H = SCREEN_H;
  g.clearRect(0, 0, W, H);
  g.fillStyle = C.bg;
  g.fillRect(0, 0, W, H);
  g.textBaseline = "alphabetic";

  // Sidebar
  g.fillStyle = C.panel;
  g.fillRect(0, 0, 84, H);
  plane(g, 42, 44, 22);
  const icons = [0, 1, 2, 3];
  icons.forEach((i) => {
    const y = 120 + i * 62;
    g.fillStyle = i === 0 ? "rgba(237,40,48,0.18)" : "transparent";
    rr(g, 16, y - 22, 52, 44, 12);
    g.fill();
    g.strokeStyle = i === 0 ? C.red : C.muted;
    g.lineWidth = 3;
    rr(g, 30, y - 10, 24, 20, 5);
    g.stroke();
  });

  // Header
  g.fillStyle = C.text;
  g.font = "600 34px system-ui, -apple-system, 'Segoe UI', sans-serif";
  g.fillText("Dashboard", 112, 58);
  g.fillStyle = C.muted;
  g.font = "400 19px system-ui, sans-serif";
  g.fillText("Papr  ·  Invoices & payments", 112, 86);
  g.fillStyle = C.red;
  rr(g, W - 214, 28, 182, 46, 23);
  g.fill();
  g.fillStyle = "#fff";
  g.font = "600 20px system-ui, sans-serif";
  g.textAlign = "center";
  g.fillText("+ New invoice", W - 123, 58);
  g.textAlign = "left";

  // Stat cards
  const paid = mode === "success" ? Math.min(1, t / 1.2) : 0;
  const cards: [string, string, string, string][] = [
    ["Total invoiced", "₹4,82,300", "+12.4%", C.green],
    ["Paid", `₹${(367500 + Math.round(paid * 24500)).toLocaleString("en-IN")}`, "+8.1%", C.green],
    ["Pending", `₹${(114800 - Math.round(paid * 24500)).toLocaleString("en-IN")}`, "6 invoices", C.amber],
  ];
  cards.forEach(([label, value, delta, col], i) => {
    const x = 112 + i * 280;
    const hot = i === 1 && mode === "success";
    g.fillStyle = hot ? "rgba(47,207,132,0.12)" : C.panel;
    rr(g, x, 112, 262, 118, 18);
    g.fill();
    g.strokeStyle = hot ? "rgba(47,207,132,0.55)" : C.line;
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = C.muted;
    g.font = "400 19px system-ui, sans-serif";
    g.fillText(label, x + 20, 146);
    g.fillStyle = C.text;
    g.font = "600 36px system-ui, sans-serif";
    g.fillText(value, x + 20, 194);
    g.fillStyle = col;
    g.font = "500 18px system-ui, sans-serif";
    g.fillText(delta, x + 20, 218);
  });

  // Revenue chart
  g.fillStyle = C.panel;
  rr(g, 112, 250, 392, 360, 18);
  g.fill();
  g.fillStyle = C.text;
  g.font = "600 22px system-ui, sans-serif";
  g.fillText("Revenue", 136, 288);
  g.fillStyle = C.muted;
  g.font = "400 17px system-ui, sans-serif";
  g.fillText("Last 8 months", 136, 312);
  const grow = Math.min(1, 0.55 + time * 0.0); // bars stay put; no distracting motion
  BARS.forEach((v, i) => {
    const bw = 30;
    const x = 138 + i * 44;
    const last = i === BARS.length - 1;
    const h = v * 220 * grow * (last && mode === "success" ? 1 + 0.12 * Math.min(1, t / 1.2) : 1);
    g.fillStyle = last ? C.red : "rgba(255,255,255,0.14)";
    rr(g, x, 584 - h, bw, h, 8);
    g.fill();
  });

  // Right column: transactions or the mode's focus
  g.fillStyle = C.panel;
  rr(g, 524, 250, 388, 360, 18);
  g.fill();
  g.fillStyle = C.text;
  g.font = "600 22px system-ui, sans-serif";
  g.fillText(mode === "thinking" ? "New invoice" : "Recent transactions", 548, 288);

  if (mode === "thinking") {
    g.fillStyle = C.panel2;
    rr(g, 548, 312, 340, 52, 12);
    g.fill();
    g.fillStyle = C.muted;
    g.font = "400 20px system-ui, sans-serif";
    g.fillText("Client", 566, 346);
    g.fillStyle = C.text;
    g.fillText("Studio Nova", 700, 346);
    g.fillStyle = C.panel2;
    rr(g, 548, 378, 340, 52, 12);
    g.fill();
    g.fillStyle = C.muted;
    g.fillText("Item", 566, 412);
    const dots = ".".repeat(1 + (Math.floor(time * 2.5) % 3));
    g.fillStyle = C.text;
    g.fillText(`Drafting${dots}`, 700, 412);
    // skeleton lines
    for (let i = 0; i < 3; i++) {
      const sh = 0.5 + 0.5 * Math.sin(time * 3 - i);
      g.fillStyle = `rgba(255,255,255,${0.06 + 0.05 * sh})`;
      rr(g, 548, 454 + i * 40, 340 - i * 60, 20, 10);
      g.fill();
    }
  } else {
    ROWS.forEach((r, i) => {
      const y = 316 + i * 70;
      const first = i === 0 && mode === "success";
      if (first) {
        g.fillStyle = "rgba(47,207,132,0.1)";
        rr(g, 538, y - 28, 360, 62, 12);
        g.fill();
      }
      g.fillStyle = C.panel2;
      g.beginPath();
      g.arc(570, y + 3, 20, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = C.text;
      g.font = "600 17px system-ui, sans-serif";
      g.textAlign = "center";
      g.fillText(r.name[0], 570, y + 9);
      g.textAlign = "left";
      g.font = "500 19px system-ui, sans-serif";
      g.fillText(r.name.length > 17 ? r.name.slice(0, 16) + "…" : r.name, 604, y);
      g.fillStyle = C.muted;
      g.font = "400 16px system-ui, sans-serif";
      g.fillText(r.id, 604, y + 24);
      const st = first ? "Paid" : r.st;
      const col = st === "Paid" ? C.green : st === "Pending" ? C.amber : C.red;
      g.fillStyle = C.text;
      g.font = "600 19px system-ui, sans-serif";
      g.textAlign = "right";
      g.fillText(r.amt, 882, y);
      g.fillStyle = col;
      g.font = "500 16px system-ui, sans-serif";
      g.fillText(st, 882, y + 24);
      g.textAlign = "left";
    });
  }

  // Success toast slides in from the right
  if (mode === "success") {
    const k = Math.min(1, t / 0.5);
    const ease = 1 - Math.pow(1 - k, 3);
    const x = W - 20 - 380 * ease;
    g.fillStyle = "#12261d";
    rr(g, x, 108 - 0, 360, 84, 18);
    g.fill();
    g.strokeStyle = "rgba(47,207,132,0.7)";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = C.green;
    g.beginPath();
    g.arc(x + 44, 150, 22, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#06150e";
    g.lineWidth = 5;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(x + 34, 151);
    g.lineTo(x + 42, 159);
    g.lineTo(x + 56, 142);
    g.stroke();
    g.fillStyle = C.text;
    g.font = "600 21px system-ui, sans-serif";
    g.fillText("Payment received", x + 84, 142);
    g.fillStyle = "#9fdcbf";
    g.font = "400 18px system-ui, sans-serif";
    g.fillText("₹24,500 · Studio Nova", x + 84, 168);
  }

  // Working: a blinking caret in the title area, the "someone is typing" cue
  if (mode === "working" || mode === "returning") {
    if (Math.floor(time * 1.8) % 2 === 0) {
      g.fillStyle = C.red;
      g.fillRect(262, 38, 3, 26);
    }
  }
}
