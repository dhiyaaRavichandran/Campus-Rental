const KEYS = {
    items: "campusrent_items",
    users: "campusrent_users",
    current: "campusrent_current_user",
    bookings: "campusrent_bookings"
};
const starterItems = [
    {
        id: "item-1",
        name: "Java Programming",
        category: "Books",
        price: 20,
        owner: "Arun Kumar",
        condition: "Good",
        description: "A beginner-friendly Java textbook. Useful for programming practice and semester preparation.",
        image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=900",
        available: true
    },
    {
        id: "item-2",
        name: "Scientific Calculator",
        category: "Electronics",
        price: 30,
        owner: "Priya S",
        condition: "Like new",
        description: "Scientific calculator suitable for engineering mathematics and laboratory calculations.",
        image: "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=900",
        available: true
    },
    {
        id: "item-3",
        name: "Laptop",
        category: "Electronics",
        price: 200,
        owner: "Karthik R",
        condition: "Good",
        description: "Laptop for assignments, coding practice and project work. Please handle with care.",
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900",
        available: true
    },
    {
        id: "item-4",
        name: "Engineering Lab Kit",
        category: "Lab Equipment",
        price: 50,
        owner: "Meena V",
        condition: "Good",
        description: "Basic lab kit for practical sessions. Check the contents before confirming your booking.",
        image: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=900",
        available: true
    },
    {
        id: "item-5",
        name: "Data Structures",
        category: "Books",
        price: 15,
        owner: "Vijay P",
        condition: "Used",
        description: "Data structures reference book covering arrays, linked lists, stacks, queues and trees.",
        image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=900",
        available: true
    },
    {
        id: "item-6",
        name: "Drawing Instruments",
        category: "Study Materials",
        price: 25,
        owner: "Divya M",
        condition: "Good",
        description: "Geometry and engineering drawing instrument set for classroom and practical use.",
        image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900",
        available: true
    }
];
// Read data from localStorage
function read(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}
// Write data to localStorage
function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
    return value;
}
// Get all rental items
function getItems() {
    let items = read(KEYS.items, null);
    if (!items) {
        write(KEYS.items, starterItems);
        return starterItems;
    }
    return items;
}
// Add a new rental item
function addItem(item) {
    return write(KEYS.items, [item, ...getItems()]);
}
// Get registered users
function getUsers() {
    return read(KEYS.users, []);
}
// Register a new user
function registerUser(user) {
    const users = getUsers();
    if (
        users.some(
            u => u.email.toLowerCase() === user.email.toLowerCase()
        )
    ) {
        throw Error("An account with this email already exists.");
    }
    write(KEYS.users, [...users, user]);
    write(KEYS.current, user);
    return user;
}
// Login user
function loginUser(email, password) {
    const user = getUsers().find(
        u =>
            u.email.toLowerCase() === email.toLowerCase() &&
            u.password === password
    );
    if (!user) {
        throw Error("Invalid email or password. Please register first.");
    }
    write(KEYS.current, user);
    return user;
}
// Get currently logged-in user
function currentUser() {
    return read(KEYS.current, null);
}
// Logout user
function logoutUser() {
    localStorage.removeItem(KEYS.current);
}
// Get all bookings
function getBookings() {
    return read(KEYS.bookings, []);
}
// Add a new booking
function addBooking(booking) {
    return write(KEYS.bookings, [booking, ...getBookings()]);
}