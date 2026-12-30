const $ = id => document.getElementById(id);
const user = currentUser();
function renderLayout() {
    const header = $("site-header");
    if (header) {
        header.innerHTML = `<div class="nav-wrap"><a class="brand" href="index.html"><span class="brand-mark">▤</span>Campus<span class="brand-blue">Rent</span></a><button class="menu-toggle" id="menu-toggle" aria-label="Toggle navigation">☰</button><nav id="main-nav"><a href="index.html">Home</a><a href="browse.html">Browse items</a><a href="add-item.html">List an item</a><a href="my-bookings.html">My bookings</a><a href="my-listings.html">My listings</a><a href="contact.html">Contact</a>${user ? '<button class="nav-button" id="logout">Logout</button>' : '<a class="nav-button" href="login.html">Login</a>'}</nav></div>`;
    }
    const footer = $("site-footer");
    if (footer) {
        footer.innerHTML = `<div class="container footer-inner"><div><a class="brand" href="index.html"><span class="brand-mark">▤</span>Campus<span class="brand-blue">Rent</span></a><p>Share more. Spend less. Learn together.</p></div><div class="footer-links"><a href="browse.html">Browse items</a><a href="add-item.html">List an item</a><a href="contact.html">Contact</a></div><small>© ${new Date().getFullYear()} CampusRent. Student project demo.</small></div>`;
    }
    $("menu-toggle")?.addEventListener("click", () => $("main-nav").classList.toggle("open"));
    $("logout")?.addEventListener("click", () => {
        logoutUser();
        location.href = "index.html";
    });
}
function itemCard(item) {
    return `<article class="item-card"><a class="item-photo" href="item-details.html?id=${encodeURIComponent(item.id)}"><img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" onerror="this.src='https://placehold.co/600x400?text=CampusRent'"><span class="available">${item.available ? "Available" : "Unavailable"}</span></a><div class="item-body"><div class="item-meta"><span>${escapeHTML(item.category)}</span><span>${escapeHTML(item.condition)}</span></div><h3><a href="item-details.html?id=${encodeURIComponent(item.id)}">${escapeHTML(item.name)}</a></h3><p class="muted small">Campus community · ${escapeHTML(item.owner)}</p><div class="item-bottom"><strong>₹${item.price}<small> / day</small></strong><a href="item-details.html?id=${encodeURIComponent(item.id)}">View details</a></div></div></article>`;
}
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}
function empty(title, desc, link = "browse.html", label = "Browse items") {
    return `<div class="empty"><h3>${title}</h3><p>${desc}</p><a class="btn primary" href="${link}">${label}</a></div>`;
}
function initHome() {
    const el = $("featured-items");
    if (el) {
        el.innerHTML = getItems().slice(0, 3).map(itemCard).join("");
    }
}
function initBrowse() {
    const list = $("browse-items");
    if (!list) return;
    const params = new URLSearchParams(location.search);
    $("category").value = params.get("category") || "All";
    function update() {
        let items = getItems().filter(i => i.available);
        const q = $("search").value.trim().toLowerCase();
        const cat = $("category").value;
        const sort = $("sort").value;
        if (cat !== "All") {
            items = items.filter(i => i.category === cat);
        }
        if (q) {
            items = items.filter(i =>
                (i.name + " " + i.category + " " + i.description)
                    .toLowerCase()
                    .includes(q)
            );
        }
        if (sort === "low") {
            items.sort((a, b) => a.price - b.price);
        }
        if (sort === "high") {
            items.sort((a, b) => b.price - a.price);
        }
        $("result-count").textContent = items.length + " items found · Rental prices are shown per day";
        list.innerHTML = items.length
            ? items.map(itemCard).join("")
            : empty("No items found", "Try another keyword or category.");
    }
    ["search", "category", "sort"].forEach(id =>
        $(id).addEventListener(id === "search" ? "input" : "change", update)
    );
    update();
}
function initDetails() {
    const root = $("item-details");
    if (!root) return;
    const id = new URLSearchParams(location.search).get("id");
    const item = getItems().find(i => i.id === id);
    if (!item) {
        root.innerHTML = empty("Item not found", "This rental item may have been removed.");
        return;
    }
    root.innerHTML = `<a class="back-link" href="browse.html">← Back to browse</a><div class="details"><img class="details-image" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" onerror="this.src='https://placehold.co/800x600?text=CampusRent'"><section><span class="eyebrow">${escapeHTML(item.category)}</span><h1>${escapeHTML(item.name)}</h1><h2 class="details-price">₹${item.price}<small> / day</small></h2><p class="muted line">${escapeHTML(item.description)}</p><div class="facts"><span><b>${item.available ? "Available" : "Unavailable"}</b><small>Status</small></span><span><b>${escapeHTML(item.owner)}</b><small>Listed by</small></span><span><b>${escapeHTML(item.condition)}</b><small>Condition</small></span></div><form id="booking-form" class="panel form"><h3>Request a rental</h3><label>Rental start date<input id="start-date" type="date" min="${new Date().toISOString().slice(0, 10)}" required></label><label>Number of days<input id="days" type="number" min="1" max="60" value="1" required></label><p class="total">Estimated total: <strong id="total">₹${item.price}</strong></p><p class="error" id="form-error"></p><button class="btn primary full" ${item.available ? "" : "disabled"}>Request booking</button><small class="hint">Demo only: no real payment is collected.</small></form></section></div>`;
    $("days").addEventListener("input", () => {
        $("total").textContent = "₹" + item.price * Math.max(1, Number($("days").value) || 1);
    });
    $("booking-form").addEventListener("submit", e => {
        e.preventDefault();
        const u = currentUser();
        if (!u) {
            location.href = "login.html";
            return;
        }
        const startDate = $("start-date").value;
        const days = Number($("days").value);
        if (!startDate) return;
        $("form-error").textContent = "";
        addBooking({
            id: "booking-" + Date.now(),
            itemId: item.id,
            itemName: item.name,
            renter: u.name,
            email: u.email,
            startDate,
            days,
            total: item.price * days,
            status: "Requested"
        });
        location.href = "my-bookings.html";
    });
}
function initLogin() {
    const form = $("login-form");
    if (!form) return;
    form.addEventListener("submit", e => {
        e.preventDefault();
        try {
            loginUser($("email").value, $("password").value);
            location.href = "index.html";
        } catch (err) {
            $("form-error").textContent = err.message;
        }
    });
}
function initRegister() {
    const form = $("register-form");
    if (!form) return;
    form.addEventListener("submit", e => {
        e.preventDefault();
        try {
            registerUser({
                name: $("name").value.trim(),
                email: $("email").value.trim(),
                college: $("college").value.trim(),
                password: $("password").value
            });
            location.href = "index.html";
        } catch (err) {
            $("form-error").textContent = err.message;
        }
    });
}
function initAdd() {
    const form = $("add-form");
    if (!form) return;
    form.addEventListener("submit", e => {
        e.preventDefault();
        const u = currentUser();
        if (!u) {
            location.href = "login.html";
            return;
        }
        addItem({
            id: "item-" + Date.now(),
            name: $("item-name").value.trim(),
            category: $("item-category").value,
            price: Number($("price").value),
            condition: $("condition").value,
            image: $("image").value || "https://placehold.co/800x600?text=CampusRent",
            description: $("description").value.trim(),
            owner: u.name,
            ownerEmail: u.email,
            available: true
        });
        location.href = "my-listings.html";
    });
}
function initBookings() {
    const root = $("booking-list");
    if (!root) return;
    const u = currentUser();
    if (!u) {
        root.innerHTML = empty(
            "Login to view your bookings",
            "Sign in to see the rental requests you have made.",
            "login.html",
            "Login"
        );
        return;
    }
    const bookings = getBookings().filter(b => b.email === u.email);
    root.innerHTML = bookings.length
        ? `<div class="booking-list">${bookings.map(b => `<article class="booking-row"><div class="booking-symbol">▣</div><div class="booking-info"><h3>${escapeHTML(b.itemName)}</h3><p>◷ ${escapeHTML(b.startDate)} · ${b.days} day(s)</p><small>Booking ID: ${escapeHTML(b.id)}</small></div><div class="booking-side"><b>₹${b.total}</b><span>${escapeHTML(b.status)}</span></div></article>`).join("")}</div>`
        : empty("No bookings yet", "Items you request will appear here.");
}
function initListings() {
    const root = $("my-listings");
    if (!root) return;
    const u = currentUser();
    if (!u) {
        root.innerHTML = empty(
            "Login to view your listings",
            "Sign in to manage your shared items.",
            "login.html",
            "Login"
        );
        return;
    }
    const items = getItems().filter(i => i.ownerEmail === u.email);
    root.innerHTML = items.length
        ? items.map(itemCard).join("")
        : empty(
            "You have not listed anything yet",
            "Add a book, gadget or study material to get started.",
            "add-item.html",
            "List an item"
        );
}
document.addEventListener("DOMContentLoaded", () => {
    renderLayout();
    initHome();
    initBrowse();
    initDetails();
    initLogin();
    initRegister();
    initAdd();
    initBookings();
    initListings();
});