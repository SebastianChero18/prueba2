// Menú desplegable superior
const dropdownTrigger = document.querySelector(".nav-trigger");
const dropdownMenu = document.getElementById("menu-guias");

if (dropdownTrigger && dropdownMenu) {
  dropdownTrigger.addEventListener("click", () => {
    const isExpanded = dropdownTrigger.getAttribute("aria-expanded") === "true";
    dropdownTrigger.setAttribute("aria-expanded", String(!isExpanded));
    dropdownMenu.hidden = isExpanded;
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".nav-dropdown")) {
      dropdownTrigger.setAttribute("aria-expanded", "false");
      dropdownMenu.hidden = true;
    }
  });
}

// Filtro de talleres + actualización de panel de detalle
const filterButtons = document.querySelectorAll(".filter-pill");
const workshopCards = document.querySelectorAll(".workshop-card");
const detailTag = document.getElementById("detalle-etiqueta");
const detailTitle = document.getElementById("detalle-titulo");
const detailText = document.getElementById("detalle-texto");
const selectTaller = document.getElementById("taller-elegido");

const resumenFiltro = {
  todos: {
    etiqueta: "MODO: TODOS LOS TALLERES",
    titulo: "Mostrando todas las opciones disponibles",
    texto: "Explora talleres presenciales y virtuales o haz clic en cualquiera para preseleccionarlo en el formulario."
  },
  Presencial: {
    etiqueta: "MODALIDAD: PRESENCIAL",
    titulo: "Sesiones prácticas en campus",
    texto: "Ideal si prefieres trabajo directo en aula o laboratorio con acompañamiento en vivo."
  },
  Virtual: {
    etiqueta: "MODALIDAD: VIRTUAL",
    titulo: "Sesiones remotas interactivas",
    texto: "Ideal para conectarte desde tu equipo y practicar paso a paso sin desplazamientos."
  }
};

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filtro = btn.dataset.filter;

    filterButtons.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-pressed", "true");

    workshopCards.forEach((card) => {
      const visible = filtro === "todos" || card.dataset.modalidad === filtro;
      card.hidden = !visible;
    });

    const info = resumenFiltro[filtro];
    if (info && detailTag && detailTitle && detailText) {
      detailTag.textContent = info.etiqueta;
      detailTitle.textContent = info.titulo;
      detailText.textContent = info.texto;
    }
  });
});

// Clic en tarjeta sincroniza el selector del formulario
workshopCards.forEach((card) => {
  card.addEventListener("click", () => {
    const nombreTaller = card.dataset.taller;

    workshopCards.forEach((c) => c.classList.remove("is-selected"));
    card.classList.add("is-selected");

    if (selectTaller && nombreTaller) {
      selectTaller.value = nombreTaller;
    }

    if (detailTag && detailTitle && detailText) {
      const cupos = card.querySelector(".quota-value")?.textContent ?? "";
      detailTag.textContent = `TALLER SELECCIONADO · ${card.dataset.modalidad.toUpperCase()}`;
      detailTitle.textContent = nombreTaller;
      detailText.textContent = `Quedan ${cupos} cupos disponibles. Se ha preseleccionado este taller en el formulario de inscripción.`;
    }
  });
});

// Validación y retroalimentación del formulario
const formTaller = document.getElementById("form-taller");
const feedbackBox = document.getElementById("feedback-box");

if (formTaller && feedbackBox) {
  formTaller.addEventListener("submit", (event) => {
    event.preventDefault();

    const nombre = document.getElementById("estudiante-nombre").value.trim();
    const correo = document.getElementById("estudiante-correo").value.trim();
    const taller = document.getElementById("taller-elegido").value;
    const acepta = document.getElementById("acepta-horario").checked;

    feedbackBox.hidden = false;

    if (!nombre || !correo || !taller || !acepta) {
      feedbackBox.textContent =
        "Completa tu nombre, correo, taller y confirma tu disponibilidad horaria antes de enviar.";
      feedbackBox.className = "feedback-msg feedback-msg--err";
      return;
    }

    const tarjetaCorrespondiente = Array.from(workshopCards).find(
      (card) => card.dataset.taller === taller
    );

    if (tarjetaCorrespondiente) {
      const cuotaEl = tarjetaCorrespondiente.querySelector(".quota-value");
      const actual = Number(cuotaEl.textContent);
      if (actual > 0) {
        cuotaEl.textContent = String(actual - 1);
      }
    }

    feedbackBox.textContent = `Cupo reservado para ${nombre} en "${taller}". Revisa ${correo} para el recordatorio de prueba.`;
    feedbackBox.className = "feedback-msg feedback-msg--ok";
    formTaller.reset();
  });
}