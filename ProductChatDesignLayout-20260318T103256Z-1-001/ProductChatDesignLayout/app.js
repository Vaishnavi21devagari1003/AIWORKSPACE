let nodes = [];
let visibleLevel = 1;
let selectedNodeId = null;

const pipeline = document.getElementById("pipeline");
const detailPanel = document.getElementById("detailPanel");
const detailTitle = document.getElementById("detailTitle");
const detailStageLabel = document.getElementById("detailStageLabel");
const detailSteps = document.getElementById("detailSteps");
const detailCode = document.getElementById("detailCode");
const detailNote = document.getElementById("detailNote");

async function loadData() {
  try {
    const response = await fetch("stages.json");
    const data = await response.json();
    nodes = data.nodes || [];
    render();
    setupTabs();
  } catch (error) {
    console.error(error);
    pipeline.innerHTML = `
      <div class="detail-panel">
        Unable to load stages.json. Run using Live Server.
      </div>
    `;
  }
}

function shouldShowNode(node) {
  if (visibleLevel === 1) return node.stageNumber === 1;
  if (visibleLevel === 2) return node.stageNumber === 1 || node.stageNumber === 2;
  return true;
}

function isStageVisible(stageNumber) {
  return stageNumber <= visibleLevel;
}

function handleCardClick(stageNumber) {
  if (stageNumber === 1) {
    visibleLevel = visibleLevel === 1 ? 2 : 1;
  } else if (stageNumber === 2) {
    visibleLevel = visibleLevel === 2 ? 3 : 2;
  } else if (stageNumber === 3) {
    visibleLevel = 2;
  }

  if (selectedNodeId) {
    const selectedNode = nodes.find(n => n.id === selectedNodeId);
    if (!selectedNode || !isStageVisible(selectedNode.stageNumber)) {
      selectedNodeId = null;
      hideDetails();
    }
  }

  render();
}

function handleLabelClick(node) {
  if (!isStageVisible(node.stageNumber)) return;
  selectedNodeId = node.id;
  showDetails(node);
  render();
}

function showDetails(node) {
  const details = node.details || {};

  detailTitle.textContent = node.title;
  detailStageLabel.textContent = node.stageLabel;

  detailSteps.innerHTML = "";
  (details.steps || []).forEach(step => {
    const li = document.createElement("li");
    li.textContent = step;
    detailSteps.appendChild(li);
  });

  detailCode.textContent = details.code || "";
  detailNote.textContent = details.note || "";

  detailPanel.classList.remove("hidden");
  resetTabs();
}

function hideDetails() {
  detailPanel.classList.add("hidden");
  detailTitle.textContent = "";
  detailStageLabel.textContent = "";
  detailSteps.innerHTML = "";
  detailCode.textContent = "";
  detailNote.textContent = "";
}

function createNodeRow(node) {
  const row = document.createElement("div");
  row.className = "pipeline-row";

  const cardWrap = document.createElement("div");
  cardWrap.className = "card-wrap";

  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <div class="card-title">${node.title}</div>
    <div class="card-subtitle">${node.subtitle}</div>
  `;
  card.addEventListener("click", () => handleCardClick(node.stageNumber));
  cardWrap.appendChild(card);

  const label = document.createElement("div");
  label.className = "stage-label";
  label.innerHTML = `<span class="inline-arrow">→</span>${node.stageLabel}`;

  if (isStageVisible(node.stageNumber)) {
    label.classList.add("active");
    label.addEventListener("click", () => handleLabelClick(node));
    if (selectedNodeId === node.id) {
      label.classList.add("selected");
    }
  }

  row.appendChild(cardWrap);
  row.appendChild(label);

  return row;
}

function render() {
  pipeline.innerHTML = "";
  const visibleNodes = nodes.filter(shouldShowNode);
  visibleNodes.forEach(node => {
    pipeline.appendChild(createNodeRow(node));
  });
}

function setupTabs() {
  const tabs = document.querySelectorAll(".tab");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));

      tab.classList.add("active");
      const target = tab.getAttribute("data-tab");
      document.getElementById("tab-" + target).classList.add("active");
    });
  });
}

function resetTabs() {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));

  const firstTab = document.querySelector('.tab[data-tab="steps"]');
  const firstPane = document.getElementById("tab-steps");

  if (firstTab) firstTab.classList.add("active");
  if (firstPane) firstPane.classList.add("active");
}

loadData();