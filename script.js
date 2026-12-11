const STORAGE_KEY = "students";
const form = document.getElementById("student-form");
const list = document.getElementById("student-list");
const search = document.getElementById("student-search");
const count = document.getElementById("student-count");

let students = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function render() {
  const q = search.value.trim().toLowerCase();
  const shown = students.filter((s) => s.name.toLowerCase().includes(q));
  list.replaceChildren(
    ...shown.map((s) => {
      const tr = document.createElement("tr");
      for (const v of [s.name, s.grade, s.email]) {
        const td = document.createElement("td");
        td.textContent = v; // textContent, not innerHTML: user input
        tr.append(td);
      }
      const btn = document.createElement("button");
      btn.textContent = "Delete";
      btn.addEventListener("click", () => {
        students = students.filter((x) => x.id !== s.id);
        save();
        render();
      });
      const td = document.createElement("td");
      td.append(btn);
      tr.append(td);
      return tr;
    })
  );
  count.textContent = `${shown.length} of ${students.length} students`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(form);
  students.push({
    id: Date.now(),
    name: data.get("name").trim(),
    grade: Number(data.get("grade")),
    email: data.get("email").trim(),
  });
  save();
  form.reset();
  render();
});

search.addEventListener("input", render);
render();
