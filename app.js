const STORAGE_KEY = "campus-parcels";

const seedParcels = [
  { name: "张三", studentId: "123456", phoneLast4: "8899", pickupCode: "PK202501", picked: false },
  { name: "李四", studentId: "654321", phoneLast4: "3377", pickupCode: "PK202502", picked: false },
  { name: "王小明", studentId: "111222", phoneLast4: "4567", pickupCode: "PK202503", picked: true },
];

const verifyForm = document.querySelector("#verify-form");
const addForm = document.querySelector("#add-form");
const resultBox = document.querySelector("#result");
const parcelBody = document.querySelector("#parcel-body");

function loadParcels() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedParcels));
    return [...seedParcels];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...seedParcels];
  } catch {
    return [...seedParcels];
  }
}

let parcels = loadParcels();

function saveParcels() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(parcels));
}

function renderParcels() {
  parcelBody.innerHTML = "";
  parcels.forEach((parcel) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${parcel.name}</td>
      <td>${parcel.studentId}</td>
      <td>${parcel.phoneLast4}</td>
      <td>${parcel.pickupCode}</td>
      <td>${parcel.picked ? "已取件" : "待取件"}</td>
    `;
    parcelBody.appendChild(tr);
  });
}

function showResult(text, isSuccess) {
  resultBox.textContent = text;
  resultBox.className = `result ${isSuccess ? "success" : "error"}`;
}

verifyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(verifyForm);

  const name = String(formData.get("name") || "").trim();
  const studentId = String(formData.get("studentId") || "").trim();
  const phoneLast4 = String(formData.get("phoneLast4") || "").trim();
  const pickupCode = String(formData.get("pickupCode") || "").trim();

  const parcel = parcels.find((item) => item.pickupCode === pickupCode);

  if (!parcel) {
    showResult("未找到该取件码对应快递，请检查后重试。", false);
    return;
  }

  if (parcel.picked) {
    showResult("该快递已完成取件，请勿重复领取。", false);
    return;
  }

  const matched =
    parcel.name === name &&
    parcel.studentId === studentId &&
    parcel.phoneLast4 === phoneLast4;

  if (!matched) {
    showResult("身份信息与快递记录不匹配，核验失败。", false);
    return;
  }

  parcel.picked = true;
  saveParcels();
  renderParcels();
  verifyForm.reset();
  showResult(`核验成功：${parcel.name} 的快递可领取。请前往智能柜开门取件。`, true);
});

addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(addForm);
  const newParcel = {
    name: String(formData.get("name") || "").trim(),
    studentId: String(formData.get("studentId") || "").trim(),
    phoneLast4: String(formData.get("phoneLast4") || "").trim(),
    pickupCode: String(formData.get("pickupCode") || "").trim(),
    picked: false,
  };

  if (parcels.some((item) => item.pickupCode === newParcel.pickupCode)) {
    showResult("新增失败：取件码重复，请使用唯一取件码。", false);
    return;
  }

  parcels.unshift(newParcel);
  saveParcels();
  renderParcels();
  addForm.reset();
  showResult(`已新增 ${newParcel.name} 的快递记录。`, true);
});

renderParcels();
