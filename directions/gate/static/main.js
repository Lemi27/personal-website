// The gates work as plain radio buttons without this file. This adds Enter and 1/2/3, and reads the answer out.
for (const gate of document.querySelectorAll(".gate")) {
  const radios = [...gate.querySelectorAll("input")];
  gate.addEventListener("submit", (e) => e.preventDefault());
  gate.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const pick = e.key === "Enter" ? e.target : radios["123".indexOf(e.key)];
    if (!radios.includes(pick)) return;
    e.preventDefault();
    pick.focus();
    if (!pick.checked) pick.click();
  });
  gate.addEventListener("change", () => {
    gate.querySelector("[role=status]").textContent = "Answer: " + gate.querySelector(".why").textContent;
  });
}
