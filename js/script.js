// The array stores inventory between actions. Totals are calculated from it.
const loot = [];

const partySize = document.getElementById("partySize");
const partyMessage = document.getElementById("partyMessage");
const lootForm = document.getElementById("lootForm");
const lootName = document.getElementById("lootName");
const lootValue = document.getElementById("lootValue");
const quantityInput = document.getElementById("quantity");
const lootError = document.getElementById("lootError");

const noLootMessage = document.getElementById("noLootMessage");
const tableContainer = document.getElementById("tableContainer");
const lootRows = document.getElementById("lootRows");
const runningTotalRow = document.getElementById("runningTotalRow");
const runningTotal = document.getElementById("runningTotal");

const splitButton = document.getElementById("splitButton");
const splitResults = document.getElementById("splitResults");
const splitTotal = document.getElementById("splitTotal");
const memberShare = document.getElementById("memberShare");

function addLoot(event) {
  event.preventDefault();

  const name = lootName.value.trim();
  const value = lootValue.valueAsNumber;
  const quantity = quantityInput.valueAsNumber;

  // Validate the item before changing the array. Party size is independent.
  if (name === "") {
    lootError.textContent = "Enter a loot name.";
    lootName.focus();
    return;
  }

  // valueAsNumber gives NaN for a blank field and preserves a valid zero.
  // The input's validity also checks the minimum and the 0.01 step.
  if (!Number.isFinite(value) || value < 0 || !lootValue.validity.valid) {
    lootError.textContent = "Enter a value of zero or more in increments of 0.01.";
    lootValue.focus();
    return;
  }

  if (!Number.isSafeInteger(quantity) || quantity < 1 || !quantityInput.validity.valid) {
    lootError.textContent = "Enter a whole-number quantity of at least 1.";
    quantityInput.focus();
    return;
  }

  loot.push({ name, value, quantity });
  updateUI();

  lootError.textContent = "";
  lootForm.reset();
  lootName.focus();
}

function removeLoot(index) {
  loot.splice(index, 1);
  updateUI();

  // The clicked button disappeared. Give keyboard users a place to continue.
  if (loot.length === 0) {
    lootName.focus();
  } else {
    const nextIndex = Math.min(index, loot.length - 1);
    const nextRow = lootRows.children[nextIndex];
    nextRow.lastElementChild.firstElementChild.focus();
  }
}

function updateUI() {
  // Sum in cents to avoid accumulating decimal rounding errors.
  let totalCents = 0;

  for (let i = 0; i < loot.length; i++) {
    const item = loot[i];
    const unitCents = Math.round(item.value * 100);
    totalCents += unitCents * item.quantity;
  }

  const total = totalCents / 100;

  // Rebuild from the array so each Remove button refers to its current row.
  lootRows.replaceChildren();

  for (let i = 0; i < loot.length; i++) {
    const item = loot[i];
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = item.name;

    const valueCell = document.createElement("td");
    valueCell.textContent = "$" + item.value.toFixed(2);

    const quantityCell = document.createElement("td");
    quantityCell.textContent = item.quantity;

    const actionCell = document.createElement("td");
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${item.name}, row ${i + 1}`);

    removeButton.addEventListener("click", function () {
      removeLoot(i);
    });

    actionCell.appendChild(removeButton);
    row.appendChild(nameCell);
    row.appendChild(valueCell);
    row.appendChild(quantityCell);
    row.appendChild(actionCell);
    lootRows.appendChild(row);
  }

  // Inventory visibility depends on item count. A zero-value item still counts.
  if (loot.length === 0) {
    noLootMessage.classList.remove("hidden");
    tableContainer.classList.add("hidden");
    runningTotalRow.classList.add("hidden");
    runningTotal.textContent = "";
  } else {
    noLootMessage.classList.add("hidden");
    tableContainer.classList.remove("hidden");
    runningTotalRow.classList.remove("hidden");
    runningTotal.textContent = total.toFixed(2);
  }

  const members = partySize.valueAsNumber;
  const validParty =
    partySize.validity.valid && Number.isSafeInteger(members) && members >= 1;

  if (!validParty && (loot.length > 0 || partySize.value !== "" || partySize.validity.badInput)) {
    partyMessage.textContent = "Enter a whole number of at least 1 to split the loot.";
  } else {
    partyMessage.textContent = "";
  }

  // Both split results require loot and a valid party size.
  if (loot.length > 0 && validParty) {
    splitTotal.textContent = total.toFixed(2);
    memberShare.textContent = (total / members).toFixed(2);
    splitResults.classList.remove("hidden");
    splitButton.disabled = false;
  } else {
    splitResults.classList.add("hidden");
    splitTotal.textContent = "";
    memberShare.textContent = "";
    splitButton.disabled = true;
  }
}

// Form submission supports both the Add Loot button and the Enter key.
lootForm.addEventListener("submit", addLoot);
partySize.addEventListener("input", updateUI);
splitButton.addEventListener("click", updateUI);

updateUI();