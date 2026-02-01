const root = document.documentElement;
const canvas = document.querySelector(".canvas");
const addRectangleBtn = document.querySelector(".add-rectangle");
const addTextBtn = document.querySelector(".add-text");
const elemProperties = document.querySelector(".elem-properties");
const canvasProperties = document.querySelector(".canvas-properties");
const propertiesPanel = document.querySelector(".properties-panel");

let { elements, settings } = JSON.parse(
  localStorage.getItem("visualEditorData"),
) || { elements: [], settings: {} };

let canvasBgColor = settings.bgColor || "#181818";

let selectedId = null;
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let intitialElement = { x: 0, y: 0 };
let isResizing = false;
let currentHandle = null;
let initialWidth = 0;
let initialHeight = 0;
let isTextEditing = false;
let preventDeselect = false;

function render() {
  root.style.setProperty("--canvas-bg", canvasBgColor);
  canvas.innerHTML = "";

  let zIndex = 1;
  elements.forEach(function (elem) {
    const div = document.createElement("div");
    div.classList.add("element");
    div.style.zIndex = zIndex++;

    div.id = elem.id;
    div.style.position = "absolute";
    div.style.left = elem.x + "px";
    div.style.top = elem.y + "px";
    div.style.width = elem.width + "px";
    div.style.height = elem.height + "px";
    div.style.transform = `rotate(${elem.rotation}deg)`;

    if (elem.type === "text") {
      div.style.color = elem.color;
      div.style.opacity = elem.opacity / 100;
      div.innerText = elem.content;
      div.style.fontSize = elem.fontSize + "px";
      div.style.whiteSpace = "normal";
      div.style.wordBreak = "break-word";
      div.classList.add("text");
    } else {
      div.style.backgroundColor = elem.bgColor;
      div.style.opacity = elem.opacity / 100;
    }

    if (elem.id === selectedId) {
      div.classList.add("selected");
      div.insertAdjacentHTML(
        "beforeend",
        `
        <div class="resize-handle tl" contenteditable="false"></div>
        <div class="resize-handle tr" contenteditable="false"></div>
        <div class="resize-handle bl" contenteditable="false"></div>
        <div class="resize-handle br" contenteditable="false"></div>
      `,
      );
      canvasProperties.style.display = "none";
      elemProperties.style.display = "block";
      updatePropertiesPanel(elem);
    }

    canvas.appendChild(div);
  });
}

function updatePropertiesPanel(selectedElement) {
  const elementType = document.querySelector(".element-type");
  const xPosInput = document.querySelector(".input-x");
  const yPosInput = document.querySelector(".input-y");
  const widthInput = document.querySelector(".input-w");
  const heightInput = document.querySelector(".input-h");
  const rotationInput = document.querySelector(".input-rotation");
  const preview = document.querySelector(".preview");
  const colorPicker = document.querySelector(".color-picker");
  const hexInput = document.querySelector(".hex-input");
  const opacityInput = document.querySelector(".opacity-input");
  const textProps = document.querySelector(".text-properties");

  elementType.textContent = selectedElement.type;
  xPosInput.value = selectedElement.x;
  yPosInput.value = selectedElement.y;
  widthInput.value = selectedElement.width;
  heightInput.value = selectedElement.height;
  rotationInput.value = selectedElement.rotation;
  if (selectedElement.type === "text") {
    preview.style.backgroundColor = selectedElement.color;
    colorPicker.value = selectedElement.color;
    hexInput.value = selectedElement.color.replace("#", "").toUpperCase();
    opacityInput.value = selectedElement.opacity;
    textProps.style.display = "block";
    document.querySelector(".fs-input").value = selectedElement.fontSize;
    document.querySelector(".text-content").value = selectedElement.content;
  } else {
    preview.style.backgroundColor = selectedElement.bgColor;
    colorPicker.value = selectedElement.bgColor;
    hexInput.value = selectedElement.bgColor.replace("#", "").toUpperCase();
    opacityInput.value = selectedElement.opacity;
    textProps.style.display = "none";
  }
}

function getElemNumber(type) {
  if (elements.length === 0) return 1;

  if (type === "rectangle") {
    const rectElems = elements.filter(
      (el) => el.type === "rectangle" && el.name.startsWith("Rectangle "),
    );
    if (rectElems.length === 0) return 1;
    return parseInt(rectElems[rectElems.length - 1].name.split(" ")[1]) + 1;
  } else if (type === "text") {
    const textElems = elements.filter(
      (el) => el.type === "text" && el.name.startsWith("Text "),
    );
    if (textElems.length === 0) return 1;
    return parseInt(textElems[textElems.length - 1].name.split(" ")[1]) + 1;
  }
}

function updateLayersPanel() {
  const layersList = document.querySelector(".layers-list");
  layersList.innerHTML = "";

  for (let i = elements.length - 1; i >= 0; i--) {
    const elem = elements[i];
    const layerElem = document.createElement("button");
    layerElem.classList.add("layer-elem");

    if (elem.type === "rectangle") {
      layerElem.innerHTML = `<i class="ri-rectangle-line"></i> ${elem.name}`;
    } else if (elem.type === "text") {
      layerElem.innerHTML = `<i class="ri-text"></i> ${elem.name || elem.content}`;
    }

    if (elem.id === selectedId) {
      layerElem.classList.add("active");
    }

    layerElem.addEventListener("mousedown", function () {
      selectedId = elem.id;
      render();
      updateLayersPanel();
    });

    layerElem.draggable = true;

    layerElem.addEventListener("dragstart", function (e) {
      e.dataTransfer.setData("text/plain", elem.id);
    });

    layerElem.addEventListener("dragover", function (e) {
      e.preventDefault();
      layerElem.classList.add("drag-over");
    });

    layerElem.addEventListener("dragleave", function () {
      layerElem.classList.remove("drag-over");
    });

    layerElem.addEventListener("drop", function (e) {
      e.preventDefault();
      layerElem.classList.remove("drag-over");

      const draggedElemId = parseInt(e.dataTransfer.getData("text/plain"));
      const targetElemId = elem.id;

      const draggedIndex = elements.findIndex((el) => el.id === draggedElemId);
      const targetIndex = elements.findIndex((el) => el.id === targetElemId);

      if (
        draggedIndex === -1 ||
        targetIndex === -1 ||
        draggedIndex === targetIndex
      )
        return;

      const [draggedElem] = elements.splice(draggedIndex, 1);
      elements.splice(targetIndex, 0, draggedElem);

      render();
      updateLayersPanel();
      localStorage.setItem(
        "visualEditorData",
        JSON.stringify({ elements, settings }),
      );
    });

    layersList.appendChild(layerElem);
  }
}

function enterEditMode(elemId) {
  const elemData = elements.find((el) => el.id === elemId);
  const selectedElement = document.getElementById(elemId);

  if (!selectedElement || !selectedElement.classList.contains("text")) return;

  const handles = selectedElement.querySelectorAll(".resize-handle");
  handles.forEach((handle) => handle.remove());

  isTextEditing = true;
  selectedElement.contentEditable = "true";
  selectedElement.style.width = "max-content";
  selectedElement.style.height = "auto";
  selectedElement.style.cursor = "text";
  selectedElement.style.outline = "none";
  selectedElement.focus();

  selectedElement.addEventListener("input", function () {
    selectedElement.style.border =
      selectedElement.innerText.trim() === ""
        ? "none"
        : "2px solid var(--element-border)";
  });

  selectedElement.addEventListener("blur", function () {
    exitEditMode(selectedElement, elemData);
  });
}

function exitEditMode(selectedElement, elemData) {
  isTextEditing = false;
  preventDeselect = true;
  setTimeout(() => {
    preventDeselect = false;
  }, 200);
  selectedElement.contentEditable = "false";
  elemData.content = selectedElement.innerText;
  if (elemData.content.trim() === "") {
    elements = elements.filter((el) => el.id !== elemData.id);
    render();
    selectedId = null;
    localStorage.setItem(
      "visualEditorData",
      JSON.stringify({ elements, settings }),
    );
    return;
  }
  elemData.width = Math.ceil(selectedElement.offsetWidth) + 2;
  elemData.height = Math.ceil(selectedElement.offsetHeight);
  selectedId = elemData.id;
  render();
  localStorage.setItem(
    "visualEditorData",
    JSON.stringify({ elements, settings }),
  );
}

function exportJson() {
  const blob = new Blob([JSON.stringify({ elements, settings }, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "visual-editor-export.json";
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportHTML() {
  let htmlContent = `<body style="margin: 0;"><div class="exported-canvas" style="position: relative; width: 100%; height: 100%; background-color: ${canvasBgColor};">`;
  elements.forEach((elem) => {
    if (elem.type === "rectangle") {
      htmlContent += `<div style="position: absolute; left: ${elem.x}px; top: ${elem.y}px; width: ${elem.width}px; height: ${elem.height}px; background-color: ${elem.bgColor}; opacity: ${elem.opacity / 100}; transform: rotate(${elem.rotation}deg);"></div>`;
    } else if (elem.type === "text") {
      htmlContent += `<div style="position: absolute; left: ${elem.x}px; top: ${elem.y}px; color: ${elem.color}; font-size: ${elem.fontSize}px; opacity: ${elem.opacity / 100}; transform: rotate(${elem.rotation}deg); white-space: normal; word-break: break-word;">${elem.content}</div>`;
    }
  });

  htmlContent += `</div></body>`;

  const blob = new Blob([htmlContent], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "visual-editor-export.html";
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

addRectangleBtn.addEventListener("click", function () {
  const newRect = {
    id: Date.now(),
    type: "rectangle",
    name: "Rectangle " + getElemNumber("rectangle"),
    x: Math.round(Math.random() * 50 + canvas.clientWidth / 2 - 100),
    y: Math.round(Math.random() * 50 + canvas.clientHeight / 2 - 75),
    width: 100,
    height: 100,
    rotation: 0,
    bgColor: "#D9D9D9",
    opacity: 100,
  };
  elements.push(newRect);
  selectedId = newRect.id;
  render();
  updateLayersPanel();
  localStorage.setItem(
    "visualEditorData",
    JSON.stringify({ elements, settings }),
  );
});

addTextBtn.addEventListener("click", function () {
  const newText = {
    id: Date.now(),
    type: "text",
    name: "Text " + getElemNumber("text"),
    x: Math.round(Math.random() * 50 + canvas.clientWidth / 2 - 100),
    y: Math.round(Math.random() * 50 + canvas.clientHeight / 2 - 25),
    width: 0,
    height: 0,
    rotation: 0,
    color: "#ffffff",
    opacity: 100,
    content: "",
    fontSize: 16,
  };

  elements.push(newText);
  render();
  enterEditMode(newText.id);
  localStorage.setItem(
    "visualEditorData",
    JSON.stringify({ elements, settings }),
  );
});

canvas.addEventListener("dblclick", function (e) {
  if (!e.target.classList.contains("text")) return;

  isTextEditing = true;
  const elemId = parseInt(e.target.id);
  enterEditMode(elemId);
});

canvas.addEventListener("click", function (e) {
  if (e.target.classList.contains("selected")) {
    return;
  } else if (e.target.classList.contains("element")) {
    selectedId = parseInt(e.target.id);
  } else {
    if (preventDeselect) return;
    selectedId = null;
    elemProperties.style.display = "none";
    canvasProperties.style.display = "block";
  }
  render();
  updateLayersPanel();
});

window.addEventListener("click", function (e) {
  if (e.target.tagName === "INPUT") {
    e.target.select();
  }
  if (e.target.classList.contains("export-json")) {
    exportJson();
  } else if (e.target.classList.contains("export-html")) {
    exportHTML();
  }
});

window.addEventListener("mousedown", function (e) {
  if (e.target.classList.contains("resize-handle")) {
    if (!isResizing) {
      isResizing = true;
      e.stopPropagation();
      currentHandle = e.target.classList[1];

      const selectedElement = elements.find((el) => el.id === selectedId);

      if (selectedElement) {
        initialWidth = selectedElement.width;
        initialHeight = selectedElement.height;
        intitialElement = { x: selectedElement.x, y: selectedElement.y };
        dragStart = { x: e.clientX, y: e.clientY };
      }
    }
    return;
  }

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
  if (isResizing) {
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;

    const selectedElement = elements.find((el) => el.id === selectedId);

    if (currentHandle === "br") {
      selectedElement.width = initialWidth + dx;
      selectedElement.height = initialHeight + dy;
    } else if (currentHandle === "tr") {
      selectedElement.width = initialWidth + dx;
      selectedElement.height = initialHeight - dy;
      selectedElement.y = intitialElement.y + dy;
    } else if (currentHandle === "bl") {
      selectedElement.width = initialWidth - dx;
      selectedElement.height = initialHeight + dy;
      selectedElement.x = intitialElement.x + dx;
    } else if (currentHandle === "tl") {
      selectedElement.width = initialWidth - dx;
      selectedElement.height = initialHeight - dy;
      selectedElement.x = intitialElement.x + dx;
      selectedElement.y = intitialElement.y + dy;
    }

    render();
    return;
  }

  if (!isDragging || selectedId === null) return;

  const dx = e.clientX - dragStart.x;
  const dy = e.clientY - dragStart.y;

  const selectedElement = elements.find((el) => el.id === selectedId);
  if (selectedElement) {
    selectedElement.x = Math.round(intitialElement.x + dx);
    selectedElement.y = Math.round(intitialElement.y + dy);
    render();
  }
});

window.addEventListener("mouseup", function (e) {
  isDragging = false;
  isResizing = false;
  localStorage.setItem(
    "visualEditorData",
    JSON.stringify({ elements, settings }),
  );
});

window.addEventListener("keydown", function (e) {
  if (!selectedId) return;

  const selectedElement = elements.find((el) => el.id === selectedId);

  if (e.key === "Delete") {
    elements = elements.filter((el) => el.id !== selectedId);
    selectedId = null;
    elemProperties.style.display = "none";
    canvasProperties.style.display = "block";
    updateLayersPanel();
  } else if (e.key === "ArrowUp") {
    selectedElement.y -= 5;
  } else if (e.key === "ArrowDown") {
    selectedElement.y += 5;
  } else if (e.key === "ArrowLeft") {
    selectedElement.x -= 5;
  } else if (e.key === "ArrowRight") {
    selectedElement.x += 5;
  }

  render();
  localStorage.setItem(
    "visualEditorData",
    JSON.stringify({ elements, settings }),
  );
});

elemProperties.addEventListener("input", function (e) {
  if (!selectedId) return;

  const selectedElem = elements.find((el) => el.id === selectedId);
  const value = parseInt(e.target.value);

  if (e.target.classList.contains("input-x")) {
    selectedElem.x = value || 0;
  } else if (e.target.classList.contains("input-y")) {
    selectedElem.y = value || 0;
  } else if (e.target.classList.contains("input-w")) {
    selectedElem.width = value || 0;
  } else if (e.target.classList.contains("input-h")) {
    selectedElem.height = value || 0;
  } else if (e.target.classList.contains("input-rotation")) {
    selectedElem.rotation = value || 0;
  } else if (e.target.classList.contains("color-picker")) {
    if (selectedElem.type === "text") {
      selectedElem.color = e.target.value;
    } else {
      selectedElem.bgColor = e.target.value;
    }
  } else if (e.target.classList.contains("hex-input")) {
    let hex = e.target.value;
    if (selectedElem.type === "text") {
      selectedElem.color = `#${hex}`;
    } else {
      selectedElem.bgColor = `#${hex}`;
    }
  } else if (e.target.classList.contains("opacity-input")) {
    selectedElem.opacity = Math.min(Math.max(value, 0), 100) || 0;
  } else if (e.target.classList.contains("fs-input")) {
    selectedElem.fontSize = value || 0;
  } else if (e.target.classList.contains("text-content")) {
    selectedElem.content = e.target.value;
  }

  render();
  localStorage.setItem(
    "visualEditorData",
    JSON.stringify({ elements, settings }),
  );
});

canvasProperties.addEventListener("input", function (e) {
  if (e.target.classList.contains("color-picker")) {
    canvasBgColor = e.target.value;
    canvasProperties.querySelector(".hex-input").value = canvasBgColor
      .replace("#", "")
      .toUpperCase();
  } else if (e.target.classList.contains("hex-input")) {
    let hex = e.target.value;
    canvasBgColor = `#${hex}`;
  }

  render();
  settings.bgColor = canvasBgColor;
  localStorage.setItem(
    "visualEditorData",
    JSON.stringify({ elements, settings }),
  );
});

render();
updateLayersPanel();
