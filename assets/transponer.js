document.addEventListener("DOMContentLoaded", () => {
  const fuente = document.getElementById("chordpro-fuente").textContent;
  const contenedor = document.getElementById("cancion-render");
  const tonoActualEl = document.getElementById("tono-actual");
  const botonCompartir = document.getElementById("compartir");
  const contenidoCompartir = document.getElementById("contenido-compartir");

  const parser = new ChordSheetJS.ChordProParser();
  const formatter = new ChordSheetJS.HtmlDivFormatter();

  const song = parser.parse(fuente);
  let semitonos = 0;
  let cancionActual = song;

  function inyectarCSS() {
    if (document.getElementById("chordsheet-css")) return;
    const style = document.createElement("style");
    style.id = "chordsheet-css";
    style.textContent = formatter.cssString();
    document.head.appendChild(style);
  }

  function render() {
    cancionActual = semitonos === 0 ? song : song.transpose(semitonos);
    contenedor.innerHTML = formatter.format(cancionActual);
    tonoActualEl.textContent = cancionActual.key || song.key;
  }

  document.getElementById("subir").addEventListener("click", () => {
    semitonos++;
    render();
  });

  document.getElementById("bajar").addEventListener("click", () => {
    semitonos--;
    render();
  });

  botonCompartir.addEventListener("click", async () => {
    const textoOriginal = botonCompartir.textContent;
    botonCompartir.disabled = true;
    botonCompartir.textContent = "Preparando imagen…";

    try {
      await document.fonts.ready;
      const canvas = await html2canvas(contenidoCompartir, {
        backgroundColor: "#FFFDF9",
        scale: 2,
        useCORS: true
      });
      const imagen = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!imagen) throw new Error("No se pudo generar la imagen.");

      const titulo = document.querySelector(".titulo-cancion h1").textContent.trim();
      const nombreArchivo = titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "cancion";
      const puedeCompartir = typeof File !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function";
      const archivo = puedeCompartir
        ? new File([imagen], `${nombreArchivo}.png`, { type: "image/png" })
        : null;

      if (archivo && navigator.canShare({ files: [archivo] })) {
        await navigator.share({ files: [archivo], title: titulo });
        botonCompartir.textContent = "✅ Compartida";
      } else {
        const url = URL.createObjectURL(imagen);
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = `${nombreArchivo}.png`;
        enlace.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        botonCompartir.textContent = "✅ Imagen descargada";
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        alert("No se pudo generar o compartir la imagen. Probá de nuevo.");
      }
    } finally {
      setTimeout(() => {
        botonCompartir.disabled = false;
        botonCompartir.textContent = textoOriginal;
      }, 1800);
    }
  });

  inyectarCSS();
  render();
});