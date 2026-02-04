const express = require("express");
const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use("/static", express.static("public"));

/* =========================
   DATA
========================= */
const categories = ["Xavier", "Zayne", "Sylus"];

let cards = [
  { id: 1, category: "Xavier", event: "Spring Collection", title: "Inflorence Imprints", description: "A romantic spring memory card of the year 2180 where it is his last spring with his star.", image: "" },
  { id: 2, category: "Xavier", event: "Birthday Collection", title: "Celestial Message", description: "The last birthday celebration card memory before he leaves his star for his planet.", image: "" },
  { id: 3, category: "Xavier", event: "Cat Collection", title: "Floof Attack", description: "Cursed to be a cat and indulged by the caretaker.", image: "" },

  { id: 4, category: "Zayne", event: "Birthday Collection", title: "Everlasting Wish", description: "Celebrating his birthday at the fireworks festival with his jasmine.", image: "" },
  { id: 5, category: "Zayne", event: "Myth Collection", title: "Frozen Nightfall", description: "Plagued by the curse of his God. He could never run from the curse to be with his jasmine in every lifetime.", image: "" },
  { id: 6, category: "Zayne", event: "Spring Collection", title: "Fragrant Possesion", description: "A beautiful spring card memory with his jasmine that may well be his last.", image: "" },

  { id: 7, category: "Sylus", event: "Cat Collection", title: "Goodcat Code", description: "Cursed to obey his master for 24hours.", image: "" },
  { id: 8, category: "Sylus", event: "Birthday Collection", title: "Where Hearts Live", description: "His First birthday, first kiss, first love, in every memory, they were endgame.", image: "" },
  { id: 9, category: "Sylus", event: "Capture Collection", title: "Innocent Birdcage", description: "Infected by a deadly virus that could go rogue anytime, will his master save him?", image: "" }
];

let nextId = 10;

/* =========================
   HELPERS
========================= */
function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getCardImage(card, index = 0) {
  const fallback = `/static/images/${card.category.toLowerCase()}${(index % 3) + 1}.jpg`;
  return card.image && card.image.trim() ? card.image.trim() : fallback;
}

function validateCard({ category, event, title, description, image }) {
  if (!categories.includes(category)) return "Invalid category";
  if (!event || event.trim().length < 2) return "Event must be at least 2 characters";
  if (!title || title.trim().length < 2) return "Title must be at least 2 characters";
  if (!description || description.trim().length < 10) return "Description must be at least 10 characters";
  if (image && image.trim() && !image.startsWith("http")) return "Image URL must start with http:// or https://";
  return null;
}

function navbar(active = "") {
  return `
  <nav class="navbar navbar-expand-lg" style="background:#A84864">
    <div class="container-fluid">
      <a class="navbar-brand text-white" href="/">Marsonian's Cards</a>
      <div class="d-flex gap-2 ms-auto">
        <a class="btn btn-light ${active === "lists" ? "fw-bold" : ""}" href="/lists">All Cards</a>
        <a class="btn btn-light ${active === "add" ? "fw-bold" : ""}" href="/addItem">Add Card</a>
      </div>
    </div>
  </nav>`;
}

function layout(title, body, active = "") {
  return `
  <html>
  <head>
    <title>${escapeHtml(title)}</title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
      body { background:#E099B1; font-family:'Times New Roman'; }
      h1,h2,h3 { color:white; font-weight:bold; }
      p,label,small { color:white; }
      .card-body * { color:#111 !important; }
      .banner-img { max-height:520px; width:100%; object-fit:cover; }
    </style>
  </head>
  <body>
    ${navbar(active)}
    ${body}
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
  </body>
  </html>`;
}

/* =========================
   ROUTES
========================= */
app.get("/", (req, res) => {
  res.send(layout("Home", `
    <img src="/static/images/banner.jpg" class="banner-img">
    <div class="container text-center mt-5">
      <h1>Love and Deepspace Collection</h1>
      <p class="fs-4">My personal limited-edition memory cards</p>
      <a href="/lists" class="btn btn-light btn-lg mt-3">View Collection</a>
    </div>
  `));
});

app.get("/lists", (req, res) => {
  const search = (req.query.search || "").toLowerCase();

  const content = `
  <div class="container mt-4">
    <h1 class="text-center">All Collections</h1>

    <form class="row g-2 my-4">
      <div class="col-md-10">
        <input class="form-control" name="search" placeholder="Search..." value="${escapeHtml(search)}">
      </div>
      <div class="col-md-2 d-grid">
        <button class="btn btn-light fw-bold">Search</button>
      </div>
    </form>

    ${categories.map(cat => {
      const filtered = cards.filter(c =>
        c.category === cat &&
        `${c.title} ${c.event} ${c.description}`.toLowerCase().includes(search)
      );

      return `
        <h2>${cat} Collection</h2>
        <div class="row">
          ${filtered.length === 0 ? `<p>No cards found.</p>` :
            filtered.map((card, i) => `
              <div class="col-md-4">
                <div class="card">
                  <img src="${escapeHtml(getCardImage(card, i))}"
                       class="card-img-top"
                       onerror="this.src='/static/images/${cat.toLowerCase()}1.jpg'">
                  <div class="card-body">
                    <h5>${escapeHtml(card.title)}</h5>
                    <p><b>Event:</b> ${escapeHtml(card.event)}</p>
                    <p>${escapeHtml(card.description)}</p>
                    <a href="/updateItem/${card.id}" class="btn btn-warning btn-sm">Edit</a>
                    <form action="/deleteItem/${card.id}" method="POST" style="display:inline;">
                      <button class="btn btn-danger btn-sm"
                        onclick="return confirm('Delete this card?')">Delete</button>
                    </form>
                  </div>
                </div>
              </div>
            `).join("")}
        </div>
      `;
    }).join("")}
  </div>
  `;

  res.send(layout("All Cards", content, "lists"));
});

app.get("/addItem", (req, res) => {
  res.send(layout("Add Card", `
  <div class="container mt-4">
    <h1 class="text-center">Add New Card</h1>
    <form method="POST">
      <label>Category</label>
      <select name="category" class="form-select mb-3" required>
        ${categories.map(c => `<option>${c}</option>`).join("")}
      </select>

      <label>Event</label>
      <input name="event" class="form-control mb-3" required>

      <label>Title</label>
      <input name="title" class="form-control mb-3" required>

      <label>Image URL (optional)</label>
      <input name="image" class="form-control mb-3" placeholder="https://...jpg">

      <label>Description</label>
      <textarea name="description" class="form-control mb-3" required></textarea>

      <button class="btn btn-light fw-bold">Add Card</button>
    </form>
  </div>
  `, "add"));
});

app.post("/addItem", (req, res) => {
  const error = validateCard(req.body);
  if (error) return res.send(`<p>${error}</p><a href="/addItem">Go back</a>`);

  cards.push({
    id: nextId++,
    category: req.body.category,
    event: req.body.event,
    title: req.body.title,
    description: req.body.description,
    image: req.body.image || ""
  });

  res.redirect("/lists");
});

app.get("/updateItem/:id", (req, res) => {
  const card = cards.find(c => c.id == req.params.id);
  if (!card) return res.send("Card not found");

  res.send(layout("Edit Card", `
  <div class="container mt-4">
    <h1 class="text-center">Edit Card</h1>
    <form method="POST">
      <label>Category</label>
      <select name="category" class="form-select mb-3">
        ${categories.map(c =>
          `<option ${c === card.category ? "selected" : ""}>${c}</option>`
        ).join("")}
      </select>

      <label>Event</label>
      <input name="event" class="form-control mb-3" value="${escapeHtml(card.event)}">

      <label>Title</label>
      <input name="title" class="form-control mb-3" value="${escapeHtml(card.title)}">

      <label>Image URL</label>
      <input name="image" class="form-control mb-3" value="${escapeHtml(card.image)}">

      <label>Description</label>
      <textarea name="description" class="form-control mb-3">${escapeHtml(card.description)}</textarea>

      <button class="btn btn-light fw-bold">Update</button>
    </form>
  </div>
  `));
});

app.post("/updateItem/:id", (req, res) => {
  const card = cards.find(c => c.id == req.params.id);
  if (!card) return res.send("Card not found");

  const error = validateCard(req.body);
  if (error) return res.send(`<p>${error}</p><a href="/lists">Go back</a>`);

  Object.assign(card, req.body);
  res.redirect("/lists");
});

app.post("/deleteItem/:id", (req, res) => {
  cards = cards.filter(c => c.id != req.params.id);
  res.redirect("/lists");
});

app.listen(port, () => console.log(`http://localhost:${port}`));
