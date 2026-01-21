const canvas = document.querySelector(".canvas");
const addRectangleBtn = document.querySelector(".add-rectangle");
let elements = JSON.parse(localStorage.getItem("elements")) || [];

let selectedId = null;
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let intitialElement = { x: 0, y: 0 };

function render() {
  canvas.innerHTML = "";

  elements.forEach(function (elem) {
    const div = document.createElement("div");
    div.classList.add("element");
    div.id = elem.id;
    div.style.position = "absolute";
    div.style.left = elem.x + "px";
    div.style.top = elem.y + "px";
    div.style.width = elem.width + "px";
    div.style.height = elem.height + "px";

    if (elem.styles) {
      Object.entries(elem.styles).forEach(function ([key, value]) {
        div.style[key] = value;
      });
    }

    console.log(elem.id, selectedId);

    if (elem.id === selectedId) {
      div.classList.add("selected");
    }

    canvas.appendChild(div);
  });
}

render();

addRectangleBtn.addEventListener("click", function () {
  const newRect = {
    id: Date.now(),
    type: "rectangle",
    x: Math.random() * 50 + canvas.clientWidth / 2 - 100,
    y: Math.random() * 50 + canvas.clientHeight / 2 - 75,
    width: 200,
    height: 150,
  };
  elements.push(newRect);
  selectedId = newRect.id;
  render();
  localStorage.setItem("elements", JSON.stringify(elements));
});

canvas.addEventListener("click", function (e) {
  if (e.target.classList.contains("selected")) {
    return;
  } else if (e.target.classList.contains("element")) {
    selectedId = parseInt(e.target.id);
  } else {
    selectedId = null;
  }
  render();
});

canvas.addEventListener("mousedown", function (e) {
  if (!e.target.classList.contains("element")) return;

  isDragging = true;
  dragStart = { x: e.clientX, y: e.clientY };
  selectedId = parseInt(e.target.id);
  const selectedElement = elements.find((el) => el.id === selectedId);

  if (selectedElement) {
    intitialElement = { x: selectedElement.x, y: selectedElement.y };
  }
});

window.addEventListener("mousemove", function (e) {
  if (!isDragging || selectedId === null) return;

  const dx = e.clientX - dragStart.x;
  const dy = e.clientY - dragStart.y;

  const selectedElement = elements.find((el) => el.id === selectedId);
  if (selectedElement) {
    selectedElement.x = intitialElement.x + dx;
    selectedElement.y = intitialElement.y + dy;
    render();
  }
});

window.addEventListener("mouseup", function (e) {
  isDragging = false;
  localStorage.setItem("elements", JSON.stringify(elements));
});
