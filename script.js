const canvas = document.querySelector(".canvas");
let elements = JSON.parse(localStorage.getItem("elements")) || [];

let selectedId = null;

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

const addRectangleBtn = document.querySelector(".add-rectangle");

addRectangleBtn.addEventListener("click", function () {
  const newRect = {
    id: Date.now(),
    type: "rectangle",
    x: canvas.clientWidth / 2 - 100,
    y: canvas.clientHeight / 2 - 75,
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
