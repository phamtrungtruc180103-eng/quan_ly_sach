export function openModal(backdropEl) {
  if (!backdropEl) return;
  backdropEl.classList.add("open");
}

export function closeModal(backdropEl) {
  if (!backdropEl) return;
  backdropEl.classList.remove("open");
}

