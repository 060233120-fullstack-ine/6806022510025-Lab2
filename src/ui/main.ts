// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  listAvailable,
  canBorrow,
  borrowItem,
  returnItem,
  addItem,
  removeItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) throw new Error('ไม่พบ <ul id="equipment-list">');
if (!(summary instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="summary">');
if (!(message instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="message">');
if (!(form instanceof HTMLFormElement)) throw new Error('ไม่พบ <form id="add-form">');
if (!(input instanceof HTMLInputElement)) throw new Error('ไม่พบ <input id="new-name">');

// ---------- state ----------
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (currentItems: Equipment[]): void => {
  list.replaceChildren();

  const availableCount = listAvailable(currentItems).length;
  summary.textContent = `มีอุปกรณ์ ${currentItems.length} รายการ · ว่าง ${availableCount}`;

  for (const item of currentItems) {
    const li = document.createElement("li");

    const info = document.createElement("span");
    if (canBorrow(item.status)) {
      info.textContent = `${item.name} · ว่าง`;
    } else if (item.status === "borrowedby") {
      info.textContent = `${item.name} · ${item.borrowedBy ?? ""}ยืม`;
    } else {
      info.textContent = `${item.name} · ${item.borrowedBy ?? ""}ยืม`;
    }
    li.appendChild(info);

    if (canBorrow(item.status)) {
      const borrowBtn = document.createElement("button");
      borrowBtn.textContent = "ยืม";
      borrowBtn.dataset.id = String(item.id);
      borrowBtn.dataset.action = "borrow";
      li.appendChild(borrowBtn);
    } else if (item.status === "borrowedby") {
      const returnBtn = document.createElement("button");
      returnBtn.textContent = "คืน";
      returnBtn.dataset.id = String(item.id);
      returnBtn.dataset.action = "return";
      li.appendChild(returnBtn);
    }

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "ลบ";
    removeBtn.dataset.id = String(item.id);
    removeBtn.dataset.action = "remove";
    li.appendChild(removeBtn);

    list.appendChild(li);
  }
};

// ---------- CP6 event ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");