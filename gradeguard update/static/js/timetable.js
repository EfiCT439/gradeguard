/* GradeGuard — Study Timetable Generator */

document.getElementById("year").textContent = new Date().getFullYear();

let courseCount = 0;

// Add a course row
function addCourse() {
  if (courseCount >= 8) {
    alert("Maximum 8 courses allowed.");
    return;
  }
  courseCount++;
  const id = courseCount;

  const div = document.createElement("div");
  div.className = "course-row";
  div.id = `course-${id}`;
  div.innerHTML = `
    <span style="color:var(--gold);font-weight:700;min-width:24px;">${id}.</span>
    <input type="text" placeholder="Course name e.g. COE 301 Digital Electronics" id="cname-${id}" />
    <select class="difficulty-select" id="cdiff-${id}">
      <option value="hard">🔴 Hard</option>
      <option value="medium" selected>🟡 Medium</option>
      <option value="easy">🟢 Easy</option>
    </select>
    <button class="remove-btn" onclick="removeCourse(${id})">✕ Remove</button>
  `;
  document.getElementById("courses-list").appendChild(div);
}

function removeCourse(id) {
  const el = document.getElementById(`course-${id}`);
  if (el) el.remove();
}

function toggleDay(checkbox) {
  const label = checkbox.closest('.day-toggle');
  if (checkbox.checked) {
    label.classList.add('selected');
  } else {
    label.classList.remove('selected');
  }
}

// Collect selected days
function getSelectedDays() {
  return Array.from(document.querySelectorAll('#days-container input:checked')).map(cb => cb.value);
}

// Collect courses
function getCourses() {
  const courses = [];
  document.querySelectorAll('.course-row').forEach(row => {
    const id = row.id.replace('course-', '');
    const name = document.getElementById(`cname-${id}`).value.trim();
    const diff = document.getElementById(`cdiff-${id}`).value;
    if (name) courses.push({ name, diff });
  });
  return courses;
}

// Difficulty weight: Hard gets 3 slots, Medium 2, Easy 1
function getWeight(diff) {
  return diff === 'hard' ? 3 : diff === 'medium' ? 2 : 1;
}

function generateTimetable() {
  const errEl = document.getElementById('tt-error');
  errEl.classList.add('d-none');

  const courses = getCourses();
  const days    = getSelectedDays();
  const hpd     = parseInt(document.getElementById('hours-per-day').value);

  // Validate
  const errors = [];
  if (courses.length === 0) errors.push("Please add at least one course.");
  if (days.length === 0)    errors.push("Please select at least one study day.");
  if (isNaN(hpd) || hpd < 1 || hpd > 12) errors.push("Study hours per day must be between 1 and 12.");
  if (errors.length) {
    errEl.innerHTML = errors.join('<br>');
    errEl.classList.remove('d-none');
    return;
  }

  // Build time slots (1-hour blocks starting from 7am up to hpd slots)
  const startHour = 7;
  const slots = [];
  for (let i = 0; i < hpd; i++) {
    const h = startHour + i;
    const label = `${String(h).padStart(2,'0')}:00 – ${String(h+1).padStart(2,'0')}:00`;
    slots.push(label);
  }

  // Build a weighted pool of courses (harder ones appear more)
  const pool = [];
  courses.forEach(c => {
    for (let w = 0; w < getWeight(c.diff); w++) {
      pool.push(c);
    }
  });

  // Distribute courses across days and slots
  // Strategy: round-robin through pool for each day/slot, insert a break in the middle
  const breakSlot = Math.floor(slots.length / 2);
  const schedule  = {}; // schedule[day][slotIndex] = course | 'break' | null
  let   poolIdx   = 0;

  days.forEach(day => {
    schedule[day] = [];
    slots.forEach((_, si) => {
      if (si === breakSlot) {
        schedule[day].push('break');
      } else {
        schedule[day].push(pool[poolIdx % pool.length]);
        poolIdx++;
      }
    });
  });

  // Render table
  const table = document.getElementById('timetable-table');
  table.innerHTML = '';

  // Header row
  const thead = document.createElement('thead');
  const hrow  = document.createElement('tr');
  hrow.innerHTML = `<th>Time</th>` + days.map(d => `<th>${d}</th>`).join('');
  thead.appendChild(hrow);
  table.appendChild(thead);

  // Body rows
  const tbody = document.createElement('tbody');
  slots.forEach((slot, si) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="time-col">${slot}</td>`;
    days.forEach(day => {
      const entry = schedule[day][si];
      const td    = document.createElement('td');
      if (entry === 'break') {
        td.innerHTML = `<div class="cell-break">☕ Break</div>`;
      } else if (entry) {
        const diffClass = `diff-${entry.diff}`;
        td.innerHTML = `
          <div class="cell-course ${diffClass}">
            <div class="course-name">${entry.name}</div>
            <div class="course-tag">${entry.diff.charAt(0).toUpperCase() + entry.diff.slice(1)}</div>
          </div>`;
      } else {
        td.innerHTML = `<span class="cell-free">Free</span>`;
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);

  // Show output
  const out = document.getElementById('timetable-output');
  out.classList.remove('d-none');
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Start with 3 default course rows
addCourse();
addCourse();
addCourse();
