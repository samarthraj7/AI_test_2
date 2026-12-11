const STORAGE_KEY = "students";
const CLASSROOM_KEY = "classrooms";
const form = document.getElementById("student-form");
const list = document.getElementById("student-list");
const search = document.getElementById("student-search");
const count = document.getElementById("student-count");
const studentClassroom = document.getElementById("student-classroom");
const classroomFilter = document.getElementById("classroom-filter");
const classroomForm = document.getElementById("classroom-form");
const classroomList = document.getElementById("classroom-list");
const nav = document.getElementById("main-nav");

let students = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let classrooms = JSON.parse(localStorage.getItem(CLASSROOM_KEY) || "[]");

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  localStorage.setItem(CLASSROOM_KEY, JSON.stringify(classrooms));
}

function cell(content) {
  const td = document.createElement("td");
  if (content instanceof Node) td.append(content);
  else td.textContent = content ?? ""; // textContent, not innerHTML: user input
  return td;
}

function deleteButton(onClick) {
  const btn = document.createElement("button");
  btn.textContent = "Delete";
  btn.addEventListener("click", () => {
    onClick();
    save();
    render();
  });
  return btn;
}

// Classroom ids are stored as strings ("" = unassigned) so they compare directly with <select> values.
function classroomSelect(selected, extra = []) {
  const sel = document.createElement("select");
  fillOptions(sel, selected, extra);
  return sel;
}

function fillOptions(sel, selected, extra = []) {
  const opts = [...extra, ["", "Unassigned"], ...classrooms.map((c) => [c.id, c.name])];
  sel.replaceChildren(
    ...opts.map(([value, label]) => {
      const o = document.createElement("option");
      o.value = value;
      o.textContent = label;
      return o;
    })
  );
  sel.value = opts.some(([v]) => v === selected) ? selected : opts[0][0];
}

function renderStudents() {
  const q = search.value.trim().toLowerCase();
  const room = classroomFilter.value;
  const shown = students.filter(
    (s) => s.name.toLowerCase().includes(q) && (room === "*" || (s.classroomId || "") === room)
  );
  list.replaceChildren(
    ...shown.map((s) => {
      const tr = document.createElement("tr");
      tr.append(cell(s.name), cell(s.grade), cell(s.email));
      const sel = classroomSelect(s.classroomId || "");
      sel.setAttribute("aria-label", `Classroom for ${s.name}`);
      sel.addEventListener("change", () => {
        s.classroomId = sel.value;
        save();
        render();
      });
      tr.append(cell(sel));
      tr.append(cell(deleteButton(() => (students = students.filter((x) => x.id !== s.id)))));
      return tr;
    })
  );
  count.textContent = `${shown.length} of ${students.length} students`;
}

function renderClassrooms() {
  classroomList.replaceChildren(
    ...classrooms.map((c) => {
      const tr = document.createElement("tr");
      const n = students.filter((s) => s.classroomId === c.id).length;
      tr.append(cell(c.name), cell(c.teacher), cell(n));
      tr.append(
        cell(
          deleteButton(() => {
            classrooms = classrooms.filter((x) => x.id !== c.id);
            for (const s of students) if (s.classroomId === c.id) s.classroomId = "";
          })
        )
      );
      return tr;
    })
  );
}

function render() {
  fillOptions(studentClassroom, studentClassroom.value);
  fillOptions(classroomFilter, classroomFilter.value || "*", [["*", "All"]]);
  renderStudents();
  renderClassrooms();
}

function showView() {
  const hash = location.hash.slice(1);
  const id = ["students", "classrooms"].includes(hash) ? hash : "students";
  for (const view of document.querySelectorAll(".view")) view.hidden = view.id !== id;
  for (const a of nav.querySelectorAll("a")) {
    if (a.hash === `#${id}`) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(form);
  students.push({
    id: Date.now(),
    name: data.get("name").trim(),
    grade: Number(data.get("grade")),
    email: data.get("email").trim(),
    classroomId: data.get("classroom") || "",
  });
  save();
  form.reset();
  render();
});

classroomForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(classroomForm);
  classrooms.push({
    id: String(Date.now()),
    name: data.get("name").trim(),
    teacher: data.get("teacher").trim(),
  });
  save();
  classroomForm.reset();
  render();
});

search.addEventListener("input", renderStudents);
classroomFilter.addEventListener("change", renderStudents);
window.addEventListener("hashchange", showView);
showView();
render();
