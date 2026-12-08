
// LUXE HOTEL - JAVASCRIPT

const $ = id => document.getElementById(id);

// XONALAR MA'LUMOTLARI
const rooms = [
  {id:1, name:"Royal Lyuks", type:"Lyuks", price:850000, capacity:2, size:45, numbers:[101,102,103]},
  {id:2, name:"Comfort Polulyuks", type:"Polulyuks", price:550000, capacity:2, size:32, numbers:[201,202,203]},
  {id:3, name:"VIP Lyuks", type:"Lyuks", price:1200000, capacity:3, size:60, numbers:[301,302]},
  {id:4, name:"Family Polulyuks", type:"Polulyuks", price:700000, capacity:4, size:40, numbers:[401,402]},
  {id:5, name:"Deluxe Lyuks", type:"Lyuks", price:950000, capacity:2, size:50, numbers:[501,502]},
  {id:6, name:"Standard Polulyuks", type:"Polulyuks", price:450000, capacity:2, size:28, numbers:[601,602,603]}
];

let selectedRoom = null;

// SANALAR
const today = new Date();

function dateFormat(date) {
  return [
    date.getFullYear(),
    String(date.getMonth()+1).padStart(2,"0"),
    String(date.getDate()).padStart(2,"0")
  ].join("-");
}

const todayString = dateFormat(today);

$("checkin").min = todayString;
$("checkout").min = todayString;
$("modalCheckin").min = todayString;
$("modalCheckout").min = todayString;

$("checkin").value = todayString;
$("modalCheckin").value = todayString;

const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate()+1);

$("checkout").value = dateFormat(tomorrow);
$("modalCheckout").value = dateFormat(tomorrow);

// NARX FORMATLASH
function formatPrice(price) {
  return price.toLocaleString("uz-UZ") + " so‘m";
}

// TUNLAR SONINI HISOBLASH
function getNights(start,end) {
  const first = new Date(start+"T00:00:00");
  const last = new Date(end+"T00:00:00");

  return Math.round((last-first)/(1000*60*60*24));
}

// SANANI TEKSHIRISH
function validateDates(start,end) {
  if (!start || !end) {
    alert("Kirish va chiqish sanalarini tanlang!");
    return false;
  }

  if (new Date(start+"T00:00:00") < new Date(todayString+"T00:00:00")) {
    alert("O‘tgan sanani tanlab bo‘lmaydi!");
    return false;
  }

  if (getNights(start,end) < 1) {
    alert("Chiqish sanasi kirish sanasidan kamida bir kun keyin bo‘lishi kerak!");
    return false;
  }

  return true;
}

// CHIQISH SANASINI AVTOMATIK MOSLASH
$("checkin").addEventListener("change", () => {
  const minCheckout = new Date($("checkin").value+"T00:00:00");
  minCheckout.setDate(minCheckout.getDate()+1);

  $("checkout").min = dateFormat(minCheckout);

  if ($("checkout").value <= $("checkin").value) {
    $("checkout").value = dateFormat(minCheckout);
  }
});

$("modalCheckin").addEventListener("change", () => {
  const minCheckout = new Date($("modalCheckin").value+"T00:00:00");
  minCheckout.setDate(minCheckout.getDate()+1);

  $("modalCheckout").min = dateFormat(minCheckout);

  if ($("modalCheckout").value <= $("modalCheckin").value) {
    $("modalCheckout").value = dateFormat(minCheckout);
  }

  updateTotal();
});

$("modalCheckout").addEventListener("change", updateTotal);

// XONALARNI QIDIRISH
function searchRooms() {
  const type = $("roomType").value;
  const guests = Number($("guests").value);
  const start = $("checkin").value;
  const end = $("checkout").value;

  if (!validateDates(start,end)) return;

  const filtered = rooms.filter(room => {
    const typeMatch = type === "all" || room.type === type;
    const guestMatch = room.capacity >= guests;

    return typeMatch && guestMatch;
  });

  const cards = document.querySelectorAll(".room-card");

  cards.forEach(card => {
    const button = card.querySelector(".room-book");
    const id = Number(button.dataset.room);

    const visible = filtered.some(room => room.id === id);

    card.style.display = visible ? "" : "none";
  });

  $("emptyRooms").hidden = filtered.length > 0;

  $("rooms").scrollIntoView({behavior:"smooth"});
}

$("searchRooms").addEventListener("click",searchRooms);

// MODAL OYNASI
const modal = $("bookingModal");

function openBooking(roomId) {
  selectedRoom = rooms.find(room => room.id === roomId);

  if (!selectedRoom) return;

  const start = $("checkin").value;
  const end = $("checkout").value;

  if (!validateDates(start,end)) return;

  const guests = Number($("guests").value);

  if (selectedRoom.capacity < guests) {
    alert("Bu xona tanlangan mehmonlar soni uchun kichik.");
    return;
  }

  $("modalCheckin").value = start;
  $("modalCheckout").value = end;
  $("modalCheckin").min = todayString;
  $("modalCheckout").min = start;

  $("modalGuests").value = String(guests);

  $("selectedRoom").innerHTML = `
    <strong>${selectedRoom.name}</strong><br>
    Xona turi: ${selectedRoom.type}<br>
    Maydoni: ${selectedRoom.size} m²<br>
    Sig‘imi: ${selectedRoom.capacity} kishi<br>
    Narxi: ${formatPrice(selectedRoom.price)} / tun
  `;

  // Xona raqamlarini chiqarish
  $("roomNumber").innerHTML = selectedRoom.numbers
    .map(number => `<option value="${number}">${number}-xona</option>`)
    .join("");

  $("bookingMessage").innerHTML = "";

  modal.classList.add("show");
  document.body.style.overflow = "hidden";

  updateTotal();
}

// Xona band qilish tugmalari
$("roomList").addEventListener("click",event => {
  const button = event.target.closest(".room-book");

  if (!button) return;

  openBooking(Number(button.dataset.room));
});

// Modalni yopish
function closeBooking() {
  modal.classList.remove("show");
  document.body.style.overflow = "";
}

$("closeModal").addEventListener("click",closeBooking);

modal.addEventListener("click",event => {
  if (event.target === modal) closeBooking();
});

document.addEventListener("keydown",event => {
  if (event.key === "Escape") closeBooking();
});

// JAMI NARX
function updateTotal() {
  if (!selectedRoom) return;

  const start = $("modalCheckin").value;
  const end = $("modalCheckout").value;

  const nights = getNights(start,end);

  const guests = Number($("modalGuests").value);

  if (nights < 1) {
    $("totalPrice").textContent = "Sanalarni to‘g‘ri tanlang";
    return;
  }

  if (guests > selectedRoom.capacity) {
    $("totalPrice").textContent = "Mehmonlar soni xona sig‘imidan oshdi";
    return;
  }

  const total = selectedRoom.price*nights;

  $("totalPrice").innerHTML = `
    ${nights} tun × ${formatPrice(selectedRoom.price)}
    <br>Jami: ${formatPrice(total)}
  `;
}

$("modalGuests").addEventListener("change",updateTotal);

// BRON FORMASI
$("bookingForm").addEventListener("submit",event => {
  event.preventDefault();

  if (!selectedRoom) return;

  const name = $("guestName").value.trim();
  const phone = $("guestPhone").value.trim();

  const start = $("modalCheckin").value;
  const end = $("modalCheckout").value;

  const guests = Number($("modalGuests").value);
  const roomNumber = $("roomNumber").value;

  if (!validateDates(start,end)) return;

  if (name.length < 3) {
    alert("Ism familiyangizni to‘liq kiriting!");
    return;
  }

  if (guests > selectedRoom.capacity) {
    alert("Bu xonaning sig‘imi yetarli emas!");
    return;
  }

  const nights = getNights(start,end);
  const total = selectedRoom.price*nights;

  const booking = {
    guest:name,
    phone:phone,
    room:selectedRoom.name,
    type:selectedRoom.type,
    roomNumber:roomNumber,
    checkin:start,
    checkout:end,
    nights:nights,
    guests:guests,
    total:total
  };

  $("bookingMessage").innerHTML = `
    <div style="background:#e3f7e9;color:#176b36;padding:16px;border-radius:8px">
      <h3>✅ Bron so‘rovi tayyor!</h3>
      <p>Mehmon: ${booking.guest}</p>
      <p>Xona: ${booking.room}</p>
      <p>Xona raqami: ${booking.roomNumber}</p>
      <p>Kirish: ${booking.checkin}</p>
      <p>Chiqish: ${booking.checkout}</p>
      <p>Mehmonlar: ${booking.guests} kishi</p>
      <p>Tunlar: ${booking.nights}</p>
      <h3>Jami: ${formatPrice(booking.total)}</h3>
      <p><b>Diqqat:</b> Bu namoyish bronidir. Xona haqiqiy band qilinmadi.</p>
    </div>
  `;

  console.log("Bron ma'lumotlari:",booking);
});

// TUN / KUN REJIMI
$("themeBtn").addEventListener("click",() => {
  document.body.classList.toggle("dark");

  const dark = document.body.classList.contains("dark");

  $("themeBtn").textContent = dark ? "☀️" : "🌙";

  localStorage.setItem("hotelTheme",dark ? "dark" : "light");
});

// Saqlangan rejim
if (localStorage.getItem("hotelTheme") === "dark") {
  document.body.classList.add("dark");
  $("themeBtn").textContent = "☀️";
}

// MOBIL NAVBAR
$("menuBtn").addEventListener("click",() => {
  $("navLinks").classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click",() => {
    $("navLinks").classList.remove("open");
  });
});

// CAROUSEL
const slides = document.querySelectorAll(".gallery-slide");
const dots = $("galleryDots");

let currentSlide = 0;
let carouselTimer;

slides.forEach((slide,index) => {
  const dot = document.createElement("button");

  dot.className = index === 0 ? "gallery-dot active" : "gallery-dot";
  dot.setAttribute("aria-label",`Slayd ${index+1}`);

  dot.addEventListener("click",() => {
    showSlide(index);
    restartCarousel();
  });

  dots.appendChild(dot);
});

function showSlide(index) {
  currentSlide = (index+slides.length)%slides.length;

  slides.forEach((slide,i) => {
    slide.classList.toggle("active",i===currentSlide);
  });

  document.querySelectorAll(".gallery-dot").forEach((dot,i) => {
    dot.classList.toggle("active",i===currentSlide);
  });
}

$("nextSlide").addEventListener("click",() => {
  showSlide(currentSlide+1);
  restartCarousel();
});

$("prevSlide").addEventListener("click",() => {
  showSlide(currentSlide-1);
  restartCarousel();
});

function restartCarousel() {
  clearInterval(carouselTimer);

  carouselTimer = setInterval(() => {
    showSlide(currentSlide+1);
  },5000);
}

// DASTLABKI ISHGA TUSHIRISH
showSlide(0);
restartCarousel();
