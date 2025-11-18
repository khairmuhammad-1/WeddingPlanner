/* script.js
   - Demo-only site behavior (no backend)
   - Uses localStorage for demo persistence (requests & users)
   - Leaflet map with company marker and optional geolocation support
*/

// ---------- Helper utils ----------
const qs = s => document.querySelector(s);
const qsa = s => document.querySelectorAll(s);

document.getElementById('year').textContent = new Date().getFullYear();

// Smooth scroll for navbar links
qsa('.nav-link').forEach(a => {
  a.addEventListener('click', e => {
    if (a.hash) {
      e.preventDefault();
      const target = document.querySelector(a.hash);
      if (target) target.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  });
});

// ---------- Gallery modal ----------
const galleryModalImg = qs('#galleryModalImg');
qsa('.gallery-thumb').forEach(a => {
  a.addEventListener('click', e => {
    const src = a.getAttribute('data-img');
    if (src) galleryModalImg.src = src;
  });
});

// ---------- Contact form (Quote Request) ----------
const contactForm = qs('#contactForm');
const quoteSuccess = qs('#quoteSuccess');
contactForm.addEventListener('submit', function(e){
  e.preventDefault();
  if (!contactForm.checkValidity()){
    contactForm.classList.add('was-validated');
    return;
  }

  const entry = {
    name: qs('#q_name').value.trim(),
    email: qs('#q_email').value.trim(),
    phone: qs('#q_phone').value.trim(),
    package: qs('#q_package').value,
    message: qs('#q_message').value.trim(),
    created_at: new Date().toISOString()
  };

  const list = JSON.parse(localStorage.getItem('dd_requests') || '[]');
  list.push(entry);
  localStorage.setItem('dd_requests', JSON.stringify(list));

  quoteSuccess.classList.remove('d-none');
  contactForm.reset();
  contactForm.classList.remove('was-validated');
  setTimeout(()=> quoteSuccess.classList.add('d-none'), 5000);
});

// ---------- Register (demo) ----------
const registerForm = qs('#registerForm');
const regSuccess = qs('#regSuccess');

function getUsers(){
  return JSON.parse(localStorage.getItem('dd_users') || '[]');
}
function saveUsers(users){
  localStorage.setItem('dd_users', JSON.stringify(users));
}

registerForm.addEventListener('submit', function(e){
  e.preventDefault();
  if (!registerForm.checkValidity()){
    registerForm.classList.add('was-validated');
    return;
  }
  const user = {
    name: qs('#r_name').value.trim(),
    email: qs('#r_email').value.trim().toLowerCase(),
    password: qs('#r_password').value
  };

  const users = getUsers();
  const exists = users.find(u=>u.email === user.email);
  if (exists){
    regSuccess.className = 'alert alert-danger mt-3';
    regSuccess.textContent = 'Email already registered (demo). Try login or use a different email.';
    regSuccess.classList.remove('d-none');
    setTimeout(()=> regSuccess.classList.add('d-none'), 5000);
    return;
  }

  users.push(user);
  saveUsers(users);
  regSuccess.className = 'alert alert-success mt-3';
  regSuccess.textContent = 'Registration successful (demo). You can now login.';
  regSuccess.classList.remove('d-none');
  registerForm.reset();
  registerForm.classList.remove('was-validated');
  setTimeout(()=> regSuccess.classList.add('d-none'), 5000);
});

// ---------- Login (demo) ----------
const loginForm = qs('#loginForm');
const loginError = qs('#loginError');
const loginSuccess = qs('#loginSuccess');

loginForm.addEventListener('submit', function(e){
  e.preventDefault();
  if (!loginForm.checkValidity()){
    loginForm.classList.add('was-validated');
    return;
  }
  const email = qs('#l_email').value.trim().toLowerCase();
  const password = qs('#l_password').value;
  const users = getUsers();
  const user = users.find(u=>u.email === email && u.password === password);
  if (!user){
    loginError.classList.remove('d-none');
    loginSuccess.classList.add('d-none');
    setTimeout(()=> loginError.classList.add('d-none'), 4000);
    return;
  }

  loginSuccess.classList.remove('d-none');
  loginError.classList.add('d-none');
  loginForm.reset();
  loginForm.classList.remove('was-validated');

  // Demo action: close modal after short delay
  setTimeout(()=> {
    const loginModal = bootstrap.Modal.getInstance(qs('#loginModal'));
    if (loginModal) loginModal.hide();
    loginSuccess.classList.add('d-none');
  }, 900);
});

// ---------- Forgot Password (demo) ----------
const forgotForm = qs('#forgotForm');
const forgotResult = qs('#forgotResult');

forgotForm.addEventListener('submit', function(e){
  e.preventDefault();
  if (!forgotForm.checkValidity()){
    forgotForm.classList.add('was-validated');
    return;
  }
  const email = qs('#f_email').value.trim().toLowerCase();
  const users = getUsers();
  const user = users.find(u=>u.email === email);
  if (!user){
    forgotResult.className = 'alert alert-danger mt-3';
    forgotResult.textContent = 'Email not found in demo data.';
    forgotResult.classList.remove('d-none');
    setTimeout(()=> forgotResult.classList.add('d-none'), 5000);
    return;
  }

  // Demo: instead of sending real email, show masked password hint
  const masked = user.password.length > 2 ? user.password[0] + '*'.repeat(user.password.length-2) + user.password.slice(-1) : '****';
  forgotResult.className = 'alert alert-info mt-3';
  forgotResult.innerHTML = `Demo: a recovery email would be sent. (Stored password hint: <strong>${masked}</strong>)`;
  forgotResult.classList.remove('d-none');
  forgotForm.reset();
  forgotForm.classList.remove('was-validated');
  setTimeout(()=> forgotResult.classList.add('d-none'), 8000);
});

// ---------- Map: Leaflet + optional Geolocation ----------
/* Company coordinates - replace with your real address coords if you have them */
const companyCoords = { lat: 24.8607, lng: 67.0011 }; // default: Karachi (sample)
const map = L.map('map', { scrollWheelZoom: false }).setView([companyCoords.lat, companyCoords.lng], 13);

// Use OpenStreetMap tiles (no API key)
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Add company marker
const companyMarker = L.marker([companyCoords.lat, companyCoords.lng]).addTo(map);
companyMarker.bindPopup('<b>Dream Day Weddings</b><br>123 Celebration Ave (sample)').openPopup();

// clicking the marker opens google maps in new tab
companyMarker.on('click', () => {
  const gUrl = `https://www.google.com/maps/search/?api=1&query=${companyCoords.lat},${companyCoords.lng}`;
  window.open(gUrl, '_blank');
});

// Try to get user location and show a small circle (permission required). If allowed, draw route hint.
if (navigator.geolocation){
  navigator.geolocation.getCurrentPosition((pos) => {
    const uLat = pos.coords.latitude, uLng = pos.coords.longitude;
    L.circle([uLat, uLng], { radius: 50, color: '#f03' }).addTo(map).bindPopup('You are here (approx)');
    // Optionally, fit both points
    const bounds = L.latLngBounds([[uLat, uLng], [companyCoords.lat, companyCoords.lng]]);
    map.fitBounds(bounds, { padding: [50, 50] });
  }, (err) => {
    // permission denied or error - do nothing (map already shows company)
    console.log('Geolocation not available or denied.', err.message);
  });
} else {
  console.log('Geolocation not supported by this browser.');
}

/* End of script.js */
