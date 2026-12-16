const form = document.getElementById("clipForm");
const fileInput = document.getElementById("videoFile");
const fileName = document.getElementById("fileName");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");
const preview = document.getElementById("preview");

fileInput.addEventListener("change", () => {
  fileName.textContent = fileInput.files[0]?.name || "Pilih atau tarik file video ke sini";
});
document.querySelectorAll(".formatOption input").forEach(input => {
  input.addEventListener("change", () => {
    document.querySelectorAll(".formatOption").forEach(el => el.classList.remove("selected"));
    input.closest(".formatOption").classList.add("selected");
  });
});

document.getElementById("previewBtn").addEventListener("click", () => {
  const raw = document.getElementById("youtubeUrl").value.trim();
  let id = "";
  try {
    const u = new URL(raw);
    if (u.hostname === "youtu.be") id = u.pathname.slice(1);
    else if (["youtube.com","www.youtube.com","m.youtube.com"].includes(u.hostname)) {
      id = u.searchParams.get("v") || (u.pathname.startsWith("/shorts/") ? u.pathname.split("/")[2] : "");
    }
  } catch {}
  if (!/^[\w-]{11}$/.test(id)) {
    showMessage("Masukkan link YouTube yang valid untuk menampilkan preview.", true);
    return;
  }
  preview.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Preview YouTube" allowfullscreen loading="lazy"></iframe>`;
  preview.classList.remove("hidden");
  message.classList.add("hidden");
});

function showMessage(text, error=false) {
  message.textContent = text;
  message.classList.remove("hidden", "error");
  if (error) message.classList.add("error");
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!fileInput.files.length) return showMessage("Pilih file video terlebih dahulu.", true);
  const start = Number(document.getElementById("start").value);
  const duration = Number(document.getElementById("duration").value);
  if (start < 0 || duration < 1 || duration > 600) return showMessage("Periksa waktu mulai dan durasi (1–600 detik).", true);

  const data = new FormData(form);
  submitBtn.disabled = true;
  submitBtn.textContent = "SEDANG MEMPROSES VIDEO...";
  message.classList.add("hidden");
  try {
    const response = await fetch("/api/clip", { method: "POST", body: data });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.error || "Terjadi kesalahan saat memproses video.");
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "youtube-clip.mp4";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showMessage("Clip berhasil dibuat. Download MP4 sudah dimulai.");
  } catch (err) {
    showMessage(err.message, true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = "<span>✂</span> BUAT VIDEO CLIP";
  }
});
